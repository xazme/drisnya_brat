const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

export interface BackendErrorPayload {
  error?: { type?: string; message?: string; status?: number; path?: string; data?: unknown }
  detail?: string
  title?: string
  message?: string
}

export class ApiError extends Error {
  readonly status: number
  // Тип ошибки бэкенда (например, BusinessRuleViolationException) или null
  readonly kind: string | null

  constructor(message: string, { status = 0, kind = null, cause }: { status?: number; kind?: string | null; cause?: unknown } = {}) {
    super(message, { cause })
    this.name = 'ApiError'
    this.status = status
    this.kind = kind
  }
}

export function buildUrl(path: string, params?: object): URL {
  const url = new URL(`${BASE_URL}${path}`, window.location.origin)
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === undefined || value === null || value === '' || value === false) continue
    url.searchParams.set(key, String(value))
  }
  return url
}

async function readError(response: Response): Promise<{ message: string; kind: string | null }> {
  let payload: BackendErrorPayload | null = null
  try {
    payload = (await response.clone().json()) as BackendErrorPayload
  } catch {
    // тело ответа — не JSON
  }
  const kind = payload?.error?.type ?? null
  const detail = payload?.error?.message ?? payload?.detail ?? payload?.title ?? payload?.message
  if (typeof detail === 'string' && detail.trim()) return { message: detail, kind }
  if (response.status === 404) return { message: 'Объект не найден (404).', kind }
  if (response.status === 409) return { message: 'Конфликт: возможно, такой объект уже существует (409).', kind }
  if (response.status >= 500) return { message: `Внутренняя ошибка сервера (${response.status}).`, kind }
  const text = (await response.text()).trim()
  return { message: text || `Ошибка запроса (${response.status}).`, kind }
}

async function request<T>(method: string, path: string, { params, body }: { params?: object; body?: unknown } = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      headers:
        body === undefined
          ? { Accept: 'application/json' }
          : { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (cause) {
    throw new ApiError('Сервер недоступен. Проверьте, что бэкенд запущен.', { cause })
  }
  if (!response.ok) {
    const { message, kind } = await readError(response)
    throw new ApiError(message, { status: response.status, kind })
  }
  if (response.status === 204) return undefined as T
  const text = await response.text()
  return (text ? JSON.parse(text) : null) as T
}

export const apiGet = <T>(path: string, params?: object): Promise<T> => request<T>('GET', path, { params })
export const apiPost = <T>(path: string, body: unknown): Promise<T> => request<T>('POST', path, { body })
export const apiPatch = <T>(path: string, body?: unknown): Promise<T> => request<T>('PATCH', path, { body })
export const apiDelete = (path: string): Promise<void> => request<void>('DELETE', path)

// Известные формулировки бэкенда → понятное пояснение на русском
const KNOWN_MESSAGES: readonly (readonly [RegExp, string])[] = [
  [/cannot be deleted because it has active/i, 'На объект ссылаются активные записи — сначала удалите или переназначьте их.'],
]

export function friendlyMessage(error: Error): string {
  for (const [pattern, text] of KNOWN_MESSAGES) {
    if (pattern.test(error.message)) return text
  }
  return error.message
}
