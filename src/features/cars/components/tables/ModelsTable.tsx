import type { ReactNode } from 'react'
import { Link } from '../../../../core/router/Router'
import { DataTable } from '../../../../components/ui/DataTable'
import type { DataColumn } from '../../../../components/ui/DataTable'
import type { TableQueries } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { EntityActions } from '../../../../catalog/components/EntityActions'
import { StatusBadge } from '../StatusBadge'
import type { EntityActionsApi } from '../useEntityActions'
import type { BrandModelLookup } from '../../api/types'

export interface ModelsTableProps extends TableQueries {
  items: readonly BrandModelLookup[] | undefined
  actions: EntityActionsApi<BrandModelLookup>
  onOpen?: (item: BrandModelLookup) => void
  onCreate?: ReactNode
}

export function ModelsTable({ items, actions, onOpen, onCreate, ...queries }: ModelsTableProps) {
  const columns: DataColumn<BrandModelLookup>[] = [
    {
      key: 'name',
      header: 'Модель',
      render: (model) => (
        <Link to={`/cars/models/${model.id}`} className="cell-title">
          {model.name}
        </Link>
      ),
    },
    {
      key: 'isDeleted',
      header: 'Статус',
      width: '140px',
      render: (model) => <StatusBadge resource="brand-models" isDeleted={model.isDeleted} />,
    },
    {
      key: 'actions',
      header: '',
      actions: true,
      render: (model) => <EntityActions item={model} actions={actions} />,
    },
  ]
  return (
    <DataTable
      label="Модели"
      columns={columns}
      rows={items}
      onRowClick={onOpen}
      empty={
        <EmptyState
          icon="layers"
          title="Моделей пока нет"
          description="Добавьте первую модель этой марки — внутри неё появятся поколения."
          action={onCreate}
        />
      }
      {...queries}
    />
  )
}
