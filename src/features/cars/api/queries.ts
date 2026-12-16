import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import type { QueryClient, UseQueryOptions, UseQueryResult } from '@tanstack/react-query'
import { ApiError } from '../../../api/client'
import { api } from './resources'
import type { ListParamsFor, ListResult, Details, ResourceKey } from './types'

const LIST_STALE_TIME = 60_000
const ITEM_STALE_TIME = 5 * 60_000

export type ListQuery<K extends ResourceKey> = UseQueryResult<ListResult<K>, ApiError>
export type ItemQuery<K extends ResourceKey> = UseQueryResult<Details<K> | undefined, ApiError>

interface ListOptions {
  enabled?: boolean
  staleTime?: number
  keepPrevious?: boolean
}

function useList<K extends ResourceKey>(resource: K, params: ListParamsFor<K>, options: ListOptions = {}): ListQuery<K> {
  return useQuery<ListResult<K>, ApiError>({
    queryKey: [resource, 'list', params],
    queryFn: () => api.list(resource, params),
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

// Ищет объект в уже загруженных списках, чтобы карточка показывалась сразу
// при переходе из таблицы — без цепочки последовательных запросов
function findInLists<K extends ResourceKey>(queryClient: QueryClient, resource: K, id: string): Details<K> | undefined {
  for (const query of queryClient.getQueryCache().findAll({ queryKey: [resource] })) {
    const data = query.state.data as unknown
    if (!data) continue
    if (Array.isArray(data)) {
      const found = (data as Details<K>[]).find((item) => item.id === id)
      if (found) return found
    } else if (Array.isArray((data as { items?: Details<K>[] }).items)) {
      const found = (data as { items: Details<K>[] }).items.find((item) => item.id === id)
      if (found) return found
    } else if ((data as Details<K>).id === id) {
      return data as Details<K>
    }
  }
  return undefined
}

function useItem<K extends ResourceKey>(resource: K, id: string | undefined): ItemQuery<K> {
  const queryClient = useQueryClient()
  // Условный тип NonFunctionGuard<T> в опциях TanStack не разрешается для generic-объединения,
  // поэтому объект опций приводится к итоговому типу целиком
  const options = {
    queryKey: [resource, 'item', id],
    queryFn: () => api.get(resource, id as string),
    enabled: Boolean(id),
    staleTime: ITEM_STALE_TIME,
    retry: itemRetry.retry,
    retryDelay: itemRetry.retryDelay,
    placeholderData: () => (id ? findInLists(queryClient, resource, id) : undefined),
  }
  return useQuery(options as unknown as UseQueryOptions<Details<K>, ApiError, Details<K> | undefined>)
}

// Марки
export const useBrands = (params: ListParamsFor<'car-brands'> = {}): ListQuery<'car-brands'> =>
  useList('car-brands', params)
export const useBrand = (id: string | undefined): ItemQuery<'car-brands'> => useItem('car-brands', id)

// Модели
export const useBrandModels = (params: ListParamsFor<'brand-models'> = {}): ListQuery<'brand-models'> =>
  useList('brand-models', params, { enabled: Boolean(params.carBrandId) })
export const useBrandModel = (id: string | undefined): ItemQuery<'brand-models'> => useItem('brand-models', id)

// Поколения
export const useModelGenerations = (params: ListParamsFor<'model-generations'> = {}): ListQuery<'model-generations'> =>
  useList('model-generations', params, { enabled: Boolean(params.brandModelId) })
export const useModelGeneration = (id: string | undefined): ItemQuery<'model-generations'> =>
  useItem('model-generations', id)

// Кузова
export const useGenerationBodies = (params: ListParamsFor<'generation-bodies'> = {}): ListQuery<'generation-bodies'> =>
  useList('generation-bodies', params)
export const useGenerationBody = (id: string | undefined): ItemQuery<'generation-bodies'> =>
  useItem('generation-bodies', id)

// Спецификации
export const useVehicleSpecs = (params: ListParamsFor<'vehicle-specs'> = {}): ListQuery<'vehicle-specs'> =>
  useList('vehicle-specs', params)
export const useVehicleSpec = (id: string | undefined): ItemQuery<'vehicle-specs'> => useItem('vehicle-specs', id)

// Двигатели
export const useEngines = (params: ListParamsFor<'engines'> = {}): ListQuery<'engines'> => useList('engines', params)
export const useEngine = (id: string | undefined): ItemQuery<'engines'> => useItem('engines', id)

// Коробки передач
export const useGearboxes = (params: ListParamsFor<'gearboxes'> = {}): ListQuery<'gearboxes'> =>
  useList('gearboxes', params)
export const useGearbox = (id: string | undefined): ItemQuery<'gearboxes'> => useItem('gearboxes', id)

// Силовые агрегаты
export const usePowerTrains = (params: ListParamsFor<'power-trains'> = {}): ListQuery<'power-trains'> =>
  useList('power-trains', params)
export const usePowerTrain = (id: string | undefined): ItemQuery<'power-trains'> => useItem('power-trains', id)

// Автомобили (курсорная постраничная навигация)
export const useVehicles = (params: ListParamsFor<'vehicles'>): ListQuery<'vehicles'> =>
  useList('vehicles', params, { staleTime: 30_000, keepPrevious: true })
export const useVehicle = (id: string | undefined): ItemQuery<'vehicles'> => useItem('vehicles', id)
