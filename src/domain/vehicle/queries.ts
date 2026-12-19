import type { UseQueryResult } from '@tanstack/react-query'
import type { ApiError } from '../../core/api/client'
import type { CursorPage } from '../../catalog/api/types'
import { useCatalogInfiniteList, useCatalogList } from '../../catalog/api/queries'
import type {
  BrandModelListParams,
  BrandModelLookup,
  CarBrandLookup,
  GenerationBodyListParams,
  GenerationBodyLookup,
  ListParams,
  ModelGenerationListParams,
  ModelGenerationLookup,
  VehicleListParams,
  VehicleLookup,
} from './types'

// Read-only list-хуки иерархии автомобилей, нужные другим каталогам

export const useBrands = (params: ListParams = {}): UseQueryResult<CarBrandLookup[], ApiError> =>
  useCatalogList<CarBrandLookup[], ListParams>('car-brands', params)

export const useBrandModels = (params: BrandModelListParams = {}): UseQueryResult<BrandModelLookup[], ApiError> =>
  useCatalogList<BrandModelLookup[], BrandModelListParams>('brand-models', params, {
    enabled: Boolean(params.carBrandId),
  })

export const useModelGenerations = (
  params: ModelGenerationListParams = {},
): UseQueryResult<ModelGenerationLookup[], ApiError> =>
  useCatalogList<ModelGenerationLookup[], ModelGenerationListParams>('model-generations', params, {
    enabled: Boolean(params.brandModelId),
  })

export const useGenerationBodies = (
  params: GenerationBodyListParams = {},
): UseQueryResult<GenerationBodyLookup[], ApiError> =>
  useCatalogList<GenerationBodyLookup[], GenerationBodyListParams>('generation-bodies', params)

export const useVehicles = (params: VehicleListParams): UseQueryResult<CursorPage<VehicleLookup>, ApiError> =>
  useCatalogList<CursorPage<VehicleLookup>, VehicleListParams>('vehicles', params, {
    staleTime: 30_000,
    keepPrevious: true,
  })

export const useVehiclesInfinite = (params: Omit<VehicleListParams, 'cursor'> = {}) =>
  useCatalogInfiniteList<VehicleLookup, Omit<VehicleListParams, 'cursor'>>('vehicles', params, {
    staleTime: 30_000,
  })
