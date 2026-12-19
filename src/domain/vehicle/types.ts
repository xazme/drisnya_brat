// Типы автомобильной иерархии из openapi.yaml, общие для каталога автомобилей
// и других каталогов, ссылающихся на автомобили (запчасти и т. п.)

import type { DetailsBase, LookupBase } from '../../catalog/api/types'
import type { BodyType, FuelType, GearboxType, MarketSpec, WheelDrive, WheelPosition } from './enums'

export interface CarBrandLookup extends LookupBase {
  name: string
}

export interface CarBrandDetails extends CarBrandLookup, DetailsBase {}

export interface BrandModelLookup extends LookupBase {
  carBrandId: string
  name: string
}

export interface BrandModelDetails extends BrandModelLookup, DetailsBase {}

export interface ModelGenerationLookup extends LookupBase {
  brandModelId: string
  name: string
  startYear?: number | null
  endYear?: number | null
  isRestyling: boolean
}

export interface ModelGenerationDetails extends ModelGenerationLookup, DetailsBase {}

export interface GenerationBodyLookup extends LookupBase {
  modelGenerationId: string
  code: string
  bodyType: BodyType
}

export interface GenerationBodyDetails extends GenerationBodyLookup, DetailsBase {}

export interface VehicleSpecLookup extends LookupBase {
  generationBodyId: string
  wheelPosition: WheelPosition
  marketSpec: MarketSpec
}

export interface VehicleSpecDetails extends VehicleSpecLookup, DetailsBase {}

export interface VehicleLookup extends LookupBase {
  carBrandId: string
  carBrandName: string
  brandModelId: string
  brandModelName: string
  modelGenerationId: string
  modelGenerationName: string
  generationBodyId: string
  generationBodyCode: string
  generationBodyType: BodyType
  vehicleSpecId: string
  vehicleSpecWheelPosition: WheelPosition
  vehicleSpecMarketSpec: MarketSpec
  engineId: string
  engineCode: string
  engineCapacity: number
  engineFuelType: FuelType
  gearboxId: string
  gearboxCode: string
  gearboxType: GearboxType
  powerTrainId: string
  powerTrainWheelDrive: WheelDrive
}

export interface VehicleDetails extends VehicleLookup, DetailsBase {}

// Параметры списков иерархии автомобилей
export interface ListParams {
  includeDeleted?: boolean
  prefix?: string
}

export interface BrandModelListParams extends ListParams {
  carBrandId?: string
}

export interface ModelGenerationListParams extends ListParams {
  brandModelId?: string
}

export interface GenerationBodyListParams extends ListParams {
  modelGenerationId?: string
}

export interface VehicleSpecListParams extends ListParams {
  generationBodyId?: string
}

export interface VehicleListParams extends ListParams {
  carBrandId?: string
  brandModelId?: string
  modelGenerationId?: string
  generationBodyId?: string
  engineId?: string
  gearboxId?: string
  wheelDrive?: WheelDrive
  q?: string
  cursor?: string
  size?: number
}

export function vehicleTitle(vehicle: {
  carBrandName: string
  brandModelName: string
  modelGenerationName?: string
}): string {
  return [vehicle.carBrandName, vehicle.brandModelName, vehicle.modelGenerationName].filter(Boolean).join(' ')
}
