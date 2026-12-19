import { withParams } from '../../lib/paths'
import type { PathParams } from '../../lib/paths'

export const CARS_BASE = '/cars'

// Публичные адреса автомобильной иерархии, на которые ссылаются другие каталоги
export const vehiclePaths = {
  vehicles: (params?: PathParams) => withParams(`${CARS_BASE}/vehicles`, params),
  vehicle: (id: string) => `${CARS_BASE}/vehicles/${id}`,
}
