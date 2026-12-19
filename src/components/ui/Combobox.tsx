import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ComponentPropsWithRef, KeyboardEvent, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../lib/cx'
import { Icon } from './Icon'
import { Input } from './Input'
import { Spinner } from './Button'
import type { SelectOption, SelectOptionGroup } from './Select'

export interface ComboboxChangeEvent {
  target: { value: string }
}

export interface ComboboxProps
  extends Omit<ComponentPropsWithRef<'button'>, 'value' | 'onChange' | 'type' | 'children'> {
  options?: readonly (SelectOption | SelectOptionGroup)[]
  value?: string
  onChange?: (event: ComboboxChangeEvent) => void
  placeholder?: string
  loading?: boolean
  invalid?: boolean
  disabled?: boolean
  required?: boolean
}

function labelText(label: ReactNode): string {
  return typeof label === 'string' || typeof label === 'number' ? String(label) : ''
}

function isGroup(option: SelectOption | SelectOptionGroup): option is SelectOptionGroup {
  return 'options' in option
}

type Entry =
  | { type: 'group'; label: string }
  | { type: 'clear'; index: number }
  | { type: 'option'; option: SelectOption; index?: number }

interface PanelPosition {
  left: number
  width: number
  maxHeight: number
  top?: number
  bottom?: number
}

// Поле выбора с поиском прямо в инпуте, плавающим лейблом (через Field) и списком-панелью.
// API onChange совместим с нативным select (event.target.value), чтобы не менять вызовы
export function Combobox({
  options = [],
  value,
  onChange,
  placeholder,
  loading = false,
  invalid,
  disabled,
  className,
  id,
  name,
  required,
  ...rest
}: ComboboxProps) {
  const current = value ?? ''
  const generatedId = useId()
  const listboxId = `${id ?? generatedId}-listbox`
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [position, setPosition] = useState<PanelPosition | null>(null)
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const flatOptions = useMemo(() => {
    const list: SelectOption[] = []
    for (const item of options) {
      if (isGroup(item)) list.push(...item.options)
      else list.push(item)
    }
    return list
  }, [options])

  const selectedOption = current ? flatOptions.find((option) => option.value === current) : undefined
  const displayText = selectedOption ? labelText(selectedOption.label) : ''

  const { entries, selectableValues } = useMemo(() => {
    const query = search.trim().toLowerCase()
    const out: Entry[] = []
    const values: string[] = []
    const matches = (option: SelectOption, groupLabel?: string) => {
      if (!query) return true
      return `${groupLabel ?? ''} ${labelText(option.label)}`.toLowerCase().includes(query)
    }

    if (placeholder !== undefined && current !== '' && !query) {
      values.push('')
      out.push({ type: 'clear', index: values.length - 1 })
    }

    for (const item of options) {
      if (isGroup(item)) {
        const filtered = item.options.filter((option) => matches(option, item.label))
        if (filtered.length === 0) continue
        out.push({ type: 'group', label: item.label })
        for (const option of filtered) {
          const index = option.disabled ? undefined : values.push(option.value) - 1
          out.push({ type: 'option', option, index })
        }
      } else if (matches(item)) {
        const index = item.disabled ? undefined : values.push(item.value) - 1
        out.push({ type: 'option', option: item, index })
      }
    }
    return { entries: out, selectableValues: values }
  }, [options, search, placeholder, current])

  function initialActiveIndex(): number {
    if (current) {
      const values: string[] = placeholder !== undefined ? [''] : []
      for (const option of flatOptions) if (!option.disabled) values.push(option.value)
      const index = values.indexOf(current)
      if (index >= 0) return index
    }
    return 0
  }

  function openPanel() {
    if (disabled || loading) return
    // Внутри нативного <dialog> панель должна жить в top-layer, иначе портал в body
    // окажется под диалогом
    setPortalTarget(inputRef.current?.closest('dialog') ?? document.body)
    setSearch('')
    setActiveIndex(initialActiveIndex())
    setOpen(true)
  }

  function closePanel(restoreFocus = true) {
    setOpen(false)
    setSearch('')
    if (restoreFocus) inputRef.current?.focus()
  }

  function selectValue(next: string) {
    onChange?.({ target: { value: next } })
    closePanel()
  }

  // Позиционируем панель поверх всего (портал), чтобы её не резали overflow контейнеры
  useLayoutEffect(() => {
    if (!open) return
    const update = () => {
      const input = inputRef.current
      if (!input) return
      const rect = input.getBoundingClientRect()
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight
      const width = Math.min(Math.max(rect.width, 220), viewportWidth - 16)
      const left = Math.max(8, Math.min(rect.left, viewportWidth - width - 8))
      const spaceBelow = viewportHeight - rect.bottom - 12
      const spaceAbove = rect.top - 12
      const openUp = spaceBelow < 200 && spaceAbove > spaceBelow
      const maxHeight = Math.min(300, Math.max(120, openUp ? spaceAbove : spaceBelow))
      setPosition(
        openUp
          ? { left, width, maxHeight, bottom: viewportHeight - rect.top + 6 }
          : { left, width, maxHeight, top: rect.bottom + 6 },
      )
    }
    update()
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [open])

  // Закрытие по клику вне панели и Escape
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (inputRef.current?.contains(target) || panelRef.current?.contains(target)) return
      setOpen(false)
      setSearch('')
    }
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closePanel()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- closePanel стабилен по смыслу
  }, [open])

  // Прокрутка к активному пункту при навигации с клавиатуры
  useEffect(() => {
    if (!open) return
    panelRef.current
      ?.querySelector<HTMLElement>(`[data-option-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex])

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!open) openPanel()
      else if (selectableValues.length > 0) setActiveIndex((index) => (index + 1) % selectableValues.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) openPanel()
      else if (selectableValues.length > 0) {
        setActiveIndex((index) => (index - 1 + selectableValues.length) % selectableValues.length)
      }
    } else if (event.key === 'Enter' && open) {
      event.preventDefault()
      const next = selectableValues[activeIndex]
      if (next !== undefined) selectValue(next)
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      closePanel()
    } else if (event.key === 'Tab' && open) {
      setOpen(false)
      setSearch('')
    }
  }

  const inputProps = rest as Record<string, unknown>

  return (
    <div className={cx('combobox', open && 'is-open', disabled && 'is-disabled', className)}>
      <Input
        ref={inputRef}
        id={id}
        name={name}
        type="text"
        className="combobox__input"
        role="combobox"
        autoComplete="off"
        spellCheck={false}
        aria-autocomplete="list"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-invalid={invalid ? 'true' : undefined}
        aria-describedby={inputProps['aria-describedby'] as string | undefined}
        aria-required={required || undefined}
        required={required}
        data-field={inputProps['data-field'] as string | undefined}
        data-autofocus={inputProps['data-autofocus'] ? '' : undefined}
        disabled={disabled || loading}
        value={open ? search : displayText}
        placeholder={placeholder ?? ''}
        onFocus={() => {
          if (!open) openPanel()
        }}
        onClick={() => {
          if (!open) openPanel()
        }}
        onChange={(event) => {
          if (!open) {
            setPortalTarget(inputRef.current?.closest('dialog') ?? document.body)
            setOpen(true)
          }
          setSearch(event.target.value)
          setActiveIndex(0)
        }}
        onKeyDown={handleKeyDown}
      />
      {loading ? (
        <Spinner size={14} className="combobox__icon" />
      ) : (
        <Icon name="chevron-down" size={16} className="combobox__icon combobox__chevron" />
      )}
      {open && position && portalTarget
        ? createPortal(
            <div
              ref={panelRef}
              id={listboxId}
              className="combobox__panel"
              style={{
                left: position.left,
                width: position.width,
                maxHeight: position.maxHeight,
                top: position.top,
                bottom: position.bottom,
              }}
              role="listbox"
              aria-label={placeholder ?? 'Выбор значения'}
            >
              <div className="combobox__list">
                {entries.length === 0 ? (
                  <div className="combobox__empty">Ничего не найдено</div>
                ) : (
                  entries.map((entry, entryIndex) => {
                    if (entry.type === 'group') {
                      return (
                        <div key={`group-${entry.label}-${entryIndex}`} className="combobox__group-label">
                          {entry.label}
                        </div>
                      )
                    }
                    const optionValue = entry.type === 'clear' ? '' : entry.option.value
                    const optionLabel = entry.type === 'clear' ? placeholder : entry.option.label
                    const optionDisabled = entry.type === 'option' && entry.option.disabled
                    const selected = current !== '' && current === optionValue
                    const active = entry.index !== undefined && entry.index === activeIndex
                    return (
                      <button
                        key={entry.type === 'clear' ? '__clear' : entry.option.value}
                        type="button"
                        role="option"
                        data-option-index={entry.index}
                        aria-selected={selected}
                        disabled={optionDisabled}
                        className={cx('combobox__option', active && 'is-active')}
                        onMouseDown={(event) => event.preventDefault()}
                        onMouseEnter={() => {
                          if (entry.index !== undefined) setActiveIndex(entry.index)
                        }}
                        onClick={() => selectValue(optionValue)}
                      >
                        <span className={cx('combobox__checkbox', selected && 'is-selected')} aria-hidden="true">
                          {selected ? <Icon name="check" size={12} /> : null}
                        </span>
                        <span className="combobox__option-label">{optionLabel}</span>
                      </button>
                    )
                  })
                )}
              </div>
            </div>,
            portalTarget,
          )
        : null}
    </div>
  )
}
