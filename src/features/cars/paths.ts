type Params = Record<string, string | number | boolean | null | undefined>

function withParams(path: string, params?: Params): string {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === undefined || value === null || value === '' || value === false) continue
    query.set(key, String(value))
  }
  const qs = query.toString()
  return qs ? `${path}?${qs}` : path
}

export type BrandTab = 'models' | 'engines' | 'gearboxes'

export const CARS_BASE = '/cars'

// Маршруты каталога «Автомобили». Другие каталоги (шины, диски) получат свой префикс
export const paths = {
  brands: () => `${CARS_BASE}/brands`,
  brand: (id: string, tab: BrandTab = 'models') =>
    withParams(`${CARS_BASE}/brands/${id}`, { tab: tab !== 'models' ? tab : '' }),
  model: (id: string) => `${CARS_BASE}/models/${id}`,
  generation: (id: string) => `${CARS_BASE}/generations/${id}`,
  body: (id: string) => `${CARS_BASE}/bodies/${id}`,
  engines: (params?: Params) => withParams(`${CARS_BASE}/engines`, params),
  gearboxes: (params?: Params) => withParams(`${CARS_BASE}/gearboxes`, params),
  powerTrains: (params?: Params) => withParams(`${CARS_BASE}/power-trains`, params),
  vehicles: (params?: Params) => withParams(`${CARS_BASE}/vehicles`, params),
  vehicle: (id: string) => `${CARS_BASE}/vehicles/${id}`,
}
