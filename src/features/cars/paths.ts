import { withParams } from '../../lib/paths'
import type { PathParams } from '../../lib/paths'
import { CARS_BASE } from '../../domain/vehicle/paths'

export { CARS_BASE }

export type BrandTab = 'models' | 'engines' | 'gearboxes'

// Маршруты каталога «Автомобили». Другие каталоги (шины, диски) получат свой префикс
export const paths = {
  brands: () => `${CARS_BASE}/brands`,
  brand: (id: string, tab: BrandTab = 'models') =>
    withParams(`${CARS_BASE}/brands/${id}`, { tab: tab !== 'models' ? tab : '' }),
  model: (id: string) => `${CARS_BASE}/models/${id}`,
  generation: (id: string) => `${CARS_BASE}/generations/${id}`,
  body: (id: string) => `${CARS_BASE}/bodies/${id}`,
  engines: (params?: PathParams) => withParams(`${CARS_BASE}/engines`, params),
  gearboxes: (params?: PathParams) => withParams(`${CARS_BASE}/gearboxes`, params),
  powerTrains: (params?: PathParams) => withParams(`${CARS_BASE}/power-trains`, params),
  vehicles: (params?: PathParams) => withParams(`${CARS_BASE}/vehicles`, params),
  vehicle: (id: string) => `${CARS_BASE}/vehicles/${id}`,
}
