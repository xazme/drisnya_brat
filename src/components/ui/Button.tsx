import type { ComponentPropsWithRef } from 'react'
import { cx } from '../../lib/cx'
import { Icon } from './Icon'
import type { IconName } from './Icon'

export function Spinner({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cx('spinner', className)}
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  )
}

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant
  size?: 'sm'
  icon?: IconName
  loading?: boolean
  block?: boolean
}

export function Button({
  variant = 'secondary',
  size,
  icon,
  loading = false,
  block = false,
  className,
  children,
  type = 'button',
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx('btn', `btn--${variant}`, size === 'sm' && 'btn--sm', block && 'btn--block', loading && 'is-pending', className)}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Spinner /> : icon ? <Icon name={icon} size={16} /> : null}
      {children}
    </button>
  )
}

export type IconButtonVariant = 'ghost' | 'danger' | 'success'

export interface IconButtonProps extends ComponentPropsWithRef<'button'> {
  icon: IconName
  label: string
  variant?: IconButtonVariant
  size?: number
  loading?: boolean
}

export function IconButton({
  icon,
  label,
  variant = 'ghost',
  size = 16,
  loading = false,
  className,
  disabled,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      className={cx('icon-btn', variant !== 'ghost' && `icon-btn--${variant}`, loading && 'is-pending', className)}
      aria-label={label}
      title={label}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Spinner size={size} /> : <Icon name={icon} size={size} />}
    </button>
  )
}
