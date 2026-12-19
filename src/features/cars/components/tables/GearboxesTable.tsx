import type { ReactNode } from 'react'
import { DataTable } from '../../../../components/ui/DataTable'
import type { DataColumn } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { EntityActions } from '../../../../catalog/components/EntityActions'
import { EnumText } from '../../../../domain/vehicle/components/EnumText'
import { StatusBadge } from '../StatusBadge'
import type { EntityActionsApi } from '../useEntityActions'
import type { GearboxLookup } from '../../api/types'
import { BrandLink } from '../BrandLink'
import { useBrandNames } from '../useBrandNames'
import type { TableQueries } from '../../../../components/ui/DataTable'

export interface GearboxesTableProps extends TableQueries {
  items: readonly GearboxLookup[] | undefined
  actions: EntityActionsApi<GearboxLookup>
  showBrand?: boolean
  onCreate?: ReactNode
}

export function GearboxesTable({ items, actions, showBrand = false, onCreate, ...queries }: GearboxesTableProps) {
  const brandById = useBrandNames()
  const columns: DataColumn<GearboxLookup>[] = []
  if (showBrand) {
    columns.push({
      key: 'carBrandId',
      header: 'Марка',
      width: '200px',
      render: (gearbox) => <BrandLink brandId={gearbox.carBrandId} brandById={brandById} tab="gearboxes" />,
    })
  }
  columns.push(
    {
      key: 'code',
      header: 'Код',
      width: '140px',
      render: (gearbox) => (
        <span className="cell-title mono">{gearbox.code}</span>
      ),
    },
    {
      key: 'type',
      header: 'Тип',
      render: (gearbox) => <EnumText kind="gearboxType" value={gearbox.type} />,
    },
    {
      key: 'stages',
      header: 'Ступени',
      align: 'right',
      width: '120px',
      render: (gearbox) => gearbox.stages,
    },
    {
      key: 'isDeleted',
      header: 'Статус',
      width: '140px',
      render: (gearbox) => <StatusBadge resource="gearboxes" isDeleted={gearbox.isDeleted} />,
    },
    {
      key: 'actions',
      header: '',
      actions: true,
      render: (gearbox) => <EntityActions item={gearbox} actions={actions} />,
    },
  )

  return (
    <DataTable
      label="Коробки передач"
      columns={columns}
      rows={items}
      empty={
        <EmptyState
          icon="settings"
          title="Коробок передач пока нет"
          description="Добавьте коробку: код, тип и число ступеней. КПП нужны для сборки силовых агрегатов."
          action={onCreate}
        />
      }
      {...queries}
    />
  )
}
