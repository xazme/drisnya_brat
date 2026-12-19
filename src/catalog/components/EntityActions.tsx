import type { ReactNode } from 'react'
import { IconButton } from '../../components/ui/Button'
import type { LookupBase } from '../api/types'
import { entityTarget } from './useEntityActions'
import type { EntityActionsApi } from './useEntityActions'

export interface EntityActionsProps<L extends LookupBase> {
  item: L
  actions: EntityActionsApi<L>
  extra?: ReactNode
}

// Действия над строкой: изменить (если передан onEdit), удалить или восстановить
export function EntityActions<L extends LookupBase>({ item, actions, extra }: EntityActionsProps<L>) {
  const pending = actions.isPending(item.id)
  const target = entityTarget(actions, item)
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
