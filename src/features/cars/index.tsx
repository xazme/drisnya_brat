/* eslint-disable react/only-export-components -- реестр каталога, не компонент */
import { Navigate } from '../../app/Router'
import type { CatalogDefinition } from '../../app/catalogs'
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

export const carsCatalog: CatalogDefinition = {
  id: 'cars',
  title: 'Автомобили',
  nav: [
    { to: paths.brands(), label: 'Марки автомобилей', match: /^\/cars\/(brands|models|generations|bodies)/ },
    { to: paths.vehicles(), label: 'Автомобили', match: /^\/cars\/vehicles/ },
    { to: paths.engines(), label: 'Двигатели', match: /^\/cars\/engines/ },
    { to: paths.gearboxes(), label: 'Коробки передач', match: /^\/cars\/gearboxes/ },
    { to: paths.powerTrains(), label: 'Силовые агрегаты', match: /^\/cars\/power-trains/ },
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
    { path: '/cars/vehicles/:vehicleId', element: <VehiclePage /> },
  ],
}
