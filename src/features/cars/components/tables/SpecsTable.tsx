import type { ReactNode } from 'react'
import { DataTable } from '../../../../components/ui/DataTable'
import type { DataColumn } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { EntityActions } from '../../../../catalog/components/EntityActions'
import { EnumText } from '../../../../domain/vehicle/components/EnumText'
import { StatusBadge } from '../StatusBadge'
import type { EntityActionsApi } from '../useEntityActions'
import type { VehicleSpecLookup } from '../../api/types'
import type { TableQueries } from '../../../../components/ui/DataTable'

export interface SpecsTableProps extends TableQueries {
  items: readonly VehicleSpecLookup[] | undefined
  actions: EntityActionsApi<VehicleSpecLookup>
  onCreate?: ReactNode
}

export function SpecsTable({ items, actions, onCreate, ...queries }: SpecsTableProps) {
  const columns: DataColumn<VehicleSpecLookup>[] = [
    {
      key: 'wheelPosition',
      header: 'Положение руля',
      render: (spec) => (
        <span className="cell-title">
          <EnumText kind="wheelPosition" value={spec.wheelPosition} />
        </span>
      ),
    },
    {
      key: 'marketSpec',
      header: 'Рынок',
      render: (spec) => <EnumText kind="marketSpec" value={spec.marketSpec} />,
    },
    {
      key: 'isDeleted',
      header: 'Статус',
      width: '140px',
      render: (spec) => <StatusBadge resource="vehicle-specs" isDeleted={spec.isDeleted} />,
    },
    {
      key: 'actions',
      header: '',
      actions: true,
      render: (spec) => <EntityActions item={spec} actions={actions} />,
    },
  ]
  return (
    <DataTable
      label="Спецификации"
      columns={columns}
      rows={items}
      compact
      empty={
        <EmptyState
          icon="circle-dot"
          title="Спецификаций пока нет"
          description="Спецификация — это кузов с положением руля (левый или правый). Именно её выбирают при создании автомобиля."
          action={onCreate}
        />
      }
      {...queries}
    />
  )
}
