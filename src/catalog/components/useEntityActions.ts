import type { StateVariables } from '../api/types'
import type { LookupBase } from '../api/types'

export interface EntityActionsApi<L extends LookupBase = LookupBase> {
  singular: string
  titleOf: (item: L) => string | undefined
  onEdit: ((item: L) => void) | undefined
  remove: (item: L) => void
  recover: (item: L) => void
  isPending: (id: string) => boolean
}

interface MutationHandle {
  isPending: boolean
  variables: StateVariables | undefined
  mutate: (variables: StateVariables) => void
}

export function entityTarget<L extends LookupBase>(actions: Pick<EntityActionsApi<L>, 'singular' | 'titleOf'>, item: L): string {
  const name = actions.titleOf(item)
  return name ? `«${name}»` : actions.singular.toLowerCase()
}

// Собирает API действий строки из мутаций удаления/восстановления каталога
export function buildEntityActions<L extends LookupBase>({
  singular,
  titleOf,
  deleteMutation,
  recoverMutation,
  onEdit,
}: {
  singular: string
  titleOf: (item: L) => string | undefined
  deleteMutation: MutationHandle
  recoverMutation: MutationHandle
  onEdit?: (item: L) => void
}): EntityActionsApi<L> {
  return {
    singular,
    titleOf,
    onEdit,
    remove(item) {
      deleteMutation.mutate({ id: item.id, label: titleOf(item) })
    },
    recover(item) {
      recoverMutation.mutate({ id: item.id, label: titleOf(item) })
    },
    isPending(id) {
      return (
        (deleteMutation.isPending && deleteMutation.variables?.id === id) ||
        (recoverMutation.isPending && recoverMutation.variables?.id === id)
      )
    },
  }
}
