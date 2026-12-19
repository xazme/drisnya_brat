import { IconButton } from '../../../components/ui/Button'
import { EmptyState } from '../../../components/ui/EmptyState'
import { StatusBadge } from './StatusBadge'
import type { PartOemResponse } from '../api/types'

export interface PartOemsListProps {
  items: readonly PartOemResponse[] | undefined
  onRemove: (item: PartOemResponse) => void
  onRecover: (item: PartOemResponse) => void
  isPending: (id: string) => boolean
  isFetching?: boolean
}

// OEM-номера запчасти: строки-плитки в стиле Uber — крупный код, статус и действие
export function PartOemsList({ items, onRemove, onRecover, isPending }: PartOemsListProps) {
  const list = items ?? []

  if (list.length === 0) {
    return (
      <EmptyState
        className="empty--compact"
        icon="hash"
        title="OEM-номера не привязаны"
        description="Привяжите OEM-номер из справочника — по нему запчасть будут находить в каталоге."
      />
    )
  }

  return (
    <ul className="part-oem-list">
      {list.map((item) => {
        const pending = isPending(item.vehiclePartOemId)
        return (
          <li key={item.vehiclePartOemId} className="part-oem-row">
            <span className="part-oem-row__main">
              <span className="part-oem-row__value">{item.oem}</span>
              {item.oemNormalized && item.oemNormalized !== item.oem ? (
                <span className="part-oem-row__norm">{item.oemNormalized}</span>
              ) : null}
            </span>
            <StatusBadge resource="vehicle-part-oems" isDeleted={item.isDeleted} />
            {item.isDeleted ? (
              <IconButton
                icon="restore"
                variant="success"
                label={`Восстановить OEM-номер «${item.oem}»`}
                loading={pending}
                onClick={() => onRecover(item)}
              />
            ) : (
              <IconButton
                icon="trash"
                variant="danger"
                label={`Отвязать OEM-номер «${item.oem}»`}
                loading={pending}
                onClick={() => onRemove(item)}
              />
            )}
          </li>
        )
      })}
    </ul>
  )
}
