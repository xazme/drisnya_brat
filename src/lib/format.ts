export const DASH = '—'

const dateTimeFormat = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

const numberFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 })

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return DASH
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? DASH : dateTimeFormat.format(date)
}

export function formatNumber(value: number | null | undefined): string {
  return typeof value === 'number' && Number.isFinite(value) ? numberFormat.format(value) : DASH
}

export function formatCapacity(liters: number | null | undefined): string {
  return typeof liters === 'number' && Number.isFinite(liters)
    ? `${numberFormat.format(liters)}\u00a0л`
    : DASH
}

export function formatYears(startYear: number | null | undefined, endYear: number | null | undefined): string {
  if (!startYear && !endYear) return DASH
  if (!startYear) return `до ${endYear}`
  return endYear ? `${startYear}–${endYear}` : `${startYear}–наст. время`
}

type PluralForms = readonly [one: string, few: string, many: string]

export function plural(count: number, [one, few, many]: PluralForms): string {
  const abs = Math.abs(count) % 100
  const last = abs % 10
  if (abs > 10 && abs < 20) return many
  if (last > 1 && last < 5) return few
  if (last === 1) return one
  return many
}

export function formatCount(count: number, forms: PluralForms): string {
  return `${formatNumber(count)} ${plural(count, forms)}`
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
