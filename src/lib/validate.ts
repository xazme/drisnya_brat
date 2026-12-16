export type FormValues = Record<string, unknown>
export type Rule = (value: unknown, values: FormValues) => string | undefined

export function isEmpty(value: unknown): boolean {
  return value === undefined || value === null || (typeof value === 'string' && value.trim() === '')
}

export const required =
  (message = 'Обязательное поле') =>
  (value: unknown): string | undefined =>
    isEmpty(value) ? message : undefined

export const integer =
  (message = 'Введите целое число') =>
  (value: unknown): string | undefined =>
    !isEmpty(value) && !Number.isInteger(Number(value)) ? message : undefined

export const min =
  (bound: number, message?: string) =>
  (value: unknown): string | undefined =>
    !isEmpty(value) && Number(value) < bound ? (message ?? `Минимум ${bound}`) : undefined

export const max =
  (bound: number, message?: string) =>
  (value: unknown): string | undefined =>
    !isEmpty(value) && Number(value) > bound ? (message ?? `Максимум ${bound}`) : undefined

export function validate(values: FormValues, rules: Record<string, readonly Rule[]>): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const [field, checks] of Object.entries(rules)) {
    for (const check of checks) {
      const message = check(values[field], values)
      if (message) {
        errors[field] = message
        break
      }
    }
  }
  return errors
}

export function focusFirstError(errors: Record<string, string>): void {
  const first = Object.keys(errors)[0]
  if (!first) return
  const root: ParentNode = document.querySelector('dialog[open]') ?? document
  root.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus()
}
