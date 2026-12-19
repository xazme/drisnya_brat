import { useState } from 'react'
import { Link } from '../../../core/router/Router'
import { usePageTitle, useParams, useRouter } from '../../../core/router/routing'
import {
  useBrand,
  useBrandModel,
  useGenerationBody,
  useModelGeneration,
  useVehicleSpecs,
  useVehicles,
} from '../api/queries'
import type { GenerationBodyLookup, VehicleSpecLookup } from '../api/types'
import { BodyForm } from '../components/forms/BodyForm'
import { SpecForm } from '../components/forms/SpecForm'
import { DeleteButton } from '../../../catalog/components/DeleteButton'
import { EnumText } from '../../../domain/vehicle/components/EnumText'
import { StatusBadge } from '../components/StatusBadge'
import { SpecsTable } from '../components/tables/SpecsTable'
import { VehiclesTable } from '../components/tables/VehiclesTable'
import { useEntityActions } from '../components/useEntityActions'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { ErrorBlock } from '../../../components/ui/Alert'
import { PageHeader } from '../../../components/ui/PageHeader'
import type { Crumb } from '../../../components/ui/Breadcrumbs'
import { paths } from '../paths'

const PREVIEW_SIZE = 10

type Dialog = { type: 'body'; item?: GenerationBodyLookup } | { type: 'spec'; item?: VehicleSpecLookup }

// Страница кузова: спецификации (кузов + положение руля) и автомобили этого кузова
export default function BodyPage() {
  const { bodyId } = useParams()
  const { navigate } = useRouter()
  const [dialog, setDialog] = useState<Dialog | null>(null)

  const body = useGenerationBody(bodyId)
  const generation = useModelGeneration(body.data?.modelGenerationId)
  const model = useBrandModel(generation.data?.brandModelId)
  const brand = useBrand(model.data?.carBrandId)
  const specs = useVehicleSpecs({ generationBodyId: bodyId })
  const vehicles = useVehicles({ generationBodyId: bodyId, size: PREVIEW_SIZE })

  usePageTitle(body.data ? `Кузов ${body.data.code}` : 'Кузов')

  const bodyActions = useEntityActions('generation-bodies', { onEdit: (item) => setDialog({ type: 'body', item }) })
  const specActions = useEntityActions('vehicle-specs', { onEdit: (item) => setDialog({ type: 'spec', item }) })
  const vehicleActions = useEntityActions('vehicles')

  if (body.error) {
    return <ErrorBlock error={body.error} onRetry={body.refetch} title="Не удалось загрузить кузов" />
  }

  const b = body.data
  const crumbs: Crumb[] = [
    { label: 'Марки автомобилей', to: paths.brands() },
    { label: brand.data?.name ?? 'Марка', to: brand.data ? paths.brand(brand.data.id) : undefined, loading: brand.isPending },
    { label: model.data?.name ?? 'Модель', to: model.data ? paths.model(model.data.id) : undefined, loading: model.isPending },
    {
      label: generation.data?.name ?? 'Поколение',
      to: generation.data ? paths.generation(generation.data.id) : undefined,
      loading: generation.isPending,
    },
    { label: b?.code ?? 'Кузов', loading: body.isPending },
  ]

  return (
    <div className="page">
      <PageHeader
        crumbs={crumbs}
        title={
          b ? (
            <>
              <span className="mono">{b.code}</span>
              <Badge tone="neutral">
                <EnumText kind="bodyType" value={b.bodyType} />
              </Badge>
              <StatusBadge resource="generation-bodies" isDeleted={b.isDeleted} />
            </>
          ) : (
            <span className="skeleton page-header__title-skel" aria-hidden="true" />
          )
        }
        subtitle="Кузов поколения. К нему привязываются спецификации — кузов с положением руля"
        actions={
          b ? (
            <>
              <Button icon="edit" onClick={() => setDialog({ type: 'body', item: b })}>
                Изменить
              </Button>
              <DeleteButton item={b} actions={bodyActions} />
            </>
          ) : null
        }
      />

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">Спецификации</h2>
          <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'spec' })}>
            Добавить спецификацию
          </Button>
        </div>
        <SpecsTable
          items={specs.data}
          isLoading={specs.isPending}
          isFetching={specs.isFetching}
          error={specs.error}
          onRetry={specs.refetch}
          actions={specActions}
          onCreate={
            <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'spec' })}>
              Добавить спецификацию
            </Button>
          }
        />
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">Автомобили этого кузова</h2>
          <Link to={paths.vehicles({ generationBodyId: bodyId })} className="btn btn--secondary btn--sm">
            Все автомобили кузова
          </Link>
        </div>
        <VehiclesTable
          compact
          items={vehicles.data?.items}
          isLoading={vehicles.isPending}
          isFetching={vehicles.isFetching}
          error={vehicles.error}
          onRetry={vehicles.refetch}
          actions={vehicleActions}
          onOpen={(vehicle) => navigate(paths.vehicle(vehicle.id))}
        />
      </section>

      {dialog?.type === 'body' ? (
        <BodyForm body={dialog.item} generation={generation.data} onClose={() => setDialog(null)} />
      ) : null}
      {dialog?.type === 'spec' ? <SpecForm spec={dialog.item} body={b} onClose={() => setDialog(null)} /> : null}
    </div>
  )
}
