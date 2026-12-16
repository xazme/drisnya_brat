import { useCallback, useState } from 'react'
import type { FormValues } from './validate'

export interface FormState<T extends FormValues> {
  values: T
  setField: <K extends keyof T>(name: K, value: T[K]) => void
  setFields: (patch: Partial<T>) => void
  errors: Record<string, string>
  setErrors: (errors: Record<string, string>) => void
}

export function useFormState<T extends FormValues>(initialValues: T): FormState<T> {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const setField = useCallback(
    <K extends keyof T>(name: K, value: T[K]) => {
      setValues((prev) => ({ ...prev, [name]: value }))
    },
    [],
  )
  const setFields = useCallback((patch: Partial<T>) => {
    setValues((prev) => ({ ...prev, ...patch }))
  }, [])

  return { values, setField, setFields, errors, setErrors }
}
