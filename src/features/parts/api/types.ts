// Типы API каталога «Запчасти» — по openapi.yaml (Productization Management API).
// Типы автомобильной иерархии переиспользуются из domain/vehicle

import type { BodyType, FuelType, GearboxType, MarketSpec, WheelDrive, WheelPosition } from '../../../domain/vehicle/enums'
import type { CursorPage, DetailsBase, IdResponse, LookupBase } from '../../../catalog/api/types'

export type { CursorPage, DetailsBase, IdResponse, LookupBase }

export interface PartNameLookup extends LookupBase {
  name: string
  articlePrefix: number
}

export interface PartNameDetails extends PartNameLookup, DetailsBase {}

export interface OemLookup extends LookupBase {
  oem: string
  oemNormalized: string
}

export interface OemDetails extends OemLookup, DetailsBase {}

// OEM-номер, привязанный к запчасти (вложенная сущность vehicle-part-oems).
// В ответе нет поля id — идентификатор связи лежит в vehiclePartOemId
export interface PartOemResponse {
  vehiclePartOemId: string
  oemId: string
  oem: string
  oemNormalized: string
  isDeleted: boolean
}

// Совместимый автомобиль (вложенная сущность vehicle-part-compatibilities).
// Идентификатор связи — vehiclePartCompatibilityId
export interface CompatibleVehicleResponse {
  vehiclePartCompatibilityId: string
  vehicleId: string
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
  isDeleted: boolean
}

export interface VehiclePartLookup extends LookupBase {
  partNameId: string
  partName: string
  articlePrefix: number
  oems: PartOemResponse[]
  compatibilities: CompatibleVehicleResponse[]
}

export interface VehiclePartDetails extends VehiclePartLookup, DetailsBase {}

export interface VehiclePartOemLookup extends LookupBase {
  vehiclePartId: string
  oemId: string
}

export interface VehiclePartOemDetails extends VehiclePartOemLookup, DetailsBase {}

export interface VehiclePartCompatibilityLookup extends LookupBase {
  vehiclePartId: string
  vehicleId: string
}

export interface VehiclePartCompatibilityDetails extends VehiclePartCompatibilityLookup, DetailsBase {}

// --- Тела запросов ---

export interface CreatePartNameRequest {
  name: string
  articlePrefix: number
}

export interface CreateOemRequest {
  oem: string
}

export interface CreateVehiclePartRequest {
  partNameId: string
}

export interface CreateVehiclePartOemRequest {
  vehiclePartId: string
  oemId: string
}

export interface CreateVehiclePartCompatibilityRequest {
  vehiclePartId: string
  vehicleId: string
}

export interface BulkCreateVehiclePartOemsRequest {
  vehiclePartId: string
  oemIds: string[]
}

export interface BulkCreateVehiclePartOemsResponse {
  ids: string[]
}

export interface BulkCreateVehiclePartCompatibilitiesRequest {
  vehiclePartId: string
  vehicleIds: string[]
}

export interface BulkCreateVehiclePartCompatibilitiesResponse {
  ids: string[]
}

// --- Параметры списков ---

export interface ListParams {
  includeDeleted?: boolean
  prefix?: string
  cursor?: string
  size?: number
}

export interface VehiclePartListParams {
  partNameId?: string
  vehicleId?: string
  carBrandId?: string
  brandModelId?: string
  modelGenerationId?: string
  generationBodyId?: string
  q?: string
  includeDeleted?: boolean
  cursor?: string
  size?: number
}

export interface VehiclePartOemListParams {
  vehiclePartId?: string
  oemId?: string
  includeDeleted?: boolean
  cursor?: string
  size?: number
}

export interface VehiclePartCompatibilityListParams {
  vehiclePartId?: string
  vehicleId?: string
  includeDeleted?: boolean
  cursor?: string
  size?: number
}

// --- Форма каждого ресурса: lookup-элемент, карточка, тело создания, параметры и результат списка ---

export interface ResourceShapes {
  'part-names': {
    lookup: PartNameLookup
    details: PartNameDetails
    create: CreatePartNameRequest
    params: ListParams
    list: CursorPage<PartNameLookup>
  }
  oems: {
    lookup: OemLookup
    details: OemDetails
    create: CreateOemRequest
    params: ListParams
    list: CursorPage<OemLookup>
  }
  'vehicle-parts': {
    lookup: VehiclePartLookup
    details: VehiclePartDetails
    create: CreateVehiclePartRequest
    params: VehiclePartListParams
    list: CursorPage<VehiclePartLookup>
  }
  'vehicle-part-oems': {
    lookup: VehiclePartOemLookup
    details: VehiclePartOemDetails
    create: CreateVehiclePartOemRequest
    params: VehiclePartOemListParams
    list: CursorPage<VehiclePartOemLookup>
  }
  'vehicle-part-compatibilities': {
    lookup: VehiclePartCompatibilityLookup
    details: VehiclePartCompatibilityDetails
    create: CreateVehiclePartCompatibilityRequest
    params: VehiclePartCompatibilityListParams
    list: CursorPage<VehiclePartCompatibilityLookup>
  }
}

export type ResourceKey = keyof ResourceShapes
export type Lookup<K extends ResourceKey> = ResourceShapes[K]['lookup']
export type Details<K extends ResourceKey> = ResourceShapes[K]['details']
export type CreateBody<K extends ResourceKey> = ResourceShapes[K]['create']
export type ListResult<K extends ResourceKey> = ResourceShapes[K]['list']
export type ListParamsFor<K extends ResourceKey> = ResourceShapes[K]['params']
