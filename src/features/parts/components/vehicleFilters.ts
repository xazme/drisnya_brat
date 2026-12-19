import type { VehicleListParams } from '../../../domain/vehicle/types'

export interface VehicleSelectFilters {
  carBrandId?: string
  brandModelId?: string
  modelGenerationId?: string
  generationBodyId?: string
  q?: string
}

// Параметры списка автомобилей для селекта: форма и сам селект используют одни и те же,
// чтобы TanStack Query переиспользовал один запрос
export function vehicleFilterParams(
  filters: VehicleSelectFilters,
  size = 50,
): Omit<VehicleListParams, 'cursor'> {
  return {
    carBrandId: filters.carBrandId || undefined,
    brandModelId: filters.brandModelId || undefined,
    modelGenerationId: filters.modelGenerationId || undefined,
    generationBodyId: filters.generationBodyId || undefined,
    q: filters.q || undefined,
    includeDeleted: false,
    size,
  }
}
