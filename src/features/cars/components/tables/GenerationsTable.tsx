import type { ReactNode } from 'react'
import { Link } from '../../../../core/router/Router'
import { DataTable } from '../../../../components/ui/DataTable'
import type { DataColumn } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { Badge } from '../../../../components/ui/Badge'
import { EntityActions } from '../../../../catalog/components/EntityActions'
import { StatusBadge } from '../StatusBadge'
import type { EntityActionsApi } from '../useEntityActions'
import { DASH, formatYears } from '../../../../lib/format'
import type { ModelGenerationLookup } from '../../api/types'
import type { TableQueries } from '../../../../components/ui/DataTable'

export interface GenerationsTableProps extends TableQueries {
  items: readonly ModelGenerationLookup[] | undefined
  actions: EntityActionsApi<ModelGenerationLookup>
  onOpen?: (item: ModelGenerationLookup) => void
  onCreate?: ReactNode
}

export function GenerationsTable({ items, actions, onOpen, onCreate, ...queries }: GenerationsTableProps) {
  const columns: DataColumn<ModelGenerationLookup>[] = [
    {
      key: 'name',
      header: 'Поколение',
      render: (generation) => (
        <Link to={`/cars/generations/${generation.id}`} className="cell-title">
          {generation.name}
        </Link>
      ),
    },
    {
      key: 'years',
      header: 'Годы выпуска',
      render: (generation) => formatYears(generation.startYear, generation.endYear),
    },
    {
      key: 'isRestyling',
      header: 'Рестайлинг',
      width: '130px',
      render: (generation) => (generation.isRestyling ? <Badge tone="accent">Рестайлинг</Badge> : DASH),
    },
    {
      key: 'isDeleted',
      header: 'Статус',
      width: '140px',
      render: (generation) => <StatusBadge resource="model-generations" isDeleted={generation.isDeleted} />,
    },
    {
      key: 'actions',
      header: '',
      actions: true,
      render: (generation) => <EntityActions item={generation} actions={actions} />,
    },
  ]
  return (
    <DataTable
      label="Поколения"
      columns={columns}
      rows={items}
      onRowClick={onOpen}
      empty={
        <EmptyState
          icon="calendar"
          title="Поколений пока нет"
          description="Добавьте поколение — например, «VIII» с годами выпуска. Внутри появятся кузова."
          action={onCreate}
        />
      }
      {...queries}
    />
  )
}
