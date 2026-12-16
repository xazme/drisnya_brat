import { useId } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cx } from '../../lib/cx'

export interface SwitchProps extends ComponentPropsWithRef<'input'> {
  label: ReactNode
  className?: string
  invalid?: boolean
}

export function Switch({ label, className, invalid: _invalid, ...props }: SwitchProps) {
  const id = useId()
  return (
    <label className={cx('switch', className)}>
      <input id={id} type="checkbox" role="switch" className="switch__input" {...props} />
      <span className="switch__track" aria-hidden="true" />
      <span className="switch__label">{label}</span>
    </label>
  )
}
