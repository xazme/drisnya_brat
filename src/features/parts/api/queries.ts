import type { UseQueryResult } from '@tanstack/react-query'
import type { ApiError } from '../../../core/api/client'
import { useCatalogItem, useCatalogList } from '../../../catalog/api/queries'
import type { CatalogListOptions } from '../../../catalog/api/queries'
import type { Details, ListParamsFor, ListResult, ResourceKey } from './types'

export type ListQuery<K extends ResourceKey> = UseQueryResult<ListResult<K>, ApiError>
export type ItemQuery<K extends ResourceKey> = UseQueryResult<Details<K> | undefined, ApiError>

const useList = <K extends ResourceKey>(
  resource: K,
  params: ListParamsFor<K>,
  options: CatalogListOptions = {},
): ListQuery<K> => useCatalogList<ListResult<K>, ListParamsFor<K>>(resource, params, options)

const useItem = <K extends ResourceKey>(resource: K, id: string | undefined): ItemQuery<K> =>
  useCatalogItem<Details<K>>(resource, id)

// Названия запчастей
export const usePartNames = (params: ListParamsFor<'part-names'> = {}): ListQuery<'part-names'> =>
  useList('part-names', params)
export const usePartName = (id: string | undefined): ItemQuery<'part-names'> => useItem('part-names', id)

// OEM-номера
export const useOems = (params: ListParamsFor<'oems'> = {}): ListQuery<'oems'> => useList('oems', params)
export const useOem = (id: string | undefined): ItemQuery<'oems'> => useItem('oems', id)

// Запчасти (курсорная постраничная навигация)
export const useVehicleParts = (
  params: ListParamsFor<'vehicle-parts'>,
  options: { enabled?: boolean } = {},
): ListQuery<'vehicle-parts'> =>
  useList('vehicle-parts', params, { staleTime: 30_000, keepPrevious: true, enabled: options.enabled })
export const useVehiclePart = (id: string | undefined): ItemQuery<'vehicle-parts'> => useItem('vehicle-parts', id)

// Связи запчастей с OEM-номерами
export const useVehiclePartOems = (params: ListParamsFor<'vehicle-part-oems'> = {}): ListQuery<'vehicle-part-oems'> =>
  useList('vehicle-part-oems', params)
export const useVehiclePartOem = (id: string | undefined): ItemQuery<'vehicle-part-oems'> =>
  useItem('vehicle-part-oems', id)

// Совместимости запчастей с автомобилями
export const useVehiclePartCompatibilities = (
  params: ListParamsFor<'vehicle-part-compatibilities'> = {},
): ListQuery<'vehicle-part-compatibilities'> => useList('vehicle-part-compatibilities', params)
export const useVehiclePartCompatibility = (id: string | undefined): ItemQuery<'vehicle-part-compatibilities'> =>
  useItem('vehicle-part-compatibilities', id)
