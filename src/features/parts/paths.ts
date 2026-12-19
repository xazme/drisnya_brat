import { withParams } from '../../lib/paths'
import type { PathParams } from '../../lib/paths'

export const PARTS_BASE = '/parts'

// Маршруты каталога «Запчасти»
export const paths = {
  vehicleParts: (params?: PathParams) => withParams(`${PARTS_BASE}/vehicle-parts`, params),
  part: (id: string) => `${PARTS_BASE}/vehicle-parts/${id}`,
  partNames: (params?: PathParams) => withParams(`${PARTS_BASE}/part-names`, params),
  oems: (params?: PathParams) => withParams(`${PARTS_BASE}/oems`, params),
}
