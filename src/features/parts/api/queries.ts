import type { UseQueryResult } from '@tanstack/react-query'
import type { ApiError } from '../../../core/api/client'
import { useCatalogInfiniteList, useCatalogItem, useCatalogList } from '../../../catalog/api/queries'
import type { CatalogListOptions } from '../../../catalog/api/queries'
import type { Details, ListParamsFor, ListResult, Lookup, ResourceKey } from './types'

export type ListQuery<K extends ResourceKey> = UseQueryResult<ListResult<K>, ApiError>
export type ItemQuery<K extends ResourceKey> = UseQueryResult<Details<K> | undefined, ApiError>

const useList = <K extends ResourceKey>(
  resource: K,
  params: ListParamsFor<K>,
  options: CatalogListOptions = {},
): ListQuery<K> => useCatalogList<ListResult<K>, ListParamsFor<K>>(resource, params, options)

const useItem = <K extends ResourceKey>(resource: K, id: string | undefined): ItemQuery<K> =>
  useCatalogItem<Details<K>>(resource, id)

// Все списки parts с курсорной пагинацией: держим предыдущую страницу при перелистывании
const cursorListOptions = { staleTime: 30_000, keepPrevious: true }

// Названия запчастей
export const usePartNames = (params: ListParamsFor<'part-names'> = {}): ListQuery<'part-names'> =>
  useList('part-names', params, cursorListOptions)
export const usePartName = (id: string | undefined): ItemQuery<'part-names'> => useItem('part-names', id)

// OEM-номера
export const useOems = (params: ListParamsFor<'oems'> = {}): ListQuery<'oems'> =>
  useList('oems', params, cursorListOptions)
export const useOem = (id: string | undefined): ItemQuery<'oems'> => useItem('oems', id)

// Запчасти (курсорная постраничная навигация)
export const useVehicleParts = (
  params: ListParamsFor<'vehicle-parts'>,
  options: { enabled?: boolean } = {},
): ListQuery<'vehicle-parts'> =>
  useList('vehicle-parts', params, { ...cursorListOptions, enabled: options.enabled })
export const useVehiclePart = (id: string | undefined): ItemQuery<'vehicle-parts'> => useItem('vehicle-parts', id)

// Связи запчастей с OEM-номерами
export const useVehiclePartOems = (params: ListParamsFor<'vehicle-part-oems'> = {}): ListQuery<'vehicle-part-oems'> =>
  useList('vehicle-part-oems', params, cursorListOptions)
export const useVehiclePartOem = (id: string | undefined): ItemQuery<'vehicle-part-oems'> =>
  useItem('vehicle-part-oems', id)

// Совместимости запчастей с автомобилями
export const useVehiclePartCompatibilities = (
  params: ListParamsFor<'vehicle-part-compatibilities'> = {},
): ListQuery<'vehicle-part-compatibilities'> =>
  useList('vehicle-part-compatibilities', params, cursorListOptions)
export const useVehiclePartCompatibility = (id: string | undefined): ItemQuery<'vehicle-part-compatibilities'> =>
  useItem('vehicle-part-compatibilities', id)

// Infinite scroll для справочников: накапливает страницы по курсору
export const usePartNamesInfinite = (params: Omit<ListParamsFor<'part-names'>, 'cursor'> = {}) =>
  useCatalogInfiniteList<Lookup<'part-names'>, Omit<ListParamsFor<'part-names'>, 'cursor'>>('part-names', params)

export const useOemsInfinite = (params: Omit<ListParamsFor<'oems'>, 'cursor'> = {}) =>
  useCatalogInfiniteList<Lookup<'oems'>, Omit<ListParamsFor<'oems'>, 'cursor'>>('oems', params)
