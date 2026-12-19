import type { ReactNode } from 'react'
import { DataTable } from '../../../../components/ui/DataTable'
import type { DataColumn } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { EntityActions } from '../../../../catalog/components/EntityActions'
import { StatusBadge } from '../StatusBadge'
import type { EntityActionsApi } from '../useEntityActions'
import type { PartNameLookup } from '../../api/types'
import type { TableQueries } from '../../../../components/ui/DataTable'

export interface PartNamesTableProps extends TableQueries {
  items: readonly PartNameLookup[] | undefined
  actions: EntityActionsApi<PartNameLookup>
  onCreate?: ReactNode
}

export function PartNamesTable({ items, actions, onCreate, ...queries }: PartNamesTableProps) {
  const columns: DataColumn<PartNameLookup>[] = [
    {
      key: 'name',
      header: 'Название запчасти',
      render: (item) => <span className="cell-title">{item.name}</span>,
    },
    {
      key: 'articlePrefix',
      header: 'Префикс артикула',
      align: 'right',
      width: '180px',
      render: (item) => <span className="mono">{item.articlePrefix}</span>,
    },
    {
      key: 'isDeleted',
      header: 'Статус',
      width: '140px',
      render: (item) => <StatusBadge resource="part-names" isDeleted={item.isDeleted} />,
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
      label="Названия запчастей"
      columns={columns}
      rows={items}
      empty={
        <EmptyState
          icon="tag"
          title="Названий запчастей пока нет"
          description="Добавьте название — например, «Колодки тормозные передние» — и числовой префикс артикула. Запчасти создаются по этому справочнику."
          action={onCreate}
        />
      }
      {...queries}
    />
  )
}
