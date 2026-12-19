export const VEHICLE_PART_FILTER_KEYS = [
  'partNameId',
  'vehicleId',
  'carBrandId',
  'brandModelId',
  'modelGenerationId',
  'generationBodyId',
  'q',
  'deleted',
  'size',
] as const

export type VehiclePartFilterKey = (typeof VEHICLE_PART_FILTER_KEYS)[number]
export type VehiclePartFilters = Record<VehiclePartFilterKey, string>

export function readVehiclePartFilters(params: URLSearchParams): VehiclePartFilters {
  const filters = {} as VehiclePartFilters
  for (const key of VEHICLE_PART_FILTER_KEYS) filters[key] = params.get(key) ?? ''
  return filters
}

export function emptyVehiclePartFilters(): Record<string, string> {
  return Object.fromEntries(VEHICLE_PART_FILTER_KEYS.map((key) => [key, '']))
}
