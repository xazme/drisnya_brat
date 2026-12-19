import type { ReactNode } from 'react'
import { Link } from '../../../../core/router/Router'
import { DataTable } from '../../../../components/ui/DataTable'
import type { DataColumn } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { EntityActions } from '../../../../catalog/components/EntityActions'
import { EnumText } from '../../../../domain/vehicle/components/EnumText'
import { StatusBadge } from '../StatusBadge'
import type { EntityActionsApi } from '../useEntityActions'
import type { GenerationBodyLookup } from '../../api/types'
import type { TableQueries } from '../../../../components/ui/DataTable'

export interface BodiesTableProps extends TableQueries {
  items: readonly GenerationBodyLookup[] | undefined
  actions: EntityActionsApi<GenerationBodyLookup>
  onOpen?: (item: GenerationBodyLookup) => void
  onCreate?: ReactNode
}

export function BodiesTable({ items, actions, onOpen, onCreate, ...queries }: BodiesTableProps) {
  const columns: DataColumn<GenerationBodyLookup>[] = [
    {
      key: 'code',
      header: 'Код кузова',
      render: (body) => (
        <Link to={`/cars/bodies/${body.id}`} className="cell-title mono">
          {body.code}
        </Link>
      ),
    },
    {
      key: 'bodyType',
      header: 'Тип кузова',
      render: (body) => <EnumText kind="bodyType" value={body.bodyType} />,
    },
    {
      key: 'isDeleted',
      header: 'Статус',
      width: '140px',
      render: (body) => <StatusBadge resource="generation-bodies" isDeleted={body.isDeleted} />,
    },
    {
      key: 'actions',
      header: '',
      actions: true,
      render: (body) => <EntityActions item={body} actions={actions} />,
    },
  ]
  return (
    <DataTable
      label="Кузова"
      columns={columns}
      rows={items}
      onRowClick={onOpen}
      empty={
        <EmptyState
          icon="box"
          title="Кузовов пока нет"
          description="Добавьте кузов поколения — например, XV70, седан. К кузову привязываются спецификации и автомобили."
          action={onCreate}
        />
      }
      {...queries}
    />
  )
}
