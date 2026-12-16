import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { Icon } from './Icon'
import { Button } from './Button'

export interface PagerProps {
  page: number
  canPrev: boolean
  canNext: boolean
  isPending?: boolean
  onPrev: () => void
  onNext: () => void
  summary?: ReactNode
  className?: string
}

export function Pager({ page, canPrev, canNext, isPending, onPrev, onNext, summary, className }: PagerProps) {
  return (
    <div className={cx('pager', className)}>
      <div className="pager__info">{summary}</div>
      <div className="pager__nav">
        <Button size="sm" onClick={onPrev} disabled={!canPrev || isPending}>
          <Icon name="arrow-left" size={16} />
          Назад
        </Button>
        <span className="pager__page">Стр. {page}</span>
        <Button size="sm" onClick={onNext} disabled={!canNext || isPending}>
          Вперёд
          <Icon name="arrow-right" size={16} />
        </Button>
      </div>
    </div>
  )
}
