import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { Icon } from './Icon'
import { Spinner } from './Button'

export interface SelectOption {
  value: string
  label: ReactNode
  disabled?: boolean
}

export interface SelectOptionGroup {
  label: string
  options: readonly SelectOption[]
}

export interface SelectProps extends Omit<ComponentPropsWithRef<'select'>, 'size'> {
  options?: readonly (SelectOption | SelectOptionGroup)[]
  placeholder?: string
  loading?: boolean
  invalid?: boolean
}

function isGroup(option: SelectOption | SelectOptionGroup): option is SelectOptionGroup {
  return 'options' in option
}

function Option({ value, label, disabled }: SelectOption) {
  return (
    <option value={value} disabled={disabled}>
      {label}
    </option>
  )
}

export function Select({ className, options = [], placeholder, loading = false, invalid, disabled, ...props }: SelectProps) {
  return (
    <div className={cx('select-wrap', className)}>
      <select
        className="select"
        aria-invalid={invalid ? 'true' : undefined}
        disabled={disabled || loading}
        {...props}
      >
        {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
        {options.map((option) =>
          isGroup(option) ? (
            <optgroup key={option.label} label={option.label}>
              {option.options.map((item) => (
                <Option key={item.value} {...item} />
              ))}
            </optgroup>
          ) : (
            <Option key={option.value} {...option} />
          ),
        )}
      </select>
      {loading ? <Spinner size={14} /> : <Icon name="chevron-down" size={16} />}
    </div>
  )
}
