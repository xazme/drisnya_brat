import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { IconButton } from '../../../../components/ui/Button'
import { DataTable } from '../../../../components/ui/DataTable'
import type { DataColumn } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { StatusBadge } from '../StatusBadge'
import type { PartOemResponse } from '../../api/types'
import { DASH } from '../../../../lib/format'
import type { TableQueries } from '../../../../components/ui/DataTable'

type PartOemRow = PartOemResponse & { id: string }

export interface PartOemsTableProps extends TableQueries {
  items: readonly PartOemResponse[] | undefined
  onRemove: (item: PartOemResponse) => void
  onRecover: (item: PartOemResponse) => void
  isPending: (id: string) => boolean
  onCreate?: ReactNode
}

export function PartOemsTable({ items, onRemove, onRecover, isPending, onCreate, ...queries }: PartOemsTableProps) {
  const rows = useMemo<PartOemRow[] | undefined>(
    () => items?.map((item) => ({ ...item, id: item.vehiclePartOemId })),
    [items],
  )

  const columns: DataColumn<PartOemRow>[] = [
    {
      key: 'oem',
      header: 'OEM-номер',
      render: (item) => (
        <span className="cell-stack">
          <span className="cell-title mono">{item.oem}</span>
          <span className="cell-sub mono">{item.oemNormalized || DASH}</span>
        </span>
      ),
    },
    {
      key: 'isDeleted',
      header: 'Статус',
      width: '140px',
      render: (item) => <StatusBadge resource="vehicle-part-oems" isDeleted={item.isDeleted} />,
    },
    {
      key: 'actions',
      header: '',
      actions: true,
      render: (item) => {
        const pending = isPending(item.vehiclePartOemId)
        return item.isDeleted ? (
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
        )
      },
    },
  ]

  return (
    <DataTable
      label="OEM-номера запчасти"
      columns={columns}
      rows={rows}
      compact
      empty={
        <EmptyState
          icon="hash"
          title="OEM-номера не привязаны"
          description="Привяжите OEM-номер из справочника — по нему запчасть будут находить в каталоге."
          action={onCreate}
        />
      }
      {...queries}
    />
  )
}
