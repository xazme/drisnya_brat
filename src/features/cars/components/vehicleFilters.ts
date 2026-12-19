export const VEHICLE_FILTER_KEYS = [
  'carBrandId',
  'brandModelId',
  'modelGenerationId',
  'generationBodyId',
  'engineId',
  'gearboxId',
  'wheelDrive',
  'q',
  'deleted',
  'size',
] as const

export type VehicleFilterKey = (typeof VEHICLE_FILTER_KEYS)[number]
export type VehicleFilters = Record<VehicleFilterKey, string>

export function readVehicleFilters(params: URLSearchParams): VehicleFilters {
  const filters = {} as VehicleFilters
  for (const key of VEHICLE_FILTER_KEYS) filters[key] = params.get(key) ?? ''
  return filters
}

export function emptyVehicleFilters(): Record<string, string> {
  return Object.fromEntries(VEHICLE_FILTER_KEYS.map((key) => [key, '']))
}
