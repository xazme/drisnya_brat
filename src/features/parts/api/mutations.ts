import { createCatalogMutations } from '../../../catalog/api/mutations'
import type { CatalogCreateOptions } from '../../../catalog/api/mutations'
import type { MutationResult, StateVariables } from '../../../catalog/api/types'
import { applyChanges, lookupPatch, RESOURCES } from './resources'
import type { ChangePatch, ChangeableResource } from './resources'
import {
  insertIntoLists,
  invalidateResource,
  patchCached,
  readModelReflects,
  readModelReflectsPatch,
} from './consistency'
import type { CreateBody, IdResponse, Lookup, ResourceKey } from './types'

export type { StateVariables }

export type CreateResourceOptions<K extends ResourceKey> = CatalogCreateOptions<CreateBody<K>>

export interface ChangeVariables<K extends ChangeableResource> {
  id: string
  label?: string
  patch: ChangePatch<K>
}

export interface ChangeResourceOptions {
  onSuccess?: () => void
  silentError?: boolean
}

const mutations = createCatalogMutations<ResourceKey>({
  resources: RESOURCES,
  skipInsert: ['vehicle-parts'],
  applyChanges: (resource, id, patch) =>
    applyChanges(resource as ChangeableResource, id, patch as ChangePatch<ChangeableResource>),
  lookupPatch: (resource, patch) =>
    lookupPatch(resource as ChangeableResource, patch as ChangePatch<ChangeableResource>),
  consistency: {
    invalidateResource: (queryClient, resource) => invalidateResource(queryClient, resource),
    patchCached: (queryClient, resource, id, patch) => patchCached(queryClient, resource, id, patch),
    insertIntoLists: (queryClient, resource, item) =>
      insertIntoLists(queryClient, resource, item as Lookup<ResourceKey>),
    readModelReflects: (queryClient, resource, id, isConsistent) =>
      readModelReflects(queryClient, resource, id, isConsistent),
    readModelReflectsPatch: (queryClient, resource, id, patch) =>
      readModelReflectsPatch(
        queryClient,
        resource as ChangeableResource,
        id,
        patch as ChangePatch<ChangeableResource>,
      ),
  },
})

export function useCreateResource<K extends ResourceKey>(
  resource: K,
  options: CreateResourceOptions<K> = {},
): MutationResult<IdResponse, CreateBody<K>> {
  return mutations.useCreateResource<K, CreateBody<K>>(resource, options)
}

export function useChangeResource<K extends ChangeableResource>(
  resource: K,
  options: ChangeResourceOptions = {},
): MutationResult<unknown[], ChangeVariables<K>> {
  return mutations.useChangeResource<K, ChangePatch<K>>(resource, options)
}

export function useDeleteResource<K extends ResourceKey>(resource: K): MutationResult<void, StateVariables> {
  return mutations.useDeleteResource(resource)
}

export function useRecoverResource<K extends ResourceKey>(resource: K): MutationResult<void, StateVariables> {
  return mutations.useRecoverResource(resource)
}

