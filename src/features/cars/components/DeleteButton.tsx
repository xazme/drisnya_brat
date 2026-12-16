import { RESOURCES } from '../api/resources'
import type { Lookup, ResourceKey } from '../api/types'
import { Button } from '../../../components/ui/Button'
import type { EntityActionsApi } from './useEntityActions'

export interface DeleteButtonProps<K extends ResourceKey> {
  item: Lookup<K>
  actions: Pick<EntityActionsApi<K>, 'resource' | 'remove' | 'recover' | 'isPending'>
  size?: 'sm'
  className?: string
}

// Кнопка «Удалить / Восстановить» для шапки страницы
export function DeleteButton<K extends ResourceKey>({ item, actions, size, className }: DeleteButtonProps<K>) {
  const pending = actions.isPending(item.id)
  const name = RESOURCES[actions.resource].title(item)
  const target = name ? `«${name}»` : RESOURCES[actions.resource].one.toLowerCase()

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
