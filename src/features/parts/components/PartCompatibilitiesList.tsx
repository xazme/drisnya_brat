import { Link } from '../../../core/router/Router'
import { IconButton } from '../../../components/ui/Button'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Icon } from '../../../components/ui/Icon'
import { EnumText } from '../../../domain/vehicle/components/EnumText'
import { bodyTypeIcon } from '../../../domain/vehicle/bodyIcons'
import { enumLabel } from '../../../domain/vehicle/enums'
import { vehiclePaths } from '../../../domain/vehicle/paths'
import { vehicleTitle } from '../../../domain/vehicle/types'
import { DASH, formatCapacity } from '../../../lib/format'
import { StatusBadge } from './StatusBadge'
import type { CompatibleVehicleResponse } from '../api/types'

export interface PartCompatibilitiesListProps {
  items: readonly CompatibleVehicleResponse[] | undefined
  onRemove: (item: CompatibleVehicleResponse) => void
  onRecover: (item: CompatibleVehicleResponse) => void
  isPending: (id: string) => boolean
  isFetching?: boolean
}

// Совместимые автомобили: карточки-строки как выбор поездки в Uber — иконка,
// название, характеристики и статус
export function PartCompatibilitiesList({
  items,
  onRemove,
  onRecover,
  isPending,
}: PartCompatibilitiesListProps) {
  const list = items ?? []

  if (list.length === 0) {
    return (
      <EmptyState
        className="empty--compact"
        icon="car"
        title="Совместимых автомобилей пока нет"
        description="Добавьте автомобиль, для которого подходит эта запчасть. Список доступен также в карточке автомобиля."
      />
    )
  }

  return (
    <div className="part-vehicle-list">
      {list.map((vehicle) => {
        const pending = isPending(vehicle.vehiclePartCompatibilityId)
        const title = vehicleTitle(vehicle)
        return (
          <article key={vehicle.vehiclePartCompatibilityId} className="part-vehicle">
            <span className="part-vehicle__icon" aria-hidden="true">
              <Icon name="car" size={24} />
            </span>
            <div className="part-vehicle__main">
              <div className="part-vehicle__head">
                <Link to={vehiclePaths.vehicle(vehicle.vehicleId)} className="part-vehicle__title">
                  <span>
                    {[vehicle.carBrandName, vehicle.brandModelName].filter(Boolean).join(' ') || DASH}
                  </span>
                  {vehicle.modelGenerationName ? (
                    <span className="part-vehicle__generation">{vehicle.modelGenerationName}</span>
                  ) : null}
                </Link>
                <StatusBadge resource="vehicle-part-compatibilities" isDeleted={vehicle.isDeleted} />
              </div>
              <div className="part-vehicle__meta">
                <span className="part-vehicle__group" title="Кузов">
                  <Icon name={bodyTypeIcon(vehicle.generationBodyType)} size={16} />
                  <span>{vehicle.generationBodyCode}</span>
                  <span>
                    <EnumText kind="bodyType" value={vehicle.generationBodyType} />
                  </span>
                </span>
                <span className="part-vehicle__group" title="Двигатель">
                  <Icon name="engine" size={16} />
                  <span>{vehicle.engineCode}</span>
                  <span>{formatCapacity(vehicle.engineCapacity)}</span>
                  <span>
                    <EnumText kind="fuelType" value={vehicle.engineFuelType} />
                  </span>
                </span>
                <span className="part-vehicle__group" title="Коробка передач">
                  <Icon name="gearbox" size={16} />
                  <span>{vehicle.gearboxCode}</span>
                  <span>
                    <EnumText kind="gearboxType" value={vehicle.gearboxType} />
                  </span>
                </span>
                <span className="part-vehicle__group" title="Привод">
                  <Icon name="drivetrain" size={16} />
                  <span>
                    <EnumText kind="wheelDrive" value={vehicle.powerTrainWheelDrive} />
                  </span>
                </span>
                <span className="part-vehicle__group" title="Руль">
                  <Icon name="steering-wheel" size={16} />
                  <span>{enumLabel('wheelPosition', vehicle.vehicleSpecWheelPosition)}</span>
                </span>
                <span className="part-vehicle__group" title="Рынок">
                  <Icon name="globe" size={16} />
                  <span>{enumLabel('marketSpec', vehicle.vehicleSpecMarketSpec)}</span>
                </span>
              </div>
            </div>
            {vehicle.isDeleted ? (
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
            )}
          </article>
        )
      })}
    </div>
  )
}
