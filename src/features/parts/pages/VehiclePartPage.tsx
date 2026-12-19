import { useState } from 'react'
import { Link } from '../../../core/router/Router'
import { usePageTitle, useParams, useRouter } from '../../../core/router/routing'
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
import { DeleteButton } from '../../../catalog/components/DeleteButton'
import { StatusBadge } from '../components/StatusBadge'
import { PartCompatibilitiesTable } from '../components/tables/PartCompatibilitiesTable'
import { PartOemsTable } from '../components/tables/PartOemsTable'
import { useEntityActions } from '../components/useEntityActions'
import { Button } from '../../../components/ui/Button'
import { Code } from '../../../components/ui/Badge'
import { DetailList, DetailRow } from '../../../components/ui/DetailList'
import { ErrorBlock } from '../../../components/ui/Alert'
import { PageHeader } from '../../../components/ui/PageHeader'
import type { Crumb } from '../../../components/ui/Breadcrumbs'
import { DASH, formatDateTime } from '../../../lib/format'
import { paths } from '../paths'

type Dialog = { type: 'oem' } | { type: 'compat' } | null

// Карточка запчасти: OEM-номера, совместимые автомобили и служебные данные.
// Изменить саму запчасть нельзя (API не предоставляет операций) — только удалить или восстановить
export default function VehiclePartPage() {
  const { partId } = useParams()
  const { navigate } = useRouter()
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
    { label: p?.partName ?? 'Запчасть', loading: part.isPending },
  ]

  return (
    <div className="page">
      <PageHeader
        crumbs={crumbs}
        title={
          p ? (
            <>
              {p.partName}
              <StatusBadge resource="vehicle-parts" isDeleted={p.isDeleted} />
            </>
          ) : (
            <span className="skeleton page-header__title-skel" aria-hidden="true" />
          )
        }
        subtitle={p ? `Префикс артикула: ${p.articlePrefix}` : undefined}
        actions={
          p ? (
            <>
              <Button icon="wrench" onClick={() => navigate(paths.vehicleParts({ partNameId: p.partNameId }))}>
                Запчасти этого названия
              </Button>
              <DeleteButton item={p} actions={actions} />
            </>
          ) : null
        }
      />

      {part.isPending && !p ? (
        <div className="card card__body">
          <span className="skeleton" style={{ display: 'block', height: 160 }} aria-hidden="true" />
        </div>
      ) : null}

      {p ? (
        <>
          <div className="stack">
            <section className="section">
              <div className="section__head">
                <h2 className="section__title">OEM-номера</h2>
                <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'oem' })}>
                  Привязать OEM-номер
                </Button>
              </div>
              <PartOemsTable
                items={p.oems}
                isFetching={part.isFetching}
                onRemove={(oem) => oemDelete.mutate({ id: oem.vehiclePartOemId, label: oem.oem })}
                onRecover={(oem) => oemRecover.mutate({ id: oem.vehiclePartOemId, label: oem.oem })}
                isPending={(linkId) =>
                  (oemDelete.isPending && oemDelete.variables?.id === linkId) ||
                  (oemRecover.isPending && oemRecover.variables?.id === linkId)
                }
                onCreate={
                  <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'oem' })}>
                    Привязать OEM-номер
                  </Button>
                }
              />
              <p className="faint">
                Все OEM-номера по всем запчастям — в разделе <Link to={paths.oems()}>OEM-номера</Link>.
              </p>
            </section>

            <section className="section">
              <div className="section__head">
                <h2 className="section__title">Совместимые автомобили</h2>
                <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'compat' })}>
                  Добавить автомобиль
                </Button>
              </div>
              <PartCompatibilitiesTable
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
                onCreate={
                  <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'compat' })}>
                    Добавить автомобиль
                  </Button>
                }
              />
              <p className="faint">Совместимые запчасти также показаны в карточке автомобиля.</p>
            </section>

            <section className="card" aria-labelledby="part-meta">
              <div className="card__header">
                <h2 className="card__title" id="part-meta">
                  Служебные данные
                </h2>
              </div>
              <div className="card__body">
                <DetailList>
                  <DetailRow label="Название">
                    <Link to={paths.partNames({ q: p.partName })}>{p.partName || DASH}</Link>
                  </DetailRow>
                  <DetailRow label="Префикс артикула">
                    <span className="mono">{p.articlePrefix}</span>
                  </DetailRow>
                  <DetailRow label="Идентификатор">
                    <Code>{p.id}</Code>
                  </DetailRow>
                  <DetailRow label="Статус">
                    <StatusBadge resource="vehicle-parts" isDeleted={p.isDeleted} />
                  </DetailRow>
                  <DetailRow label="Создан">{formatDateTime(p.createdDateTimeUtc)}</DetailRow>
                  <DetailRow label="Обновлён">{formatDateTime(p.updatedDateTimeUtc)}</DetailRow>
                </DetailList>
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
