import { buildEntityActions } from '../../../catalog/components/useEntityActions'
import type { EntityActionsApi } from '../../../catalog/components/useEntityActions'
import { useDeleteResource, useRecoverResource } from '../api/mutations'
import { RESOURCES } from '../api/resources'
import type { Lookup, ResourceKey } from '../api/types'

export type { EntityActionsApi }

// Удаление и восстановление строк таблицы: мутации создаются один раз на страницу,
// а не на каждую строку
export function useEntityActions<K extends ResourceKey>(
  resource: K,
  { onEdit }: { onEdit?: (item: Lookup<K>) => void } = {},
): EntityActionsApi<Lookup<K>> {
  const deleteMutation = useDeleteResource(resource)
  const recoverMutation = useRecoverResource(resource)
  const { one, title } = RESOURCES[resource]

  return buildEntityActions<Lookup<K>>({
    singular: one,
    titleOf: title,
    deleteMutation,
    recoverMutation,
    onEdit,
  })
}
