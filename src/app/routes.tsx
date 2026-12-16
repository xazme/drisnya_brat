import { Navigate, PrefixRedirect } from './Router'
import type { RouteDefinition } from './catalogs'
import { carsCatalog, CARS_BASE } from '../features/cars'

// Реестр каталогов: боковое меню и маршруты строятся из него.
// Чтобы добавить каталог (шины, диски), опишите его рядом с features/cars
// и добавьте сюда — навигация подхватит новый раздел автоматически
export const CATALOGS = [carsCatalog]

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
