import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { friendlyMessage } from '../../../core/api/client'
import type { ApiError } from '../../../core/api/client'
import { useToast } from '../../../core/toast/toastContext'
import { useSyncAfterMutation } from '../../../catalog/api/sync'
import { catalogApi } from '../../../catalog/api/client'
import type { ConsistencyCheck } from '../../../catalog/api/consistency'
import type { MutationResult, StateVariables } from '../../../catalog/api/types'
import { invalidateResource } from './consistency'
import { partReflects, patchCompatibility, patchPartOem } from './partCache'
import type { CompatibleVehicleResponse, PartOemResponse, VehiclePartDetails } from './types'

export type { StateVariables }

// --- Удаление и восстановление вложенных связей ---

interface PartLinkConfig<E extends { isDeleted: boolean }> {
  resource: 'vehicle-part-oems' | 'vehicle-part-compatibilities'
  entryId: (entry: E) => string
  entries: (part: VehiclePartDetails) => E[]
  patchCache: (queryClient: QueryClient, partId: string, linkId: string, isDeleted: boolean) => void
  deletedMessage: (label?: string) => string
  recoveredMessage: (label?: string) => string
  deleteError: string
}

function linkReflects<E extends { isDeleted: boolean }>(
  partId: string,
  config: PartLinkConfig<E>,
  linkId: string,
  expectedDeleted: boolean,
): ConsistencyCheck {
  return partReflects(partId, (part) => {
    const link = config.entries(part).find((entry) => config.entryId(entry) === linkId)
    return !link || link.isDeleted === expectedDeleted
  })
}

function useDeletePartLink<E extends { isDeleted: boolean }>(partId: string, config: PartLinkConfig<E>) {
  const queryClient = useQueryClient()
  const toast = useToast()
  const sync = useSyncAfterMutation(invalidateResource)

  const recover = async (id: string, label?: string) => {
    try {
      await catalogApi.recover(config.resource, id)
      config.patchCache(queryClient, partId, id, false)
      sync([config.resource], linkReflects(partId, config, id, false))
      toast.success(config.recoveredMessage(label))
    } catch (error) {
      toast.error('Не удалось восстановить', friendlyMessage(error as Error))
    }
  }

  return useMutation<void, ApiError, StateVariables>({
    mutationFn: ({ id }: StateVariables) => catalogApi.remove(config.resource, id),
    onMutate: async ({ id }: StateVariables) => {
      await queryClient.cancelQueries({ queryKey: ['vehicle-parts'] })
      config.patchCache(queryClient, partId, id, true)
    },
    onSuccess: (_, { id, label }: StateVariables) => {
      sync([config.resource], linkReflects(partId, config, id, true))
      toast.success(config.deletedMessage(label), {
        action: { label: 'Восстановить', onClick: () => void recover(id, label) },
      })
    },
    onError: (error, { id }: StateVariables) => {
      config.patchCache(queryClient, partId, id, false)
      queryClient.invalidateQueries({ queryKey: ['vehicle-parts'] })
      toast.error(config.deleteError, friendlyMessage(error))
    },
  })
}

function useRecoverPartLink<E extends { isDeleted: boolean }>(partId: string, config: PartLinkConfig<E>) {
  const queryClient = useQueryClient()
  const toast = useToast()
  const sync = useSyncAfterMutation(invalidateResource)

  return useMutation<void, ApiError, StateVariables>({
    mutationFn: ({ id }: StateVariables) => catalogApi.recover(config.resource, id),
    onMutate: async ({ id }: StateVariables) => {
      await queryClient.cancelQueries({ queryKey: ['vehicle-parts'] })
      config.patchCache(queryClient, partId, id, false)
    },
    onSuccess: (_, { id, label }: StateVariables) => {
      sync([config.resource], linkReflects(partId, config, id, false))
      toast.success(config.recoveredMessage(label))
    },
    onError: (error, { id }: StateVariables) => {
      config.patchCache(queryClient, partId, id, true)
      queryClient.invalidateQueries({ queryKey: ['vehicle-parts'] })
      toast.error('Не удалось восстановить', friendlyMessage(error))
    },
  })
}

const PART_OEM_LINKS: PartLinkConfig<PartOemResponse> = {
  resource: 'vehicle-part-oems',
  entryId: (entry) => entry.vehiclePartOemId,
  entries: (part) => part.oems,
  patchCache: (queryClient, partId, linkId, isDeleted) =>
    patchPartOem(queryClient, partId, linkId, { isDeleted }),
  deletedMessage: (label) => `OEM-номер${label ? ` «${label}»` : ''} отвязан от запчасти.`,
  recoveredMessage: (label) => `OEM-номер${label ? ` «${label}»` : ''} восстановлен.`,
  deleteError: 'Не удалось отвязать OEM-номер',
}

const COMPATIBILITY_LINKS: PartLinkConfig<CompatibleVehicleResponse> = {
  resource: 'vehicle-part-compatibilities',
  entryId: (entry) => entry.vehiclePartCompatibilityId,
  entries: (part) => part.compatibilities,
  patchCache: (queryClient, partId, linkId, isDeleted) =>
    patchCompatibility(queryClient, partId, linkId, { isDeleted }),
  deletedMessage: (label) => `Совместимость${label ? ` с автомобилем «${label}»` : ''} удалена.`,
  recoveredMessage: (label) => `Совместимость${label ? ` с автомобилем «${label}»` : ''} восстановлена.`,
  deleteError: 'Не удалось удалить совместимость',
}

export function useDeletePartOem(partId: string): MutationResult<void, StateVariables> {
  return useDeletePartLink(partId, PART_OEM_LINKS)
}

export function useRecoverPartOem(partId: string): MutationResult<void, StateVariables> {
  return useRecoverPartLink(partId, PART_OEM_LINKS)
}

export function useDeletePartCompatibility(partId: string): MutationResult<void, StateVariables> {
  return useDeletePartLink(partId, COMPATIBILITY_LINKS)
}

export function useRecoverPartCompatibility(partId: string): MutationResult<void, StateVariables> {
  return useRecoverPartLink(partId, COMPATIBILITY_LINKS)
}
