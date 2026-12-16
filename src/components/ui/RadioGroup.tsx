import { useId } from 'react'
import type { ReactNode } from 'react'
import { Icon } from './Icon'

export interface RadioOption {
  value: string
  label: ReactNode
}

export interface RadioGroupProps {
  label: ReactNode
  name: string
  options: readonly RadioOption[]
  value: string
  onChange: (value: string) => void
  error?: string
  className?: string
}

// Радио-группа с собственной подписью (стрелки переключают варианты нативно)
export function RadioGroup({ label, name, options, value, onChange, error, className }: RadioGroupProps) {
  const baseId = useId()
  return (
    <div
      className={className ? `field ${className}` : 'field'}
      role="radiogroup"
      aria-labelledby={`${baseId}-label`}
      aria-describedby={error ? `${baseId}-error` : undefined}
    >
      <div className="field__label" id={`${baseId}-label`}>
        {label}
      </div>
      <div className="radio-group">
        {options.map((option) => (
          <label key={option.value} className="radio">
            <input
              type="radio"
              className="radio__input"
              name={name}
              data-field={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span className="radio__dot" aria-hidden="true" />
            <span className="radio__label">{option.label}</span>
          </label>
        ))}
      </div>
      {error ? (
        <div className="field__error" id={`${baseId}-error`}>
          <Icon name="alert-circle" size={13} />
          {error}
        </div>
      ) : null}
    </div>
  )
}
