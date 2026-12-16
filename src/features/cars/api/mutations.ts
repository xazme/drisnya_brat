import { useCallback } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { useToast } from '../../../app/toastContext'
import type { ToastAction } from '../../../app/toastContext'
import { ApiError, friendlyMessage } from '../../../api/client'
import { applyChanges, api, itemTitle, lookupPatch, pastTense, RESOURCES } from './resources'
import type { ChangePatch, ChangeableResource } from './resources'
import {
  awaitReadModel,
  insertIntoLists,
  invalidateResource,
  patchCached,
  readModelReflects,
  readModelReflectsPatch,
} from './consistency'
import type { ConsistencyCheck } from './consistency'
import type { CreateBody, IdResponse, Lookup, ResourceKey } from './types'

// После мутации ждём, пока read-модель отразит изменение, и только затем
// обновляем кэш. Если за отведённое время не сошлось — обновляем всё равно и предупреждаем
function useSyncAfterMutation() {
  const toast = useToast()
  const queryClient = useQueryClient()
  return useCallback(
    (resource: ResourceKey, check: ConsistencyCheck) => {
      void (async () => {
        const consistent = await awaitReadModel(check)
        invalidateResource(queryClient, resource)
        if (!consistent) {
          toast.info('Данные обновляются с задержкой', {
            description: 'Список может отставать от изменений — обновите страницу через несколько секунд.',
          })
        }
      })()
    },
    [toast, queryClient],
  )
}

export interface CreateResourceOptions<K extends ResourceKey> {
  onSuccess?: (created: IdResponse, body: CreateBody<K>) => void
  silentError?: boolean
  successAction?: (created: IdResponse) => ToastAction | undefined
}

export function useCreateResource<K extends ResourceKey>(
  resource: K,
  options: CreateResourceOptions<K> = {},
): UseMutationResult<IdResponse, ApiError, CreateBody<K>> {
  const { onSuccess, silentError = false, successAction } = options
  const queryClient = useQueryClient()
  const toast = useToast()
  const sync = useSyncAfterMutation()
  const meta = RESOURCES[resource]

  return useMutation({
    mutationFn: (body: CreateBody<K>) => api.create(resource, body),
    onSuccess: (created, body) => {
      // Показываем новый объект сразу, не дожидаясь read-модели.
      // Автомобили в lookup-ответе денормализованы — их вставить не из чего
      if (resource !== 'vehicles') {
        insertIntoLists(queryClient, resource, { ...body, id: created.id, isDeleted: false } as Lookup<K>)
      }
      sync(resource, readModelReflects(queryClient, resource, created.id, (item) => item !== null))
      toast.success(
        `${meta.one}${itemTitle(resource, body as Lookup<K>)} ${pastTense(resource, { m: 'создан', f: 'создана', n: 'создано' })}.`,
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

export interface ChangeVariables<K extends ChangeableResource> {
  id: string
  label?: string
  patch: ChangePatch<K>
}

export interface ChangeResourceOptions {
  onSuccess?: () => void
  silentError?: boolean
}

export function useChangeResource<K extends ChangeableResource>(
  resource: K,
  options: ChangeResourceOptions = {},
): UseMutationResult<unknown[], ApiError, ChangeVariables<K>> {
  const { onSuccess, silentError = false } = options
  const queryClient = useQueryClient()
  const toast = useToast()
  const sync = useSyncAfterMutation()

  return useMutation({
    mutationFn: ({ id, patch }: ChangeVariables<K>) => applyChanges(resource, id, patch),
    onMutate: async ({ id, patch }: ChangeVariables<K>) => {
      await queryClient.cancelQueries({ queryKey: [resource] })
      patchCached(queryClient, resource, id, lookupPatch(resource, patch))
    },
    onSuccess: (_, { id, label, patch }: ChangeVariables<K>) => {
      sync(resource, readModelReflectsPatch(queryClient, resource, id, patch))
      toast.success(`${RESOURCES[resource].one}${label ? ` «${label}»` : ''}: изменения сохранены.`)
      onSuccess?.()
    },
    onError: (error) => {
      // Откат optimistic-обновления: перечитываем из read-модели
      queryClient.invalidateQueries({ queryKey: [resource] })
      if (!silentError) toast.error('Не удалось сохранить изменения', friendlyMessage(error))
    },
  })
}

export interface StateVariables {
  id: string
  label?: string
}

export function useDeleteResource<K extends ResourceKey>(
  resource: K,
): UseMutationResult<void, ApiError, StateVariables> {
  const queryClient = useQueryClient()
  const toast = useToast()
  const sync = useSyncAfterMutation()
  const meta = RESOURCES[resource]

  const recover = async (id: string) => {
    try {
      await api.recover(resource, id)
      sync(resource, readModelReflects(queryClient, resource, id, (item) => item === null || !item.isDeleted))
    } catch (error) {
      toast.error('Не удалось восстановить', friendlyMessage(error as Error))
    }
  }

  return useMutation({
    mutationFn: ({ id }: StateVariables) => api.remove(resource, id),
    onMutate: async ({ id }: StateVariables) => {
      await queryClient.cancelQueries({ queryKey: [resource] })
      patchCached(queryClient, resource, id, { isDeleted: true })
    },
    onSuccess: (_, { id, label }: StateVariables) => {
      // Удалённый объект может исчезнуть из отфильтрованного списка — это тоже «согласовано»
      sync(resource, readModelReflects(queryClient, resource, id, (item) => item === null || item.isDeleted))
      toast.success(
        `${meta.one}${label ? ` «${label}»` : ''} ${pastTense(resource, { m: 'удалён', f: 'удалена', n: 'удалено' })}.`,
        { action: { label: 'Восстановить', onClick: () => void recover(id) } },
      )
    },
    onError: (error, { id }: StateVariables) => {
      patchCached(queryClient, resource, id, { isDeleted: false })
      queryClient.invalidateQueries({ queryKey: [resource] })
      toast.error(error.status === 400 ? 'Удаление запрещено' : 'Не удалось удалить', friendlyMessage(error))
    },
  })
}

export function useRecoverResource<K extends ResourceKey>(
  resource: K,
): UseMutationResult<void, ApiError, StateVariables> {
  const queryClient = useQueryClient()
  const toast = useToast()
  const sync = useSyncAfterMutation()
  const meta = RESOURCES[resource]

  return useMutation({
    mutationFn: ({ id }: StateVariables) => api.recover(resource, id),
    onMutate: async ({ id }: StateVariables) => {
      await queryClient.cancelQueries({ queryKey: [resource] })
      patchCached(queryClient, resource, id, { isDeleted: false })
    },
    onSuccess: (_, { id, label }: StateVariables) => {
      sync(resource, readModelReflects(queryClient, resource, id, (item) => item === null || !item.isDeleted))
      toast.success(
        `${meta.one}${label ? ` «${label}»` : ''} ${pastTense(resource, { m: 'восстановлен', f: 'восстановлена', n: 'восстановлено' })}.`,
      )
    },
    onError: (error, { id }: StateVariables) => {
      patchCached(queryClient, resource, id, { isDeleted: true })
      queryClient.invalidateQueries({ queryKey: [resource] })
      toast.error('Не удалось восстановить', friendlyMessage(error))
    },
  })
}
