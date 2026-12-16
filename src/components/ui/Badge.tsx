import type { ComponentPropsWithRef } from 'react'
import { cx } from '../../lib/cx'

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warn' | 'danger' | 'outline'

export interface BadgeProps extends ComponentPropsWithRef<'span'> {
  tone?: BadgeTone
  dot?: boolean
}

export function Badge({ tone = 'neutral', dot = false, className, ...props }: BadgeProps) {
  return (
    <span
      className={cx('badge', tone !== 'neutral' && `badge--${tone}`, dot && 'badge--dot', className)}
      {...props}
    />
  )
}

export function Code({ className, ...props }: ComponentPropsWithRef<'code'>) {
  return <code className={cx('code', className)} translate="no" {...props} />
}
