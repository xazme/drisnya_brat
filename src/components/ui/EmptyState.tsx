import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { Icon } from './Icon'
import type { IconName } from './Icon'

export interface EmptyStateProps {
  icon?: IconName
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon = 'inbox', title = 'Ничего не найдено', description, action, className }: EmptyStateProps) {
  return (
    <div className={cx('empty', className)}>
      <span className="empty__icon">
        <Icon name={icon} size={22} />
      </span>
      <div className="empty__title">{title}</div>
      {description ? <div className="empty__desc">{description}</div> : null}
      {action ? <div className="empty__action">{action}</div> : null}
    </div>
  )
}
