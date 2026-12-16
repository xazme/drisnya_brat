// Типы API — по openapi.yaml (Productization Management API).
// Enum-значения объявлены здесь же; литеральные типы выводятся из списков

export const BODY_TYPES = [
  ['SALOON', 'Седан'],
  ['HATCHBACK', 'Хэтчбек'],
  ['ESTATE', 'Универсал'],
  ['COUPE', 'Купе'],
  ['CONVERTIBLE', 'Кабриолет'],
  ['SUV', 'Внедорожник'],
  ['CLOSED_OFF_ROAD_VEHICLE', 'Внедорожник закрытый'],
  ['OPEN_OFF_ROAD_VEHICLE', 'Внедорожник открытый'],
  ['MPV', 'Минивэн'],
  ['TARGA', 'Тарга'],
  ['ROADSTER', 'Родстер'],
  ['FASTBACK', 'Фастбэк'],
  ['VAN', 'Фургон'],
  ['BOX', 'Кузов-бокс'],
  ['BOX_BODY_ESTATE', 'Универсал с кузовом-бокс'],
  ['BUS', 'Автобус'],
  ['PLATFORM_CHASSIS', 'Шасси (платформа)'],
  ['PICKUP', 'Пикап'],
  ['DUMP_TRUCK', 'Самосвал'],
  ['TRUCK_TRACTOR', 'Седельный тягач'],
  ['MIXER', 'Бетоносмеситель'],
  ['CRANE_TRUCK', 'Автокран'],
] as const

export const GEARBOX_TYPES = [
  ['MANUAL_TRANSMISSION', 'Механическая'],
  ['AUTOMATIC_TRANSMISSION', 'Автоматическая'],
  ['DUAL_CLUTCH_TRANSMISSION', 'Робот (два сцепления)'],
  ['AUTOMATED_MANUAL_TRANSMISSION', 'Роботизированная'],
  ['CVT', 'Вариатор'],
  ['SEMI_AUTOMATIC', 'Полуавтоматическая'],
  ['PLANETARY_GEAR', 'Планетарная'],
  ['REDUCTION_GEAR', 'Понижающая'],
  ['DIRECT_DRIVE', 'Прямая передача'],
] as const

export const FUEL_TYPES = [
  ['PETROL', 'Бензин'],
  ['DIESEL', 'Дизель'],
  ['HYBRID', 'Гибрид'],
  ['ELECTRIC', 'Электро'],
  ['LPG', 'Газ (LPG)'],
] as const

export const FUEL_INJECTION_SYSTEMS = [
  ['DIRECT_INJECTION', 'Непосредственный впрыск'],
  ['INTAKE_MANIFOLD_INJECTION_CARBURETTOR', 'Впрыск во впускной коллектор / карбюратор'],
  ['MULTI_POINT_INJECTION', 'Распределённый впрыск (MPI)'],
  ['SINGLE_POINT_INJECTION', 'Моновпрыск (SPI)'],
  ['CARBURETTOR', 'Карбюратор'],
  ['DUAL_INJECTION', 'Комбинированный впрыск'],
  ['COMMON_RAIL', 'Common Rail'],
  ['UNIT_INJECTOR', 'Насос-форсунка'],
  ['UNIT_PUMP', 'Насос-форсунка с ТНВД (Unit Pump)'],
  ['PRECHAMBER', 'Предкамерная'],
  ['SWIRL_CHAMBER', 'Вихрекамерная'],
  ['DISTRIBUTOR_INJECTION_PUMP', 'ТНВД распределительного типа'],
  ['IN_LINE_INJECTION_PUMP', 'Рядный ТНВД'],
] as const

export const WHEEL_DRIVES = [
  ['FWD', 'Передний (FWD)'],
  ['RWD', 'Задний (RWD)'],
  ['AWD', 'Полный (AWD)'],
] as const

export const WHEEL_POSITIONS = [
  ['LEFT', 'Левый руль'],
  ['RIGHT', 'Правый руль'],
] as const

export const ENUMS = {
  bodyType: BODY_TYPES,
  gearboxType: GEARBOX_TYPES,
  fuelType: FUEL_TYPES,
  fuelInjectionSystem: FUEL_INJECTION_SYSTEMS,
  wheelDrive: WHEEL_DRIVES,
  wheelPosition: WHEEL_POSITIONS,
} as const

export type EnumKind = keyof typeof ENUMS
export type EnumValue<K extends EnumKind> = (typeof ENUMS)[K][number][0]

export type BodyType = EnumValue<'bodyType'>
export type GearboxType = EnumValue<'gearboxType'>
export type FuelType = EnumValue<'fuelType'>
export type FuelInjectionSystem = EnumValue<'fuelInjectionSystem'>
export type WheelDrive = EnumValue<'wheelDrive'>
export type WheelPosition = EnumValue<'wheelPosition'>

const LABELS: Record<EnumKind, ReadonlyMap<string, string>> = Object.fromEntries(
  (Object.entries(ENUMS) as [EnumKind, readonly (readonly [string, string])[]][]).map(([kind, entries]) => [
    kind,
    new Map(entries),
  ]),
) as unknown as Record<EnumKind, ReadonlyMap<string, string>>

export function enumLabel(kind: EnumKind, value: string | null | undefined): string {
  if (!value) return '—'
  return LABELS[kind]?.get(value) ?? value
}

export function enumOptions<K extends EnumKind>(kind: K): { value: EnumValue<K>; label: string }[] {
  return (ENUMS[kind] as readonly (readonly [EnumValue<K>, string])[]).map(([value, label]) => ({ value, label }))
}

// --- Схемы ответов ---

export interface LookupBase {
  id: string
  isDeleted: boolean
}

export interface DetailsBase {
  createdDateTimeUtc: string
  updatedDateTimeUtc: string
}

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
}

export interface VehicleSpecDetails extends VehicleSpecLookup, DetailsBase {}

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

export interface CursorPage<T> {
  items: T[]
  nextCursor: string | null
  hasNext: boolean
}

export interface IdResponse {
  id: string
}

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

// --- Параметры списков (обязательные по API поля помечены; хуки следят за ними через enabled) ---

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
