import type { UseQueryResult } from '@tanstack/react-query'
import type { ApiError } from '../../../core/api/client'
import { useCatalogItem, useCatalogList } from '../../../catalog/api/queries'
import type { CatalogListOptions } from '../../../catalog/api/queries'
import type { Details, ListParamsFor, ListResult, ResourceKey } from './types'

export { useBrandModels, useBrands, useGenerationBodies, useModelGenerations, useVehicles } from '../../../domain/vehicle/queries'

export type ListQuery<K extends ResourceKey> = UseQueryResult<ListResult<K>, ApiError>
export type ItemQuery<K extends ResourceKey> = UseQueryResult<Details<K> | undefined, ApiError>

const useList = <K extends ResourceKey>(
  resource: K,
  params: ListParamsFor<K>,
  options: CatalogListOptions = {},
): ListQuery<K> => useCatalogList<ListResult<K>, ListParamsFor<K>>(resource, params, options)

const useItem = <K extends ResourceKey>(resource: K, id: string | undefined): ItemQuery<K> =>
  useCatalogItem<Details<K>>(resource, id)

// Детальные запросы иерархии автомобилей
export const useBrand = (id: string | undefined): ItemQuery<'car-brands'> => useItem('car-brands', id)
export const useBrandModel = (id: string | undefined): ItemQuery<'brand-models'> => useItem('brand-models', id)
export const useModelGeneration = (id: string | undefined): ItemQuery<'model-generations'> =>
  useItem('model-generations', id)
export const useGenerationBody = (id: string | undefined): ItemQuery<'generation-bodies'> =>
  useItem('generation-bodies', id)
export const useVehicleSpec = (id: string | undefined): ItemQuery<'vehicle-specs'> => useItem('vehicle-specs', id)
export const useVehicle = (id: string | undefined): ItemQuery<'vehicles'> => useItem('vehicles', id)

// Спецификации
export const useVehicleSpecs = (params: ListParamsFor<'vehicle-specs'> = {}): ListQuery<'vehicle-specs'> =>
  useList('vehicle-specs', params, { enabled: Boolean(params.generationBodyId) })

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
