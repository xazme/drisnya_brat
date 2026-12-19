import type { ReactNode } from 'react'
import { DataTable } from '../../../../components/ui/DataTable'
import type { DataColumn } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { EntityActions } from '../../../../catalog/components/EntityActions'
import { EnumText } from '../../../../domain/vehicle/components/EnumText'
import { StatusBadge } from '../StatusBadge'
import type { EntityActionsApi } from '../useEntityActions'
import type { EngineLookup } from '../../api/types'
import { formatCapacity } from '../../../../lib/format'
import { BrandLink } from '../BrandLink'
import { useBrandNames } from '../useBrandNames'
import type { TableQueries } from '../../../../components/ui/DataTable'

export interface EnginesTableProps extends TableQueries {
  items: readonly EngineLookup[] | undefined
  actions: EntityActionsApi<EngineLookup>
  showBrand?: boolean
  onCreate?: ReactNode
}

export function EnginesTable({ items, actions, showBrand = false, onCreate, ...queries }: EnginesTableProps) {
  const brandById = useBrandNames()
  const columns: DataColumn<EngineLookup>[] = []
  if (showBrand) {
    columns.push({
      key: 'carBrandId',
      header: 'Марка',
      width: '200px',
      render: (engine) => <BrandLink brandId={engine.carBrandId} brandById={brandById} tab="engines" />,
    })
  }
  columns.push(
    {
      key: 'code',
      header: 'Код',
      width: '140px',
      render: (engine) => (
        <span className="cell-title mono">{engine.code}</span>
      ),
    },
    {
      key: 'capacity',
      header: 'Объём',
      align: 'right',
      width: '120px',
      render: (engine) => formatCapacity(engine.capacity),
    },
    {
      key: 'fuelType',
      header: 'Топливо',
      width: '160px',
      render: (engine) => <EnumText kind="fuelType" value={engine.fuelType} />,
    },
    {
      key: 'fuelInjectionSystem',
      header: 'Система впрыска',
      render: (engine) => <EnumText kind="fuelInjectionSystem" value={engine.fuelInjectionSystem} />,
    },
    {
      key: 'isDeleted',
      header: 'Статус',
      width: '140px',
      render: (engine) => <StatusBadge resource="engines" isDeleted={engine.isDeleted} />,
    },
    {
      key: 'actions',
      header: '',
      actions: true,
      render: (engine) => <EntityActions item={engine} actions={actions} />,
    },
  )

  return (
    <DataTable
      label="Двигатели"
      columns={columns}
      rows={items}
      empty={
        <EmptyState
          icon="gauge"
          title="Двигателей пока нет"
          description="Добавьте двигатель: код, объём, топливо и система впрыска. Двигатели нужны для сборки силовых агрегатов."
          action={onCreate}
        />
      }
      {...queries}
    />
  )
}
