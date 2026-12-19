import { Navigate, PrefixRedirect } from '../core/router/Router'
import type { RouteDefinition } from '../catalog/types'
import { createCarsCatalog, CARS_BASE } from '../features/cars'
import { partsCatalog, partsVehicleSection } from '../features/parts'

// Слоты карточки автомобиля из других каталогов
const VEHICLE_DETAIL_SECTIONS = [partsVehicleSection]

// Реестр каталогов: боковое меню и маршруты строятся из него.
// Чтобы добавить каталог (шины, диски), опишите его рядом с features/cars
// и добавьте сюда — навигация подхватит новый раздел автоматически
export const CATALOGS = [createCarsCatalog(VEHICLE_DETAIL_SECTIONS), partsCatalog]

export const HOME_PATH = `${CARS_BASE}/brands`

// Старые адреса без префикса каталога перенаправляем на новые
const LEGACY_PATHS = [
  '/brands',
  '/brands/:brandId',
  '/models/:modelId',
  '/generations/:generationId',
  '/bodies/:bodyId',
  '/engines',
  '/gearboxes',
  '/power-trains',
  '/vehicles',
  '/vehicles/:vehicleId',
]

export const routes: readonly RouteDefinition[] = [
  { path: '/', element: <Navigate to={`${CARS_BASE}/brands`} /> },
  ...LEGACY_PATHS.map((path) => ({ path, element: <PrefixRedirect prefix={CARS_BASE} /> })),
  ...CATALOGS.flatMap((catalog) => catalog.routes),
]
