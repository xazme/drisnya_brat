import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { Icon } from './Icon'
import { Button } from './Button'
import { Select } from './Select'
import { PAGE_SIZES } from '../../lib/pageSizes'

export interface PagerProps {
  page: number
  maxPage?: number
  canPrev: boolean
  canNext: boolean
  isPending?: boolean
  onPrev: () => void
  onNext: () => void
  onPageChange?: (page: number) => void
  summary?: ReactNode
  size?: number
  onSizeChange?: (size: string) => void
  className?: string
}

export function Pager({
  page,
  maxPage = 1,
  canPrev,
  canNext,
  isPending,
  onPrev,
  onNext,
  onPageChange,
  summary,
  size,
  onSizeChange,
  className,
}: PagerProps) {
  return (
    <div className={cx('pager', className)}>
      <div className="pager__info">{summary}</div>
      <div className="pager__nav">
        {onSizeChange ? (
          <Select
            className="pager__size"
            aria-label="Записей на страницу"
            options={PAGE_SIZES.map((value) => ({ value: String(value), label: `${value} на страницу` }))}
            value={String(size ?? 50)}
            disabled={isPending}
            onChange={(event) => onSizeChange(event.target.value)}
          />
        ) : null}
        <Button
          variant="ghost"
          size="sm"
          className="pager__step"
          onClick={onPrev}
          disabled={!canPrev || isPending}
          aria-label="Предыдущая страница"
          title="Предыдущая страница"
        >
          <Icon name="arrow-left" size={16} />
        </Button>
        {onPageChange ? (
          <Select
            className="pager__select"
            aria-label="Выбрать страницу"
            options={Array.from({ length: maxPage }, (_, index) => ({
              value: String(index + 1),
              label: `Страница ${index + 1}`,
            }))}
            value={String(page)}
            disabled={isPending || maxPage <= 1}
            onChange={(event) => onPageChange(Number(event.target.value))}
          />
        ) : (
          <span className="pager__page" title="Текущая страница" aria-label={`Страница ${page}`}>
            {page}
          </span>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="pager__step"
          onClick={onNext}
          disabled={!canNext || isPending}
          aria-label="Следующая страница"
          title="Следующая страница"
        >
          <Icon name="arrow-right" size={16} />
        </Button>
      </div>
    </div>
  )
}
