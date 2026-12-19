import { Fragment } from 'react'
import type { ReactNode } from 'react'
import { Link } from '../../../core/router/Router'
import { usePageTitle, useParams } from '../../../core/router/routing'
import type { VehicleDetailSection } from '../../../catalog/types'
import { useVehicle } from '../api/queries'
import type { VehicleDetails } from '../api/types'
import { DeleteButton } from '../../../catalog/components/DeleteButton'
import { EnumText } from '../../../domain/vehicle/components/EnumText'
import { StatusBadge } from '../components/StatusBadge'
import { useEntityActions } from '../components/useEntityActions'
import { Code } from '../../../components/ui/Badge'
import { Spinner } from '../../../components/ui/Button'
import { ErrorBlock } from '../../../components/ui/Alert'
import { PageHeader } from '../../../components/ui/PageHeader'
import type { Crumb } from '../../../components/ui/Breadcrumbs'
import { DASH, formatCapacity, formatDateTime } from '../../../lib/format'
import { paths } from '../paths'

function SpecTile({ label, meta, children }: { label: string; meta?: ReactNode; children: ReactNode }) {
  return (
    <div className="vehicle-spec-tile">
      <span className="vehicle-spec-tile__label">{label}</span>
      <span className="vehicle-spec-tile__value">{children}</span>
      {meta ? <span className="vehicle-spec-tile__meta">{meta}</span> : null}
    </div>
  )
}

// Карточка автомобиля: заголовок со ссылками на марку/модель, характеристики плитками,
// совместимые запчасти и служебные данные. Изменять автомобиль нельзя — только удалить/восстановить
export default function VehiclePage({ sections = [] }: { sections?: readonly VehicleDetailSection[] }) {
  const { vehicleId } = useParams()
  const vehicle = useVehicle(vehicleId)
  const actions = useEntityActions('vehicles')
  const v: VehicleDetails | undefined = vehicle.data

  usePageTitle(v ? `${v.carBrandName} ${v.brandModelName}` : 'Автомобиль')

  if (vehicle.error) {
    return <ErrorBlock error={vehicle.error} onRetry={vehicle.refetch} title="Не удалось загрузить автомобиль" />
  }

  const crumbs: Crumb[] = [
    { label: 'Марки и модели', to: paths.brands() },
    { label: 'Автомобили', to: paths.vehicles() },
  ]

  return (
    <div className="page">
      <PageHeader
        crumbs={crumbs}
        title={
          v ? (
            <>
              <span className="vehicle-title">
                <Link to={paths.brand(v.carBrandId)} className="vehicle-title__link">
                  {v.carBrandName || DASH}
                </Link>{' '}
                <Link to={paths.model(v.brandModelId)} className="vehicle-title__link">
                  {v.brandModelName || DASH}
                </Link>
              </span>
              {v.isDeleted ? <StatusBadge resource="vehicles" isDeleted /> : null}
            </>
          ) : null
        }
        subtitle={
          v ? (
            <span className="vehicle-subtitle">
              <Link to={paths.generation(v.modelGenerationId)}>
                {v.modelGenerationName || DASH}
              </Link>
              <span aria-hidden="true">·</span>
              <Link to={paths.body(v.generationBodyId)}>
                <span className="mono">{v.generationBodyCode || DASH}</span>
              </Link>
              <span aria-hidden="true">·</span>
              <EnumText kind="bodyType" value={v.generationBodyType} />
            </span>
          ) : undefined
        }
        actions={v ? <DeleteButton item={v} actions={actions} /> : null}
      />

      {vehicle.isPending && !v ? (
        <div className="card card__body">
          <Spinner size={18} />
        </div>
      ) : null}

      {v ? (
        <div className="stack">
          <section className="card" aria-labelledby="vehicle-specs">
            <div className="card__header">
              <h2 className="card__title" id="vehicle-specs">
                Характеристики
              </h2>
            </div>
            <div className="card__body">
              <div className="vehicle-spec-grid">
                <SpecTile
                  label="Спецификация"
                  meta={
                    <Link to={paths.body(v.generationBodyId)}>
                      <EnumText kind="marketSpec" value={v.vehicleSpecMarketSpec} />
                    </Link>
                  }
                >
                  <Link to={paths.body(v.generationBodyId)}>
                    <EnumText kind="wheelPosition" value={v.vehicleSpecWheelPosition} />
                  </Link>
                </SpecTile>
                <SpecTile label="Привод">
                  <EnumText kind="wheelDrive" value={v.powerTrainWheelDrive} />
                </SpecTile>
                <SpecTile
                  label="Двигатель"
                  meta={
                    <>
                      {formatCapacity(v.engineCapacity)} ·{' '}
                      <EnumText kind="fuelType" value={v.engineFuelType} />
                    </>
                  }
                >
                  <Link to={paths.engines({ carBrandId: v.carBrandId, q: v.engineCode })}>
                    <span className="mono">{v.engineCode || DASH}</span>
                  </Link>
                </SpecTile>
                <SpecTile
                  label="Коробка передач"
                  meta={<EnumText kind="gearboxType" value={v.gearboxType} />}
                >
                  <Link to={paths.gearboxes({ carBrandId: v.carBrandId, q: v.gearboxCode })}>
                    <span className="mono">{v.gearboxCode || DASH}</span>
                  </Link>
                </SpecTile>
              </div>
            </div>
          </section>

          {sections.map((section) => (
            <Fragment key={section.id}>{section.render(v.id)}</Fragment>
          ))}

          <section className="card" aria-labelledby="vehicle-meta">
            <div className="card__header">
              <h2 className="card__title" id="vehicle-meta">
                Служебные данные
              </h2>
            </div>
            <div className="card__body">
              <div className="vehicle-meta__grid">
                <div className="vehicle-meta__item">
                  <span className="vehicle-meta__label">Идентификатор</span>
                  <span className="vehicle-meta__value">
                    <Code>{v.id}</Code>
                  </span>
                </div>
                <div className="vehicle-meta__item">
                  <span className="vehicle-meta__label">Статус</span>
                  <span className="vehicle-meta__value">
                    <StatusBadge resource="vehicles" isDeleted={v.isDeleted} />
                  </span>
                </div>
                <div className="vehicle-meta__item">
                  <span className="vehicle-meta__label">Создан</span>
                  <span className="vehicle-meta__value">{formatDateTime(v.createdDateTimeUtc)}</span>
                </div>
                <div className="vehicle-meta__item">
                  <span className="vehicle-meta__label">Обновлён</span>
                  <span className="vehicle-meta__value">{formatDateTime(v.updatedDateTimeUtc)}</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  )
}
