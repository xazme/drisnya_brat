import type { ComponentPropsWithRef } from 'react'
import { cx } from '../../lib/cx'

export interface InputProps extends Omit<ComponentPropsWithRef<'input'>, 'size'> {
  invalid?: boolean
  size?: 'sm'
}

export function Input({ className, invalid, size, ...props }: InputProps) {
  return (
    <input
      className={cx('input', size === 'sm' && 'input--sm', className)}
      aria-invalid={invalid ? 'true' : undefined}
      {...props}
    />
  )
}

export interface TextareaProps extends ComponentPropsWithRef<'textarea'> {
  invalid?: boolean
}

export function Textarea({ className, invalid, ...props }: TextareaProps) {
  return (
    <textarea
      className={cx('textarea', className)}
      aria-invalid={invalid ? 'true' : undefined}
      {...props}
    />
  )
}
