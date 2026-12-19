import { Button } from '../../components/ui/Button'
import type { LookupBase } from '../api/types'
import { entityTarget } from './useEntityActions'
import type { EntityActionsApi } from './useEntityActions'

export interface DeleteButtonProps<L extends LookupBase> {
  item: L
  actions: Pick<EntityActionsApi<L>, 'singular' | 'titleOf' | 'remove' | 'recover' | 'isPending'>
  size?: 'sm'
  className?: string
}

// Кнопка «Удалить / Восстановить» для шапки страницы
export function DeleteButton<L extends LookupBase>({ item, actions, size, className }: DeleteButtonProps<L>) {
  const pending = actions.isPending(item.id)
  const target = entityTarget(actions, item)

  if (item.isDeleted) {
    return (
      <Button
        icon="restore"
        size={size}
        className={className}
        loading={pending}
        onClick={() => actions.recover(item)}
        aria-label={`Восстановить ${target}`}
      >
        Восстановить
      </Button>
    )
  }
  return (
    <Button
      icon="trash"
      variant="ghost"
      size={size}
      className={className ? `btn--danger-text ${className}` : 'btn--danger-text'}
      loading={pending}
      onClick={() => actions.remove(item)}
      aria-label={`Удалить ${target}`}
    >
      Удалить
    </Button>
  )
}
