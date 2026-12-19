import type { QueryClient } from '@tanstack/react-query'
import { updateResourceCache } from '../../../catalog/api/cache'
import { catalogApi } from '../../../catalog/api/client'
import type { ConsistencyCheck } from '../../../catalog/api/consistency'
import type {
  CompatibleVehicleResponse,
  PartOemResponse,
  VehiclePartDetails,
  VehiclePartLookup,
} from './types'

// Правит объект запчасти во всех закэшированных списках и карточках
function updateVehiclePart(
  queryClient: QueryClient,
  partId: string,
  update: (part: VehiclePartLookup) => VehiclePartLookup,
): void {
  updateResourceCache<VehiclePartLookup>(
    queryClient,
    'vehicle-parts',
    (part) => part.id === partId,
    update,
  )
}

export function appendPartOem(queryClient: QueryClient, partId: string, entry: PartOemResponse): void {
  updateVehiclePart(queryClient, partId, (part) => ({
    ...part,
    oems: [...part.oems.filter((link) => link.vehiclePartOemId !== entry.vehiclePartOemId), entry],
  }))
}

export function patchPartOem(
  queryClient: QueryClient,
  partId: string,
  linkId: string,
  patch: Partial<PartOemResponse>,
): void {
  updateVehiclePart(queryClient, partId, (part) => ({
    ...part,
    oems: part.oems.map((link) => (link.vehiclePartOemId === linkId ? { ...link, ...patch } : link)),
  }))
}

export function appendCompatibility(
  queryClient: QueryClient,
  partId: string,
  entry: CompatibleVehicleResponse,
): void {
  updateVehiclePart(queryClient, partId, (part) => ({
    ...part,
    compatibilities: [
      ...part.compatibilities.filter((link) => link.vehiclePartCompatibilityId !== entry.vehiclePartCompatibilityId),
      entry,
    ],
  }))
}

export function patchCompatibility(
  queryClient: QueryClient,
  partId: string,
  linkId: string,
  patch: Partial<CompatibleVehicleResponse>,
): void {
  updateVehiclePart(queryClient, partId, (part) => ({
    ...part,
    compatibilities: part.compatibilities.map((link) =>
      link.vehiclePartCompatibilityId === linkId ? { ...link, ...patch } : link,
    ),
  }))
}

// Проверка через карточку запчасти: в ней лежат обе вложенные коллекции
export function partReflects(partId: string, isConsistent: (part: VehiclePartDetails) => boolean): ConsistencyCheck {
  return async () => {
    const part = await catalogApi.get<VehiclePartDetails>('vehicle-parts', partId)
    return isConsistent(part)
  }
}
