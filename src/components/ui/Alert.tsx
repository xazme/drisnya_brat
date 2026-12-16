import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { Button } from './Button'

export interface AlertProps {
  tone?: 'info' | 'danger'
  icon?: IconName
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
}

export function Alert({ tone = 'info', icon, title, description, action, className }: AlertProps) {
  return (
    <div className={cx('alert', `alert--${tone}`, className)} role={tone === 'danger' ? 'alert' : undefined}>
      <span className="alert__icon">
        <Icon name={icon ?? (tone === 'danger' ? 'alert-circle' : 'info')} size={18} />
      </span>
      <div className="alert__content">
        {title ? <div className="alert__title">{title}</div> : null}
        {description ? <div className="alert__desc">{description}</div> : null}
      </div>
      {action ? <div className="alert__actions">{action}</div> : null}
    </div>
  )
}

export interface ErrorBlockProps {
  error: Error | null | undefined
  onRetry?: () => void
  title?: string
}

export function ErrorBlock({ error, onRetry, title }: ErrorBlockProps) {
  if (!error) return null
  return (
    <Alert
      tone="danger"
      title={title ?? 'Не удалось загрузить данные'}
      description={error.message}
      action={
        onRetry ? (
          <Button size="sm" icon="refresh" onClick={onRetry}>
            Повторить
          </Button>
        ) : null
      }
    />
  )
}
