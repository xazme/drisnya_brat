import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { useToast } from '../../core/toast/toastContext'
import type { ToastAction } from '../../core/toast/toastContext'
import { friendlyMessage } from '../../core/api/client'
import type { ApiError } from '../../core/api/client'
import { catalogApi } from './client'
import type { ConsistencyCheck } from './consistency'
import type { MutationResult, StateVariables } from './types'
import { useSyncAfterMutation } from './sync'
import { pastTense } from './resources'
import type { Gender } from './resources'
import type { IdResponse, LookupBase } from './types'

interface RuntimeResourceMeta {
  one: string
  g: Gender
  title: (item: never) => string | undefined
}

export interface CatalogMutationsRuntime<R extends string> {
  resources: Record<R, RuntimeResourceMeta>
  applyChanges: (resource: R, id: string, patch: Record<string, unknown>) => Promise<void[]>
  lookupPatch: (resource: R, patch: Record<string, unknown>) => Record<string, unknown>
  consistency: {
    invalidateResource: (queryClient: QueryClient, resource: R) => void
    patchCached: (queryClient: QueryClient, resource: R, id: string, patch: Readonly<Record<string, unknown>>) => void
    insertIntoLists: (queryClient: QueryClient, resource: R, item: LookupBase) => void
    readModelReflects: (
      queryClient: QueryClient,
      resource: R,
      id: string,
      isConsistent: (item: LookupBase | null) => boolean,
    ) => ConsistencyCheck
    readModelReflectsPatch: (
      queryClient: QueryClient,
      resource: R,
      id: string,
      patch: Record<string, unknown>,
    ) => ConsistencyCheck
  }
  // Ресурсы, lookup-ответы которых денормализованы и не собираются из тела создания
  skipInsert?: readonly R[]
}

export interface CatalogCreateOptions<Body extends object> {
  onSuccess?: (created: IdResponse, body: Body) => void
  silentError?: boolean
  successAction?: (created: IdResponse) => ToastAction | undefined
}

export interface CatalogChangeOptions {
  onSuccess?: () => void
  silentError?: boolean
}

export interface CatalogChangeVariables<Patch> {
  id: string
  label?: string
  patch: Patch
}

function useCatalogCreate<R extends string, Body extends object>(
  config: CatalogMutationsRuntime<R>,
  resource: R,
  options: CatalogCreateOptions<Body> = {},
): MutationResult<IdResponse, Body> {
  const { onSuccess, silentError = false, successAction } = options
  const queryClient = useQueryClient()
  const toast = useToast()
  const sync = useSyncAfterMutation(config.consistency.invalidateResource)
  const meta = config.resources[resource]

  return useMutation<IdResponse, ApiError, Body>({
    mutationFn: (body: Body) => catalogApi.create(resource, body),
    onSuccess: (created, body) => {
      if (!config.skipInsert?.includes(resource)) {
        config.consistency.insertIntoLists(queryClient, resource, {
          ...body,
          id: created.id,
          isDeleted: false,
        } as LookupBase)
      }
      sync([resource], config.consistency.readModelReflects(queryClient, resource, created.id, (item) => item !== null))
      const title = meta.title(body as never)
      toast.success(
        `${meta.one}${title ? ` «${title}»` : ''} ${pastTense(meta.g, { m: 'создан', f: 'создана', n: 'создано' })}.`,
        { action: successAction?.(created) },
      )
      onSuccess?.(created, body)
    },
    onError: (error) => {
      if (silentError) return
      toast.error(`Не удалось создать: ${meta.one.toLowerCase()}`, friendlyMessage(error))
    },
  })
}

function useCatalogChange<R extends string, Patch extends object>(
  config: CatalogMutationsRuntime<R>,
  resource: R,
  options: CatalogChangeOptions = {},
): MutationResult<unknown[], CatalogChangeVariables<Patch>> {
  const { onSuccess, silentError = false } = options
  const queryClient = useQueryClient()
  const toast = useToast()
  const sync = useSyncAfterMutation(config.consistency.invalidateResource)
  const meta = config.resources[resource]

  return useMutation<unknown[], ApiError, CatalogChangeVariables<Patch>>({
    mutationFn: ({ id, patch }: CatalogChangeVariables<Patch>) =>
      config.applyChanges(resource, id, patch as Record<string, unknown>),
    onMutate: async ({ id, patch }: CatalogChangeVariables<Patch>) => {
      await queryClient.cancelQueries({ queryKey: [resource] })
      config.consistency.patchCached(
        queryClient,
        resource,
        id,
        config.lookupPatch(resource, patch as Record<string, unknown>),
      )
    },
    onSuccess: (_, { id, label, patch }: CatalogChangeVariables<Patch>) => {
      sync(
        [resource],
        config.consistency.readModelReflectsPatch(queryClient, resource, id, patch as Record<string, unknown>),
      )
      toast.success(`${meta.one}${label ? ` «${label}»` : ''}: изменения сохранены.`)
      onSuccess?.()
    },
    onError: (error) => {
      // Откат optimistic-обновления: перечитываем из read-модели
      queryClient.invalidateQueries({ queryKey: [resource] })
      if (!silentError) toast.error('Не удалось сохранить изменения', friendlyMessage(error))
    },
  })
}

function useCatalogDelete<R extends string>(
  config: CatalogMutationsRuntime<R>,
  resource: R,
): MutationResult<void, StateVariables> {
  const queryClient = useQueryClient()
  const toast = useToast()
  const sync = useSyncAfterMutation(config.consistency.invalidateResource)
  const meta = config.resources[resource]

  const recover = async (id: string) => {
    try {
      await catalogApi.recover(resource, id)
      config.consistency.patchCached(queryClient, resource, id, { isDeleted: false })
      sync(
        [resource],
        config.consistency.readModelReflects(queryClient, resource, id, (item) => item === null || !item.isDeleted),
      )
    } catch (error) {
      toast.error('Не удалось восстановить', friendlyMessage(error as Error))
    }
  }

  return useMutation<void, ApiError, StateVariables>({
    mutationFn: ({ id }: StateVariables) => catalogApi.remove(resource, id),
    onMutate: async ({ id }: StateVariables) => {
      await queryClient.cancelQueries({ queryKey: [resource] })
      config.consistency.patchCached(queryClient, resource, id, { isDeleted: true })
    },
    onSuccess: (_, { id, label }: StateVariables) => {
      // Удалённый объект может исчезнуть из отфильтрованного списка — это тоже «согласовано»
      sync(
        [resource],
        config.consistency.readModelReflects(queryClient, resource, id, (item) => item === null || item.isDeleted),
      )
      toast.success(
        `${meta.one}${label ? ` «${label}»` : ''} ${pastTense(meta.g, { m: 'удалён', f: 'удалена', n: 'удалено' })}.`,
        { action: { label: 'Восстановить', onClick: () => void recover(id) } },
      )
    },
    onError: (error, { id }: StateVariables) => {
      config.consistency.patchCached(queryClient, resource, id, { isDeleted: false })
      queryClient.invalidateQueries({ queryKey: [resource] })
      toast.error(error.status === 400 ? 'Удаление запрещено' : 'Не удалось удалить', friendlyMessage(error))
    },
  })
}

function useCatalogRecover<R extends string>(
  config: CatalogMutationsRuntime<R>,
  resource: R,
): MutationResult<void, StateVariables> {
  const queryClient = useQueryClient()
  const toast = useToast()
  const sync = useSyncAfterMutation(config.consistency.invalidateResource)
  const meta = config.resources[resource]

  return useMutation<void, ApiError, StateVariables>({
    mutationFn: ({ id }: StateVariables) => catalogApi.recover(resource, id),
    onMutate: async ({ id }: StateVariables) => {
      await queryClient.cancelQueries({ queryKey: [resource] })
      config.consistency.patchCached(queryClient, resource, id, { isDeleted: false })
    },
    onSuccess: (_, { id, label }: StateVariables) => {
      sync(
        [resource],
        config.consistency.readModelReflects(queryClient, resource, id, (item) => item === null || !item.isDeleted),
      )
      toast.success(
        `${meta.one}${label ? ` «${label}»` : ''} ${pastTense(meta.g, {
          m: 'восстановлен',
          f: 'восстановлена',
          n: 'восстановлено',
        })}.`,
      )
    },
    onError: (error, { id }: StateVariables) => {
      config.consistency.patchCached(queryClient, resource, id, { isDeleted: true })
      queryClient.invalidateQueries({ queryKey: [resource] })
      toast.error('Не удалось восстановить', friendlyMessage(error))
    },
  })
}

export function createCatalogMutations<R extends string>(config: CatalogMutationsRuntime<R>) {
  return {
    useCreateResource: <K extends R, Body extends object>(
      resource: K,
      options: CatalogCreateOptions<Body> = {},
    ) => useCatalogCreate(config, resource, options),
    useChangeResource: <K extends R, Patch extends object>(
      resource: K,
      options: CatalogChangeOptions = {},
    ) => useCatalogChange<R, Patch>(config, resource, options),
    useDeleteResource: <K extends R>(resource: K) => useCatalogDelete(config, resource),
    useRecoverResource: <K extends R>(resource: K) => useCatalogRecover(config, resource),
  }
}
