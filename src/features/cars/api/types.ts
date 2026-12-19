// Типы API каталога «Автомобили» — по openapi.yaml (Productization Management API).
// Enums и типы иерархии автомобилей лежат в domain/vehicle и реэкспортируются здесь

import type { CursorPage, DetailsBase, LookupBase } from '../../../catalog/api/types'
import type {
  BodyType,
  FuelInjectionSystem,
  FuelType,
  GearboxType,
  MarketSpec,
  WheelDrive,
  WheelPosition,
} from '../../../domain/vehicle/enums'
import type {
  BrandModelDetails,
  BrandModelListParams,
  BrandModelLookup,
  CarBrandDetails,
  CarBrandLookup,
  GenerationBodyDetails,
  GenerationBodyListParams,
  GenerationBodyLookup,
  ListParams,
  ModelGenerationDetails,
  ModelGenerationListParams,
  ModelGenerationLookup,
  VehicleDetails,
  VehicleListParams,
  VehicleLookup,
  VehicleSpecDetails,
  VehicleSpecListParams,
  VehicleSpecLookup,
} from '../../../domain/vehicle/types'

export type { CursorPage, DetailsBase, IdResponse, LookupBase } from '../../../catalog/api/types'
export {
  BODY_TYPES,
  ENUMS,
  FUEL_INJECTION_SYSTEMS,
  FUEL_TYPES,
  GEARBOX_TYPES,
  WHEEL_DRIVES,
  WHEEL_POSITIONS,
  enumLabel,
  enumOptions,
} from '../../../domain/vehicle/enums'
export type {
  BodyType,
  EnumKind,
  EnumValue,
  FuelInjectionSystem,
  FuelType,
  GearboxType,
  MarketSpec,
  WheelDrive,
  WheelPosition,
} from '../../../domain/vehicle/enums'
export type {
  BrandModelDetails,
  BrandModelListParams,
  BrandModelLookup,
  CarBrandDetails,
  CarBrandLookup,
  GenerationBodyDetails,
  GenerationBodyListParams,
  GenerationBodyLookup,
  ListParams,
  ModelGenerationDetails,
  ModelGenerationListParams,
  ModelGenerationLookup,
  VehicleDetails,
  VehicleListParams,
  VehicleLookup,
  VehicleSpecDetails,
  VehicleSpecListParams,
  VehicleSpecLookup,
} from '../../../domain/vehicle/types'

// --- Схемы ответов: агрегаты и силовые агрегаты ---

export interface EngineLookup extends LookupBase {
  carBrandId: string
  code: string
  capacity: number
  fuelType: FuelType
  fuelInjectionSystem: FuelInjectionSystem
}

export interface EngineDetails extends EngineLookup, DetailsBase {}

export interface GearboxLookup extends LookupBase {
  carBrandId: string
  code: string
  type: GearboxType
  stages: number
}

export interface GearboxDetails extends GearboxLookup, DetailsBase {}

export interface PowerTrainLookup extends LookupBase {
  engineId: string
  gearboxId: string
  wheelDrive: WheelDrive
}

export interface PowerTrainDetails extends PowerTrainLookup, DetailsBase {}

// --- Тела запросов ---

export interface CreateCarBrandRequest {
  name: string
}

export interface CreateBrandModelRequest {
  carBrandId: string
  name: string
}

export interface CreateModelGenerationRequest {
  brandModelId: string
  name: string
  startYear?: number
  endYear?: number
  isRestyling?: boolean
}

export interface CreateGenerationBodyRequest {
  modelGenerationId: string
  code: string
  bodyType: BodyType
}

export interface CreateVehicleSpecRequest {
  generationBodyId: string
  wheelPosition: WheelPosition
  marketSpec: MarketSpec
}

export interface CreateEngineRequest {
  carBrandId: string
  code: string
  capacity: number
  fuelType: FuelType
  fuelInjectionSystem: FuelInjectionSystem
}

export interface CreateGearboxRequest {
  carBrandId: string
  code: string
  type: GearboxType
  stages: number
}

export interface CreatePowerTrainRequest {
  engineId: string
  gearboxId: string
  wheelDrive: WheelDrive
}

export interface CreateVehicleRequest {
  vehicleSpecId: string
  powerTrainId: string
}

// --- Параметры списков агрегатов ---

export interface EngineListParams extends ListParams {
  carBrandId?: string
}

export interface GearboxListParams extends ListParams {
  carBrandId?: string
}

export interface PowerTrainListParams extends ListParams {
  engineId?: string
  gearboxId?: string
}

// --- Форма каждого ресурса: lookup-элемент, карточка, тело создания, параметры и результат списка ---

export interface ResourceShapes {
  'car-brands': {
    lookup: CarBrandLookup
    details: CarBrandDetails
    create: CreateCarBrandRequest
    params: ListParams
    list: CarBrandLookup[]
  }
  'brand-models': {
    lookup: BrandModelLookup
    details: BrandModelDetails
    create: CreateBrandModelRequest
    params: BrandModelListParams
    list: BrandModelLookup[]
  }
  'model-generations': {
    lookup: ModelGenerationLookup
    details: ModelGenerationDetails
    create: CreateModelGenerationRequest
    params: ModelGenerationListParams
    list: ModelGenerationLookup[]
  }
  'generation-bodies': {
    lookup: GenerationBodyLookup
    details: GenerationBodyDetails
    create: CreateGenerationBodyRequest
    params: GenerationBodyListParams
    list: GenerationBodyLookup[]
  }
  'vehicle-specs': {
    lookup: VehicleSpecLookup
    details: VehicleSpecDetails
    create: CreateVehicleSpecRequest
    params: VehicleSpecListParams
    list: VehicleSpecLookup[]
  }
  engines: {
    lookup: EngineLookup
    details: EngineDetails
    create: CreateEngineRequest
    params: EngineListParams
    list: EngineLookup[]
  }
  gearboxes: {
    lookup: GearboxLookup
    details: GearboxDetails
    create: CreateGearboxRequest
    params: GearboxListParams
    list: GearboxLookup[]
  }
  'power-trains': {
    lookup: PowerTrainLookup
    details: PowerTrainDetails
    create: CreatePowerTrainRequest
    params: PowerTrainListParams
    list: PowerTrainLookup[]
  }
  vehicles: {
    lookup: VehicleLookup
    details: VehicleDetails
    create: CreateVehicleRequest
    params: VehicleListParams
    list: CursorPage<VehicleLookup>
  }
}

export type ResourceKey = keyof ResourceShapes
export type Lookup<K extends ResourceKey> = ResourceShapes[K]['lookup']
export type Details<K extends ResourceKey> = ResourceShapes[K]['details']
export type CreateBody<K extends ResourceKey> = ResourceShapes[K]['create']
export type ListResult<K extends ResourceKey> = ResourceShapes[K]['list']
export type ListParamsFor<K extends ResourceKey> = ResourceShapes[K]['params']

export type AnyLookup = Lookup<ResourceKey>
