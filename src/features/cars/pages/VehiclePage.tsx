import { Link } from '../../../app/Router'
import { usePageTitle, useParams, useRouter } from '../../../app/routing'
import { useVehicle } from '../api/queries'
import type { VehicleDetails } from '../api/types'
import { DeleteButton } from '../components/DeleteButton'
import { EnumText } from '../components/EnumText'
import { StatusBadge } from '../components/StatusBadge'
import { useEntityActions } from '../components/useEntityActions'
import { Button } from '../../../components/ui/Button'
import { Code } from '../../../components/ui/Badge'
import { ErrorBlock } from '../../../components/ui/Alert'
import { PageHeader } from '../../../components/ui/PageHeader'
import type { Crumb } from '../../../components/ui/Breadcrumbs'
import { DASH, formatCapacity, formatDateTime } from '../../../lib/format'
import type { ReactNode } from 'react'
import { paths } from '../paths'

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </>
  )
}

// Карточка автомобиля: вся цепочка связей и служебные данные. Изменять автомобиль
// нельзя (API не предоставляет операций) — только удалить или восстановить
export default function VehiclePage() {
  const { vehicleId } = useParams()
  const { navigate } = useRouter()
  const vehicle = useVehicle(vehicleId)
  const actions = useEntityActions('vehicles')
  const v: VehicleDetails | undefined = vehicle.data

  usePageTitle(v ? `${v.carBrandName} ${v.brandModelName}` : 'Автомобиль')

  if (vehicle.error) {
    return <ErrorBlock error={vehicle.error} onRetry={vehicle.refetch} title="Не удалось загрузить автомобиль" />
  }

  const title = v ? `${v.carBrandName} ${v.brandModelName}` : undefined
  const crumbs: Crumb[] = [
    { label: 'Марки автомобилей', to: paths.brands() },
    { label: 'Автомобили', to: paths.vehicles() },
    { label: title ?? 'Автомобиль', loading: vehicle.isPending },
  ]

  return (
    <div className="page">
      <PageHeader
        crumbs={crumbs}
        title={
          v ? (
            <>
              {title}
              <StatusBadge resource="vehicles" isDeleted={v.isDeleted} />
            </>
          ) : (
            <span className="skeleton page-header__title-skel" aria-hidden="true" />
          )
        }
        subtitle={v ? [v.modelGenerationName, v.generationBodyCode, v.vehicleSpecWheelPosition].filter(Boolean).join(' · ') : undefined}
        actions={
          v ? (
            <>
              <Button icon="car" onClick={() => navigate(paths.vehicles({ generationBodyId: v.generationBodyId }))}>
                Автомобили этого кузова
              </Button>
              <DeleteButton item={v} actions={actions} />
            </>
          ) : null
        }
      />

      {vehicle.isPending && !v ? (
        <div className="card card__body">
          <span className="skeleton" style={{ display: 'block', height: 160 }} aria-hidden="true" />
        </div>
      ) : null}

      {v ? (
        <div className="stack">
          <section className="card" aria-labelledby="vehicle-links">
            <div className="card__header">
              <h2 className="card__title" id="vehicle-links">
                Связи
              </h2>
              <span className="faint">
                ID <Code>{v.id}</Code>
              </span>
            </div>
            <div className="card__body">
              <dl className="dl">
                <Row label="Марка">
                  <Link to={paths.brand(v.carBrandId)}>{v.carBrandName || DASH}</Link>
                </Row>
                <Row label="Модель">
                  <Link to={paths.model(v.brandModelId)}>{v.brandModelName || DASH}</Link>
                </Row>
                <Row label="Поколение">
                  <Link to={paths.generation(v.modelGenerationId)}>{v.modelGenerationName || DASH}</Link>
                </Row>
                <Row label="Кузов">
                  <Link to={paths.body(v.generationBodyId)}>
                    <span className="mono">{v.generationBodyCode}</span>
                  </Link>{' '}
                  · <EnumText kind="bodyType" value={v.generationBodyType} />
                </Row>
                <Row label="Спецификация">
                  <Link to={paths.body(v.generationBodyId)}>
                    <EnumText kind="wheelPosition" value={v.vehicleSpecWheelPosition} />
                  </Link>
                </Row>
                <Row label="Силовой агрегат">
                  <Link to={paths.powerTrains({ engineId: v.engineId, gearboxId: v.gearboxId })} title="Открыть силовой агрегат в списке">
                    <EnumText kind="wheelDrive" value={v.powerTrainWheelDrive} />
                  </Link>
                </Row>
                <Row label="Двигатель">
                  <Link to={paths.engines({ carBrandId: v.carBrandId, q: v.engineCode })}>
                    <span className="mono">{v.engineCode}</span>
                  </Link>{' '}
                  · {formatCapacity(v.engineCapacity)} · <EnumText kind="fuelType" value={v.engineFuelType} />
                </Row>
                <Row label="Коробка передач">
                  <Link to={paths.gearboxes({ carBrandId: v.carBrandId, q: v.gearboxCode })}>
                    <span className="mono">{v.gearboxCode}</span>
                  </Link>{' '}
                  · <EnumText kind="gearboxType" value={v.gearboxType} />
                </Row>
                <Row label="Привод">
                  <EnumText kind="wheelDrive" value={v.powerTrainWheelDrive} />
                </Row>
              </dl>
            </div>
          </section>

          <section className="card" aria-labelledby="vehicle-meta">
            <div className="card__header">
              <h2 className="card__title" id="vehicle-meta">
                Служебные данные
              </h2>
            </div>
            <div className="card__body">
              <dl className="dl">
                <Row label="Идентификатор">
                  <Code>{v.id}</Code>
                </Row>
                <Row label="Статус">
                  <StatusBadge resource="vehicles" isDeleted={v.isDeleted} />
                </Row>
                <Row label="Создан">{formatDateTime(v.createdDateTimeUtc)}</Row>
                <Row label="Обновлён">{formatDateTime(v.updatedDateTimeUtc)}</Row>
              </dl>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  )
}
