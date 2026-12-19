import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { Link } from '../../../../core/router/Router'
import { IconButton } from '../../../../components/ui/Button'
import { DataTable } from '../../../../components/ui/DataTable'
import type { DataColumn } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { EnumText } from '../../../../domain/vehicle/components/EnumText'
import { vehiclePaths } from '../../../../domain/vehicle/paths'
import { StatusBadge } from '../StatusBadge'
import type { CompatibleVehicleResponse } from '../../api/types'
import { vehicleTitle } from '../../../../domain/vehicle/types'
import { DASH, formatCapacity } from '../../../../lib/format'
import type { TableQueries } from '../../../../components/ui/DataTable'

type CompatibilityRow = CompatibleVehicleResponse & { id: string }

export interface PartCompatibilitiesTableProps extends TableQueries {
  items: readonly CompatibleVehicleResponse[] | undefined
  onRemove: (item: CompatibleVehicleResponse) => void
  onRecover: (item: CompatibleVehicleResponse) => void
  isPending: (id: string) => boolean
  onCreate?: ReactNode
}

export function PartCompatibilitiesTable({
  items,
  onRemove,
  onRecover,
  isPending,
  onCreate,
  ...queries
}: PartCompatibilitiesTableProps) {
  const rows = useMemo<CompatibilityRow[] | undefined>(
    () => items?.map((item) => ({ ...item, id: item.vehiclePartCompatibilityId })),
    [items],
  )

  const columns: DataColumn<CompatibilityRow>[] = [
    {
      key: 'vehicle',
      header: 'Автомобиль',
      render: (vehicle) => (
        <span className="cell-stack">
          <Link to={vehiclePaths.vehicle(vehicle.vehicleId)} className="cell-title">
            {[vehicle.carBrandName, vehicle.brandModelName].filter(Boolean).join(' ') || DASH}
          </Link>
          <span className="cell-sub">{vehicle.modelGenerationName}</span>
        </span>
      ),
    },
    {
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
    },
    {
      key: 'wheelPosition',
      header: 'Руль',
      render: (vehicle) => <EnumText kind="wheelPosition" value={vehicle.vehicleSpecWheelPosition} />,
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
      render: (vehicle) => <StatusBadge resource="vehicle-part-compatibilities" isDeleted={vehicle.isDeleted} />,
    },
    {
      key: 'actions',
      header: '',
      actions: true,
      render: (vehicle) => {
        const pending = isPending(vehicle.vehiclePartCompatibilityId)
        const title = vehicleTitle(vehicle)
        return vehicle.isDeleted ? (
          <IconButton
            icon="restore"
            variant="success"
            label={`Восстановить совместимость с автомобилем «${title}»`}
            loading={pending}
            onClick={() => onRecover(vehicle)}
          />
        ) : (
          <IconButton
            icon="trash"
            variant="danger"
            label={`Удалить совместимость с автомобилем «${title}»`}
            loading={pending}
            onClick={() => onRemove(vehicle)}
          />
        )
      },
    },
  ]

  return (
    <DataTable
      label="Совместимые автомобили"
      columns={columns}
      rows={rows}
      empty={
        <EmptyState
          icon="car"
          title="Совместимых автомобилей пока нет"
          description="Добавьте автомобиль, для которого подходит эта запчасть. Список доступен также в карточке автомобиля."
          action={onCreate}
        />
      }
      {...queries}
    />
  )
}
