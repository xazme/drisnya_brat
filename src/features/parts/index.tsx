/* eslint-disable react/only-export-components -- реестр каталога, не компонент */
import { Navigate } from '../../core/router/Router'
import type { CatalogDefinition, VehicleDetailSection } from '../../catalog/types'
import { paths } from './paths'
import { PARTS_BASE } from './paths'
import { VehicleCompatiblePartsSection } from './components/VehicleCompatiblePartsSection'
import OemsPage from './pages/OemsPage'
import PartNamesPage from './pages/PartNamesPage'
import VehiclePartPage from './pages/VehiclePartPage'
import VehiclePartsPage from './pages/VehiclePartsPage'

// Каталог «Запчасти»: запчасти с OEM-номерами и совместимыми автомобилями,
// справочник названий запчастей и справочник OEM-номеров
export { PARTS_BASE, paths }

export const partsVehicleSection: VehicleDetailSection = {
  id: 'parts',
  render: (vehicleId) => <VehicleCompatiblePartsSection vehicleId={vehicleId} />,
}

export const partsCatalog: CatalogDefinition = {
  id: 'parts',
  title: 'Запчасти',
  nav: [
    { to: paths.vehicleParts(), label: 'Запчасти', icon: 'wrench', match: /^\/parts\/vehicle-parts/ },
    { to: paths.partNames(), label: 'Названия запчастей', icon: 'layers', match: /^\/parts\/part-names/ },
    { to: paths.oems(), label: 'OEM-номера', icon: 'hash', match: /^\/parts\/oems/ },
  ],
  routes: [
    { path: '/parts', element: <Navigate to={paths.vehicleParts()} /> },
    { path: '/parts/vehicle-parts', element: <VehiclePartsPage /> },
    { path: '/parts/vehicle-parts/:partId', element: <VehiclePartPage /> },
    { path: '/parts/part-names', element: <PartNamesPage /> },
    { path: '/parts/oems', element: <OemsPage /> },
  ],
}
