import type { IconName } from '../../components/ui/Icon'
import type { BodyType } from './enums'

// Иконка силуэта кузова по типу (седан, хэтчбек, универсал, внедорожник и т. д.)
const BODY_TYPE_ICONS: Record<BodyType, IconName> = {
  SALOON: 'body-sedan',
  FASTBACK: 'body-sedan',
  HATCHBACK: 'body-hatchback',
  ESTATE: 'body-wagon',
  BOX_BODY_ESTATE: 'body-wagon',
  COUPE: 'body-coupe',
  CONVERTIBLE: 'body-coupe',
  TARGA: 'body-coupe',
  ROADSTER: 'body-coupe',
  SUV: 'body-suv',
  CLOSED_OFF_ROAD_VEHICLE: 'body-suv',
  OPEN_OFF_ROAD_VEHICLE: 'body-suv',
  MPV: 'body-van',
  VAN: 'body-van',
  BOX: 'body-van',
  BUS: 'body-bus',
  PICKUP: 'body-pickup',
  PLATFORM_CHASSIS: 'body-truck',
  DUMP_TRUCK: 'body-truck',
  TRUCK_TRACTOR: 'body-truck',
  CRANE_TRUCK: 'body-truck',
  MIXER: 'body-truck',
}

export function bodyTypeIcon(type: BodyType): IconName {
  return BODY_TYPE_ICONS[type] ?? 'car'
}
