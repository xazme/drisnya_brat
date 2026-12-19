/* eslint-disable react/only-export-components -- реестр каталога, не компонент */
import { Navigate } from '../../core/router/Router'
import type { CatalogDefinition, VehicleDetailSection } from '../../catalog/types'
import { paths } from './paths'
import { CARS_BASE } from './paths'
import BrandsPage from './pages/BrandsPage'
import BrandPage from './pages/BrandPage'
import BodyPage from './pages/BodyPage'
import EnginesPage from './pages/EnginesPage'
import GenerationPage from './pages/GenerationPage'
import GearboxesPage from './pages/GearboxesPage'
import ModelPage from './pages/ModelPage'
import PowerTrainsPage from './pages/PowerTrainsPage'
import VehiclePage from './pages/VehiclePage'
import VehiclesPage from './pages/VehiclesPage'

// Каталог «Автомобили»: иерархия марка → модель → поколение → кузов → спецификация,
// агрегаты (двигатель, КПП, силовой агрегат) и автомобили.
// Другие каталоги (шины, диски) описываются так же и добавляются в CATALOGS
export { CARS_BASE, paths }

// Каталог собирается функцией, чтобы app/routes.tsx мог передать слоты
// из других каталогов (например, «Совместимые запчасти» из features/parts)
export function createCarsCatalog(sections: readonly VehicleDetailSection[] = []): CatalogDefinition {
  return {
    id: 'cars',
    title: 'Автомобили',
    nav: [
      { to: paths.brands(), label: 'Марки и модели', icon: 'branch', match: /^\/cars\/(brands|models|generations|bodies)/ },
      { to: paths.vehicles(), label: 'Автомобили', icon: 'car', match: /^\/cars\/vehicles/ },
      { to: paths.engines(), label: 'Двигатели', icon: 'engine', match: /^\/cars\/engines/ },
      { to: paths.gearboxes(), label: 'Коробки передач', icon: 'gearbox', match: /^\/cars\/gearboxes/ },
      { to: paths.powerTrains(), label: 'Силовые агрегаты', icon: 'zap', match: /^\/cars\/power-trains/ },
    ],
    routes: [
      { path: '/cars', element: <Navigate to={paths.brands()} /> },
      { path: '/cars/brands', element: <BrandsPage /> },
      { path: '/cars/brands/:brandId', element: <BrandPage /> },
      { path: '/cars/models/:modelId', element: <ModelPage /> },
      { path: '/cars/generations/:generationId', element: <GenerationPage /> },
      { path: '/cars/bodies/:bodyId', element: <BodyPage /> },
      { path: '/cars/engines', element: <EnginesPage /> },
      { path: '/cars/gearboxes', element: <GearboxesPage /> },
      { path: '/cars/power-trains', element: <PowerTrainsPage /> },
      { path: '/cars/vehicles', element: <VehiclesPage /> },
      { path: '/cars/vehicles/:vehicleId', element: <VehiclePage sections={sections} /> },
    ],
  }
}
