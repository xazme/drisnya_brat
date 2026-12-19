import { useEffect, useEffectEvent, useId, useRef, useState } from 'react'
import { cursorPagesItems } from '../../../catalog/api/queries'
import { Button, Spinner } from '../../../components/ui/Button'
import { Icon } from '../../../components/ui/Icon'
import { SearchInput } from '../../../components/ui/SearchInput'
import { cx } from '../../../lib/cx'
import { useOemsInfinite } from '../api/queries'
import type { OemLookup } from '../api/types'

export interface OemPickerProps {
  selected: readonly OemLookup[]
  onChange: (oems: OemLookup[]) => void
  excludeIds?: ReadonlySet<string>
  error?: string
}

// Выбор OEM-номеров для привязки к запчасти: серверный prefix-поиск,
// бесконечная подгрузка списка и выбор нескольких номеров за раз
export function OemPicker({ selected, onChange, excludeIds, error }: OemPickerProps) {
  const inputId = useId()
  const [prefix, setPrefix] = useState('')
  const trimmedPrefix = prefix.trim()
  const oems = useOemsInfinite({
    prefix: trimmedPrefix || undefined,
    includeDeleted: false,
    size: 50,
  })
  const items = cursorPagesItems(oems.data) ?? []

  const listRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const loadMore = () => {
    void Promise.resolve(oems.fetchNextPage()).catch(() => undefined)
  }
  const loadMoreOnVisible = useEffectEvent(loadMore)

  useEffect(() => {
    if (!oems.hasNextPage || oems.isFetchingNextPage || oems.isFetchNextPageError) return
    const list = listRef.current
    const sentinel = sentinelRef.current
    if (!list || !sentinel) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMoreOnVisible()
      },
      { root: list, rootMargin: '80px' },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [oems.hasNextPage, oems.isFetchingNextPage, oems.isFetchNextPageError])

  return (
    <div className="field">
      <label className="field__label" htmlFor={inputId}>
        OEM-номер
        <span className="req" aria-hidden="true">
          *
        </span>
      </label>
      <div className="oem-picker">
        <SearchInput
          id={inputId}
          className="search--block"
          name="oemSearch"
          value={prefix}
          onChange={setPrefix}
          placeholder="Начните вводить OEM-номер, например 04465…"
          label="Поиск OEM-номера"
          debounce={300}
          onKeyDown={(event) => {
            // Enter в поиске не должен отправлять форму, пока номер не выбран из списка
            if (event.key === 'Enter') event.preventDefault()
          }}
        />

        {selected.length > 0 ? (
          <div className="picker-selected">
            <div className="picker-selected__head">
              <span className="faint">
                Выбрано: {selected.length} · можно выбрать несколько
              </span>
              <Button variant="ghost" size="sm" icon="close" onClick={() => onChange([])}>
                Очистить
              </Button>
            </div>
            <div className="picker-chips">
              {selected.map((oem) => (
                <span key={oem.id} className="picker-chip">
                  <span className="mono">{oem.oem}</span>
                  <button
                    type="button"
                    className="picker-chip-remove"
                    aria-label={`Убрать ${oem.oem}`}
                    onClick={() => onChange(selected.filter((item) => item.id !== oem.id))}
                  >
                    <Icon name="close" size={12} />
                  </button>
                </span>
              ))}
            </div>
          </div>
        ) : null}

        <div
          className="oem-picker__list"
          ref={listRef}
          role="listbox"
          aria-label="OEM-номера"
          aria-multiselectable="true"
        >
          {oems.isPending ? (
            <div className="oem-picker__state">
              <Spinner size={16} />
              Загружаем OEM-номера…
            </div>
          ) : oems.error && items.length === 0 ? (
            <div className="oem-picker__state">
              <span>{oems.error.message}</span>
              <Button size="sm" icon="refresh" onClick={() => void oems.refetch()}>
                Повторить
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className="oem-picker__state">
              {trimmedPrefix ? `Ничего не найдено по запросу «${trimmedPrefix}»` : 'OEM-номеров пока нет'}
            </div>
          ) : (
            items.map((oem) => {
              const linked = excludeIds?.has(oem.id) ?? false
              const active = selected.some((item) => item.id === oem.id)
              return (
                <button
                  key={oem.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  disabled={linked}
                  className={cx('oem-picker__item', active && 'is-selected')}
                  onClick={() =>
                    onChange(
                      active
                        ? selected.filter((item) => item.id !== oem.id)
                        : [...selected, oem],
                    )
                  }
                >
                  <span className="oem-picker__main">
                    <span className="mono">{oem.oem}</span>
                    {oem.oemNormalized && oem.oemNormalized !== oem.oem ? (
                      <span className="cell-sub mono">{oem.oemNormalized}</span>
                    ) : null}
                  </span>
                  {linked ? (
                    <span className="faint">уже привязан</span>
                  ) : active ? (
                    <Icon name="check-circle" size={16} />
                  ) : null}
                </button>
              )
            })
          )}
          {items.length > 0 ? (
            <div className="oem-picker__more" ref={sentinelRef}>
              {oems.isFetchNextPageError ? (
                <>
                  <span className="faint">Не удалось загрузить ещё</span>
                  <Button size="sm" icon="refresh" onClick={loadMore}>
                    Повторить
                  </Button>
                </>
              ) : oems.isFetchingNextPage ? (
                <>
                  <Spinner size={14} />
                  <span className="faint">Загружаем ещё…</span>
                </>
              ) : oems.hasNextPage ? (
                <Button size="sm" icon="chevron-down" onClick={loadMore}>
                  Загрузить ещё
                </Button>
              ) : (
                <span className="faint">Все загружены</span>
              )}
            </div>
          ) : null}
        </div>
      </div>
      {error ? (
        <div className="field__error" role="alert">
          <Icon name="alert-circle" size={13} />
          {error}
        </div>
      ) : (
        <div className="field__hint">Если нужного номера нет — добавьте его в разделе «OEM-номера»</div>
      )}
    </div>
  )
}
