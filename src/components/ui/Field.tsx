import { Children, cloneElement, useId } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { Icon } from './Icon'

export interface FieldProps {
  label?: ReactNode
  hint?: ReactNode
  error?: string
  name?: string
  required?: boolean
  className?: string
  children: ReactElement<Record<string, unknown>>
}

// Обёртка поля формы: подпись, подсказка, ошибка. Передаёт единственному
// дочернему элементу id, name, data-field и aria-атрибуты
export function Field({ label, hint, error, name, required = false, className, children }: FieldProps) {
  const id = useId()
  const control = Children.only(children)
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(' ')
  return (
    <div className={cx('field', className)}>
      {label ? (
        <label className="field__label" htmlFor={id}>
          {label}
          {required ? (
            <span className="req" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      ) : null}
      {cloneElement(control, {
        id,
        name,
        'data-field': name,
        invalid: error ? true : undefined,
        'aria-describedby': describedBy || undefined,
        required: required || undefined,
      })}
      {error ? (
        <div className="field__error" id={`${id}-error`}>
          <Icon name="alert-circle" size={13} />
          {error}
        </div>
      ) : hint ? (
        <div className="field__hint" id={`${id}-hint`}>
          {hint}
        </div>
      ) : null}
    </div>
  )
}

export function FieldRow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('field__row', className)}>{children}</div>
}
