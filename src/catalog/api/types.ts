// Общие типы lookup/details ответов для всех каталогов Productization API

export interface LookupBase {
  id: string
  isDeleted: boolean
}

export interface DetailsBase {
  createdDateTimeUtc: string
  updatedDateTimeUtc: string
}

export interface CursorPage<T> {
  items: T[]
  nextCursor: string | null
  hasNext: boolean
}

export interface IdResponse {
  id: string
}

export interface StateVariables {
  id: string
  label?: string
}

export type MutationResult<TData, TVariables> = import('@tanstack/react-query').UseMutationResult<
  TData,
  import('../../core/api/client').ApiError,
  TVariables
>
