import type { ReactNode } from 'react'
import { DataTable } from '../../../../components/ui/DataTable'
import type { DataColumn } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { EntityActions } from '../../../../catalog/components/EntityActions'
import { StatusBadge } from '../StatusBadge'
import type { EntityActionsApi } from '../useEntityActions'
import type { OemLookup } from '../../api/types'
import { DASH } from '../../../../lib/format'
import type { TableQueries } from '../../../../components/ui/DataTable'

export interface OemsTableProps extends TableQueries {
  items: readonly OemLookup[] | undefined
  actions: EntityActionsApi<OemLookup>
  onCreate?: ReactNode
}

export function OemsTable({ items, actions, onCreate, ...queries }: OemsTableProps) {
  const columns: DataColumn<OemLookup>[] = [
    {
      key: 'oem',
      header: 'OEM-номер',
      render: (item) => <span className="cell-title mono">{item.oem}</span>,
    },
    {
      key: 'oemNormalized',
      header: 'Нормализованный',
      render: (item) => <span className="mono muted">{item.oemNormalized || DASH}</span>,
    },
    {
      key: 'isDeleted',
      header: 'Статус',
      width: '140px',
      render: (item) => <StatusBadge resource="oems" isDeleted={item.isDeleted} />,
    },
    {
      key: 'actions',
      header: '',
      actions: true,
      render: (item) => <EntityActions item={item} actions={actions} />,
    },
  ]

  return (
    <DataTable
      label="OEM-номера"
      columns={columns}
      rows={items}
      empty={
        <EmptyState
          icon="hash"
          title="OEM-номеров пока нет"
          description="Добавьте OEM-номер в исходном написании. Поиск по префиксу идёт по нормализованному значению, а привязываются номера к запчастям на их карточках."
          action={onCreate}
        />
      }
      {...queries}
    />
  )
}
