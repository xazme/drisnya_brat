import { apiDelete, apiGet, apiPatch, apiPost } from '../../core/api/client'
import type { IdResponse } from './types'

// Все пути — из openapi.yaml (Productization Management API)
export const API_BASE = '/api/v1/management/productization'

// Типизированные обёртки поверх fetch-клиента: конкретные catalog-модули
// уточняют формы ответов через generics
export const catalogApi = {
  list: <T = unknown>(resource: string, params?: object): Promise<T> =>
    apiGet<T>(`${API_BASE}/${resource}`, params),
  get: <T = unknown>(resource: string, id: string): Promise<T> => apiGet<T>(`${API_BASE}/${resource}/${id}`),
  create: (resource: string, body: unknown): Promise<IdResponse> => apiPost<IdResponse>(`${API_BASE}/${resource}`, body),
  post: <T = IdResponse>(resource: string, body: unknown): Promise<T> => apiPost<T>(`${API_BASE}/${resource}`, body),
  remove: (resource: string, id: string): Promise<void> => apiDelete(`${API_BASE}/${resource}/${id}`),
  recover: (resource: string, id: string): Promise<void> => apiPatch<void>(`${API_BASE}/${resource}/${id}/recover`),
  change: (resource: string, id: string, operation: string, body: object): Promise<void> =>
    apiPatch<void>(`${API_BASE}/${resource}/${id}/${operation}`, body),
}
