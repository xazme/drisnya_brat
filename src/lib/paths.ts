export type PathParams = Record<string, string | number | boolean | null | undefined>

// Собирает путь с query-параметрами, пропуская пустые и false-значения
export function withParams(path: string, params?: PathParams): string {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === undefined || value === null || value === '' || value === false) continue
    query.set(key, String(value))
  }
  const qs = query.toString()
  return qs ? `${path}?${qs}` : path
}
