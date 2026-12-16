import type { ReactNode } from 'react'
import { RESOURCES } from '../api/resources'
import type { Lookup, ResourceKey } from '../api/types'
import { IconButton } from '../../../components/ui/Button'
import type { EntityActionsApi } from './useEntityActions'

function targetName<K extends ResourceKey>(resource: K, item: Lookup<K>): string {
  const name = RESOURCES[resource].title(item)
  return name ? `«${name}»` : RESOURCES[resource].one.toLowerCase()
}

export interface EntityActionsProps<K extends ResourceKey> {
  item: Lookup<K>
  actions: EntityActionsApi<K>
  extra?: ReactNode
}

// Действия над строкой: изменить (если передан onEdit), удалить или восстановить
export function EntityActions<K extends ResourceKey>({ item, actions, extra }: EntityActionsProps<K>) {
  const pending = actions.isPending(item.id)
  const target = targetName(actions.resource, item)
  return (
    <span className="inline">
      {extra}
      {actions.onEdit && !item.isDeleted ? (
        <IconButton icon="edit" label={`Изменить ${target}`} disabled={pending} onClick={() => actions.onEdit?.(item)} />
      ) : null}
      {item.isDeleted ? (
        <IconButton
          icon="restore"
          variant="success"
          label={`Восстановить ${target}`}
          loading={pending}
          onClick={() => actions.recover(item)}
        />
      ) : (
        <IconButton
          icon="trash"
          variant="danger"
          label={`Удалить ${target}`}
          loading={pending}
          onClick={() => actions.remove(item)}
        />
      )}
    </span>
  )
}
