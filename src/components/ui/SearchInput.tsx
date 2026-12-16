import { useEffect, useEffectEvent, useState } from 'react'
import type { ComponentPropsWithRef } from 'react'
import { cx } from '../../lib/cx'
import { Icon } from './Icon'
import { IconButton } from './Button'
import { Input } from './Input'

export interface SearchInputProps extends Omit<ComponentPropsWithRef<'input'>, 'value' | 'onChange' | 'type' | 'size'> {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  debounce?: number
  className?: string
  label?: string
  name?: string
}

// Поле поиска с задержкой перед вызовом onChange, чтобы не слать запрос на каждую букву.
// `value` — внешний источник истины (URL); при внешнем изменении поле синхронизируется
export function SearchInput({
  value,
  onChange,
  placeholder = 'Поиск…',
  debounce = 300,
  className,
  label = 'Поиск',
  name = 'q',
  ...props
}: SearchInputProps) {
  const [text, setText] = useState(value)
  const [prevValue, setPrevValue] = useState(value)
  if (value !== prevValue) {
    setPrevValue(value)
    if (value !== text) setText(value)
  }
  const onChangeEvent = useEffectEvent(onChange)

  useEffect(() => {
    if (text === value) return
    const timer = setTimeout(() => onChangeEvent(text), debounce)
    return () => clearTimeout(timer)
  }, [text, value, debounce])

  return (
    <div className={cx('search', className)}>
      <Icon name="search" size={16} />
      <Input
        type="text"
        name={name}
        inputMode="search"
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        aria-label={label}
        value={text}
        onChange={(event) => setText(event.target.value)}
        {...props}
      />
      {text ? (
        <IconButton
          icon="close"
          label="Очистить"
          size={14}
          className="search__clear"
          onClick={() => {
            setText('')
            onChange('')
          }}
        />
      ) : null}
    </div>
  )
}
