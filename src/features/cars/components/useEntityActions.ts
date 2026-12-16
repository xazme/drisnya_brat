import { useDeleteResource, useRecoverResource } from '../api/mutations'
import { RESOURCES } from '../api/resources'
import type { Lookup, ResourceKey } from '../api/types'

export interface EntityActionsApi<K extends ResourceKey> {
  resource: K
  onEdit: ((item: Lookup<K>) => void) | undefined
  remove: (item: Lookup<K>) => void
  recover: (item: Lookup<K>) => void
  isPending: (id: string) => boolean
}

// Удаление и восстановление строк таблицы: мутации создаются один раз на страницу,
// а не на каждую строку
export function useEntityActions<K extends ResourceKey>(
  resource: K,
  { onEdit }: { onEdit?: (item: Lookup<K>) => void } = {},
): EntityActionsApi<K> {
  const deleteMutation = useDeleteResource(resource)
  const recoverMutation = useRecoverResource(resource)
  const title = RESOURCES[resource].title

  function remove(item: Lookup<K>) {
    deleteMutation.mutate({ id: item.id, label: title(item) })
  }

  function recover(item: Lookup<K>) {
    recoverMutation.mutate({ id: item.id, label: title(item) })
  }

  function isPending(id: string): boolean {
    return (
      (deleteMutation.isPending && deleteMutation.variables?.id === id) ||
      (recoverMutation.isPending && recoverMutation.variables?.id === id)
    )
  }

  return { resource, onEdit, remove, recover, isPending }
}
