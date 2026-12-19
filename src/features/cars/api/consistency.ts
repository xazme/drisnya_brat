import type { QueryClient } from '@tanstack/react-query'
import { createConsistency } from '../../../catalog/api/consistency'
import type { ConsistencyCheck } from '../../../catalog/api/consistency'
import { DEPENDENTS, lookupPatch, RESOURCES } from './resources'
import type { ChangePatch, ChangeableResource } from './resources'

const consistency = createConsistency({
  dependents: DEPENDENTS as Record<string, readonly string[]>,
  searchFields: Object.fromEntries(
    Object.entries(RESOURCES).map(([key, meta]) => [key, meta.searchField]),
  ),
  filterKeys: [
    'carBrandId',
    'brandModelId',
    'modelGenerationId',
    'generationBodyId',
    'engineId',
    'gearboxId',
    'wheelDrive',
  ],
  lookupPatch: (resource, patch) =>
    lookupPatch(resource as ChangeableResource, patch as ChangePatch<ChangeableResource>),
})

export const { readModelReflects, invalidateResource, patchCached, insertIntoLists } = consistency
export { awaitReadModel } from '../../../catalog/api/consistency'
export type { ConsistencyCheck }

export function readModelReflectsPatch<K extends ChangeableResource>(
  queryClient: QueryClient,
  resource: K,
  id: string,
  patch: ChangePatch<K>,
): ConsistencyCheck {
  return consistency.readModelReflectsPatch(queryClient, resource, id, patch as Record<string, unknown>)
}
