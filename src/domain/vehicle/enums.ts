// Enum-значения автомобильной иерархии и агрегатов — по openapi.yaml.
// Литеральные типы выводятся из списков

import { DASH } from '../../lib/format'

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

export const MARKET_SPECS = [
  ['USDM', 'США (USDM)'],
  ['JDM', 'Япония (JDM)'],
  ['EDM', 'Европа (EDM)'],
  ['UKDM', 'Великобритания (UKDM)'],
  ['KDM', 'Корея (KDM)'],
  ['CDM', 'Китай (CDM)'],
  ['GCC', 'Персидский залив (GCC)'],
  ['ADM', 'Австралия (ADM)'],
  ['GDM', 'Германия (GDM)'],
  ['RUS', 'Россия (RUS)'],
  ['LATAM', 'Латинская Америка (LATAM)'],
  ['IND', 'Индия (IND)'],
  ['ZAF', 'ЮАР (ZAF)'],
] as const

export const ENUMS = {
  bodyType: BODY_TYPES,
  gearboxType: GEARBOX_TYPES,
  fuelType: FUEL_TYPES,
  fuelInjectionSystem: FUEL_INJECTION_SYSTEMS,
  wheelDrive: WHEEL_DRIVES,
  wheelPosition: WHEEL_POSITIONS,
  marketSpec: MARKET_SPECS,
} as const

export type EnumKind = keyof typeof ENUMS
export type EnumValue<K extends EnumKind> = (typeof ENUMS)[K][number][0]

export type BodyType = EnumValue<'bodyType'>
export type GearboxType = EnumValue<'gearboxType'>
export type FuelType = EnumValue<'fuelType'>
export type FuelInjectionSystem = EnumValue<'fuelInjectionSystem'>
export type WheelDrive = EnumValue<'wheelDrive'>
export type WheelPosition = EnumValue<'wheelPosition'>
export type MarketSpec = EnumValue<'marketSpec'>

const LABELS: Record<EnumKind, ReadonlyMap<string, string>> = Object.fromEntries(
  (Object.entries(ENUMS) as [EnumKind, readonly (readonly [string, string])[]][]).map(([kind, entries]) => [
    kind,
    new Map(entries),
  ]),
) as unknown as Record<EnumKind, ReadonlyMap<string, string>>

export function enumLabel(kind: EnumKind, value: string | null | undefined): string {
  if (!value) return DASH
  return LABELS[kind]?.get(value) ?? value
}

export function enumOptions<K extends EnumKind>(kind: K): { value: EnumValue<K>; label: string }[] {
  return (ENUMS[kind] as readonly (readonly [EnumValue<K>, string])[]).map(([value, label]) => ({ value, label }))
}
