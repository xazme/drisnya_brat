import { useState } from 'react'
import { Link } from '../../../core/router/Router'
import { usePageTitle, useParams } from '../../../core/router/routing'
import {
  useDeletePartCompatibility,
  useDeletePartOem,
  useRecoverPartCompatibility,
  useRecoverPartOem,
} from '../api/partLinks'
import { useVehiclePart } from '../api/queries'
import { vehicleTitle } from '../../../domain/vehicle/types'
import type { VehiclePartDetails } from '../api/types'
import { PartCompatibilityForm } from '../components/forms/PartCompatibilityForm'
import { PartOemForm } from '../components/forms/PartOemForm'
import { PartCompatibilitiesList } from '../components/PartCompatibilitiesList'
import { PartOemsList } from '../components/PartOemsList'
import { DeleteButton } from '../../../catalog/components/DeleteButton'
import { StatusBadge } from '../components/StatusBadge'
import { useEntityActions } from '../components/useEntityActions'
import { Button, Spinner } from '../../../components/ui/Button'
import { Code } from '../../../components/ui/Badge'
import { ErrorBlock } from '../../../components/ui/Alert'
import { PageHeader } from '../../../components/ui/PageHeader'
import type { Crumb } from '../../../components/ui/Breadcrumbs'
import { DASH, formatDateTime } from '../../../lib/format'
import { paths } from '../paths'

type Dialog = { type: 'oem' } | { type: 'compat' } | null

// Карточка запчасти в духе Uber: крупный жирный заголовок, вертикальный стек
// карточек с чёрными/белыми CTA и строками-плитками. Изменить запчасть нельзя —
// только удалить или восстановить
export default function VehiclePartPage() {
  const { partId } = useParams()
  const id = partId ?? ''
  const part = useVehiclePart(partId)
  const actions = useEntityActions('vehicle-parts')
  const [dialog, setDialog] = useState<Dialog>(null)

  const oemDelete = useDeletePartOem(id)
  const oemRecover = useRecoverPartOem(id)
  const compatDelete = useDeletePartCompatibility(id)
  const compatRecover = useRecoverPartCompatibility(id)

  const p: VehiclePartDetails | undefined = part.data
  usePageTitle(p ? p.partName : 'Запчасть')

  if (part.error) {
    return <ErrorBlock error={part.error} onRetry={part.refetch} title="Не удалось загрузить запчасть" />
  }

  const crumbs: Crumb[] = [
    { label: 'Запчасти', to: paths.vehicleParts() },
    { label: p?.partName ?? 'Запчасть' },
  ]

  return (
    <div className="page part-uber">
      <PageHeader
        crumbs={crumbs}
        title={
          p ? (
            <>
              {p.partName}
              <StatusBadge resource="vehicle-parts" isDeleted={p.isDeleted} />
            </>
          ) : null
        }
        subtitle={p ? 'Запчасть каталога · OEM-номера и совместимые автомобили' : undefined}
        actions={p ? <DeleteButton item={p} actions={actions} /> : null}
      />

      {part.isPending && !p ? (
        <div className="card card__body">
          <Spinner size={18} />
        </div>
      ) : null}

      {p ? (
        <>
          <div className="part-stack">
            <section className="part-card" aria-labelledby="part-oems">
              <div className="part-card__head">
                <h2 className="part-card__title" id="part-oems">
                  OEM-номера
                  <span className="part-card__count">{p.oems.length}</span>
                </h2>
                <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'oem' })}>
                  Привязать OEM-номера
                </Button>
              </div>
              <div className="part-card__body">
                <PartOemsList
                  items={p.oems}
                  isFetching={part.isFetching}
                  onRemove={(oem) => oemDelete.mutate({ id: oem.vehiclePartOemId, label: oem.oem })}
                  onRecover={(oem) => oemRecover.mutate({ id: oem.vehiclePartOemId, label: oem.oem })}
                  isPending={(linkId) =>
                    (oemDelete.isPending && oemDelete.variables?.id === linkId) ||
                    (oemRecover.isPending && oemRecover.variables?.id === linkId)
                  }
                />
              </div>
            </section>

            <section className="part-card" aria-labelledby="part-compat">
              <div className="part-card__head">
                <h2 className="part-card__title" id="part-compat">
                  Совместимые автомобили
                  <span className="part-card__count">{p.compatibilities.length}</span>
                </h2>
                <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'compat' })}>
                  Добавить автомобиль
                </Button>
              </div>
              <div className="part-card__body">
                <PartCompatibilitiesList
                  items={p.compatibilities}
                  isFetching={part.isFetching}
                  onRemove={(vehicle) =>
                    compatDelete.mutate({ id: vehicle.vehiclePartCompatibilityId, label: vehicleTitle(vehicle) })
                  }
                  onRecover={(vehicle) =>
                    compatRecover.mutate({ id: vehicle.vehiclePartCompatibilityId, label: vehicleTitle(vehicle) })
                  }
                  isPending={(linkId) =>
                    (compatDelete.isPending && compatDelete.variables?.id === linkId) ||
                    (compatRecover.isPending && compatRecover.variables?.id === linkId)
                  }
                />
              </div>
            </section>

            <section className="part-card part-card--meta" aria-labelledby="part-meta">
              <div className="part-card__head">
                <h2 className="part-card__title" id="part-meta">
                  Служебные данные
                </h2>
              </div>
              <div className="part-card__body">
                <div className="part-meta-grid">
                  <div className="part-meta-item">
                    <span className="part-meta-item__label">Название</span>
                    <span className="part-meta-item__value">
                      <Link to={paths.partNames({ q: p.partName })}>{p.partName || DASH}</Link>
                    </span>
                  </div>
                  <div className="part-meta-item">
                    <span className="part-meta-item__label">Идентификатор</span>
                    <span className="part-meta-item__value">
                      <Code className="part-meta-id">{p.id}</Code>
                    </span>
                  </div>
                  <div className="part-meta-item">
                    <span className="part-meta-item__label">Статус</span>
                    <span className="part-meta-item__value">
                      <StatusBadge resource="vehicle-parts" isDeleted={p.isDeleted} />
                    </span>
                  </div>
                  <div className="part-meta-item">
                    <span className="part-meta-item__label">Создан</span>
                    <span className="part-meta-item__value">{formatDateTime(p.createdDateTimeUtc)}</span>
                  </div>
                  <div className="part-meta-item">
                    <span className="part-meta-item__label">Обновлён</span>
                    <span className="part-meta-item__value">{formatDateTime(p.updatedDateTimeUtc)}</span>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {dialog?.type === 'oem' ? <PartOemForm part={p} onClose={() => setDialog(null)} /> : null}
          {dialog?.type === 'compat' ? <PartCompatibilityForm part={p} onClose={() => setDialog(null)} /> : null}
        </>
      ) : null}
    </div>
  )
}
