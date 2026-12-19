import { keepPreviousData, useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query'
import type { InfiniteData, UseInfiniteQueryResult, UseQueryOptions, UseQueryResult } from '@tanstack/react-query'
import { ApiError } from '../../core/api/client'
import { catalogApi } from './client'
import { findInResourceCache } from './cache'
import type { CursorPage, LookupBase } from './types'

const LIST_STALE_TIME = 60_000
const ITEM_STALE_TIME = 5 * 60_000

export interface CatalogListOptions {
  enabled?: boolean
  staleTime?: number
  keepPrevious?: boolean
}

export function useCatalogList<T, P extends object>(
  resource: string,
  params: P,
  options: CatalogListOptions = {},
): UseQueryResult<T, ApiError> {
  return useQuery<T, ApiError>({
    queryKey: [resource, 'list', params],
    queryFn: () => catalogApi.list<T>(resource, params),
    staleTime: options.staleTime ?? LIST_STALE_TIME,
    enabled: options.enabled,
    placeholderData: options.keepPrevious ? keepPreviousData : undefined,
  })
}

// CQRS: только что созданный объект может ещё не быть в read-модели —
// при 404 карточки делаем несколько попыток с нарастающей паузой
const itemRetry = {
  retry: (count: number, error: unknown) => error instanceof ApiError && error.status === 404 && count < 4,
  retryDelay: (attempt: number) => 400 * 2 ** attempt,
}

export function useCatalogItem<T extends LookupBase>(
  resource: string,
  id: string | undefined,
): UseQueryResult<T | undefined, ApiError> {
  const queryClient = useQueryClient()
  // Условный тип NonFunctionGuard<T> в опциях TanStack не разрешается для generic-объединения,
  // поэтому объект опций приводится к итоговому типу целиком
  const options = {
    queryKey: [resource, 'item', id],
    queryFn: () => catalogApi.get<T>(resource, id as string),
    enabled: Boolean(id),
    staleTime: ITEM_STALE_TIME,
    retry: itemRetry.retry,
    retryDelay: itemRetry.retryDelay,
    placeholderData: () => (id ? findInResourceCache<T>(queryClient, resource, id) : undefined),
  }
  return useQuery(options as unknown as UseQueryOptions<T, ApiError, T | undefined>)
}

export interface CatalogInfiniteListOptions {
  enabled?: boolean
  staleTime?: number
}

export type CatalogInfiniteData<T> = InfiniteData<CursorPage<T>, string | undefined>

// Бесконечный список на курсорной пагинации: страницы накапливаются через useInfiniteQuery
export function useCatalogInfiniteList<T extends LookupBase, P extends object>(
  resource: string,
  params: P,
  options: CatalogInfiniteListOptions = {},
): UseInfiniteQueryResult<CatalogInfiniteData<T>, ApiError> {
  return useInfiniteQuery<
    CursorPage<T>,
    ApiError,
    InfiniteData<CursorPage<T>, string | undefined>,
    readonly unknown[],
    string | undefined
  >({
    queryKey: [resource, 'infinite', params],
    queryFn: ({ pageParam }) => catalogApi.list<CursorPage<T>>(resource, { ...params, cursor: pageParam }),
    initialPageParam: undefined,
    getNextPageParam: (lastPage) => (lastPage.hasNext ? (lastPage.nextCursor ?? undefined) : undefined),
    staleTime: options.staleTime ?? LIST_STALE_TIME,
    enabled: options.enabled,
  })
}

export function cursorPagesItems<T>(data: CatalogInfiniteData<T> | undefined): T[] | undefined {
  return data ? data.pages.flatMap((page) => page.items) : undefined
}
