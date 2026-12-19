import type { ReactNode } from 'react'
import { Link } from '../../../../core/router/Router'
import { DataTable } from '../../../../components/ui/DataTable'
import type { DataColumn } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { EntityActions } from '../../../../catalog/components/EntityActions'
import { EnumText } from '../../../../domain/vehicle/components/EnumText'
import { StatusBadge } from '../StatusBadge'
import type { EntityActionsApi } from '../useEntityActions'
import type { VehicleLookup } from '../../api/types'
import { paths } from '../../paths'
import { formatCapacity } from '../../../../lib/format'
import type { TableQueries } from '../../../../components/ui/DataTable'

// Автомобили: lookup-ответ уже содержит названия всей цепочки
export interface VehiclesTableProps extends TableQueries {
  items: readonly VehicleLookup[] | undefined
  actions: EntityActionsApi<VehicleLookup>
  onOpen?: (item: VehicleLookup) => void
  compact?: boolean
  empty?: ReactNode
}

export function VehiclesTable({ items, actions, onOpen, compact = false, empty, ...queries }: VehiclesTableProps) {
  const columns: DataColumn<VehicleLookup>[] = [
    {
      key: 'name',
      header: 'Автомобиль',
      render: (vehicle) => (
        <span className="cell-stack">
          <Link to={paths.vehicle(vehicle.id)} className="cell-title">
            {[vehicle.carBrandName, vehicle.brandModelName].filter(Boolean).join(' ')}
          </Link>
          <span className="cell-sub">{vehicle.modelGenerationName}</span>
        </span>
      ),
    },
  ]
  if (!compact) {
    columns.push({
      key: 'body',
      header: 'Кузов',
      render: (vehicle) => (
        <span className="cell-stack">
          <span className="cell-title mono">{vehicle.generationBodyCode}</span>
          <span className="cell-sub">
            <EnumText kind="bodyType" value={vehicle.generationBodyType} />
          </span>
        </span>
      ),
    })
  }
  columns.push(
    {
      key: 'wheelPosition',
      header: 'Спецификация',
      render: (vehicle) => (
        <span className="cell-stack">
          <span className="cell-title">
            <EnumText kind="wheelPosition" value={vehicle.vehicleSpecWheelPosition} />
          </span>
          <span className="cell-sub">
            <EnumText kind="marketSpec" value={vehicle.vehicleSpecMarketSpec} />
          </span>
        </span>
      ),
    },
    {
      key: 'engine',
      header: 'Двигатель',
      render: (vehicle) => (
        <span className="cell-stack">
          <span className="cell-title mono">{vehicle.engineCode}</span>
          <span className="cell-sub">
            {formatCapacity(vehicle.engineCapacity)} · <EnumText kind="fuelType" value={vehicle.engineFuelType} />
          </span>
        </span>
      ),
    },
    {
      key: 'gearbox',
      header: 'КПП',
      render: (vehicle) => (
        <span className="cell-stack">
          <span className="cell-title mono">{vehicle.gearboxCode}</span>
          <span className="cell-sub">
            <EnumText kind="gearboxType" value={vehicle.gearboxType} />
          </span>
        </span>
      ),
    },
    {
      key: 'wheelDrive',
      header: 'Привод',
      render: (vehicle) => <EnumText kind="wheelDrive" value={vehicle.powerTrainWheelDrive} />,
    },
    {
      key: 'isDeleted',
      header: 'Статус',
      width: '140px',
      render: (vehicle) => <StatusBadge resource="vehicles" isDeleted={vehicle.isDeleted} />,
    },
    {
      key: 'actions',
      header: '',
      actions: true,
      render: (vehicle) => <EntityActions item={vehicle} actions={actions} />,
    },
  )

  return (
    <DataTable
      label="Автомобили"
      columns={columns}
      rows={items}
      onRowClick={onOpen}
      compact={compact}
      empty={
        empty ?? (
          <EmptyState
            icon="car"
            title="Автомобилей не найдено"
            description="Измените фильтры или создайте автомобиль: для этого нужны спецификация (кузов + руль) и силовой агрегат."
          />
        )
      }
      {...queries}
    />
  )
}
