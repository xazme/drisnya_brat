import { useState } from 'react'

import { usePageTitle, useParams, useRouter } from '../../../core/router/routing'
import { useBrand, useBrandModel, useGenerationBodies, useModelGeneration } from '../api/queries'
import type { GenerationBodyLookup, ModelGenerationLookup } from '../api/types'
import { BodyForm } from '../components/forms/BodyForm'
import { GenerationForm } from '../components/forms/GenerationForm'
import { DeleteButton } from '../../../catalog/components/DeleteButton'
import { Badge } from '../../../components/ui/Badge'
import { BodiesTable } from '../components/tables/BodiesTable'
import { Button } from '../../../components/ui/Button'
import { ErrorBlock } from '../../../components/ui/Alert'
import { PageHeader } from '../../../components/ui/PageHeader'
import type { Crumb } from '../../../components/ui/Breadcrumbs'
import { StatusBadge } from '../components/StatusBadge'
import { useEntityActions } from '../components/useEntityActions'
import { formatYears } from '../../../lib/format'
import { paths } from '../paths'

type Dialog =
  | { type: 'generation'; item?: ModelGenerationLookup }
  | { type: 'body'; item?: GenerationBodyLookup }

// Страница поколения: кузова (коды и типы кузовов данного поколения)
export default function GenerationPage() {
  const { generationId } = useParams()
  const { navigate } = useRouter()
  const [dialog, setDialog] = useState<Dialog | null>(null)

  const generation = useModelGeneration(generationId)
  const model = useBrandModel(generation.data?.brandModelId)
  const brand = useBrand(model.data?.carBrandId)
  const bodies = useGenerationBodies({ modelGenerationId: generationId })

  usePageTitle(generation.data?.name ?? 'Поколение')

  const generationActions = useEntityActions('model-generations', {
    onEdit: (item) => setDialog({ type: 'generation', item }),
  })
  const bodyActions = useEntityActions('generation-bodies', { onEdit: (item) => setDialog({ type: 'body', item }) })

  if (generation.error) {
    return <ErrorBlock error={generation.error} onRetry={generation.refetch} title="Не удалось загрузить поколение" />
  }

  const g = generation.data
  const crumbs: Crumb[] = [
    { label: 'Марки автомобилей', to: paths.brands() },
    { label: brand.data?.name ?? 'Марка', to: brand.data ? paths.brand(brand.data.id) : undefined, loading: brand.isPending },
    { label: model.data?.name ?? 'Модель', to: model.data ? paths.model(model.data.id) : undefined, loading: model.isPending },
    { label: g?.name ?? 'Поколение', loading: generation.isPending },
  ]

  return (
    <div className="page">
      <PageHeader
        crumbs={crumbs}
        title={
          g ? (
            <>
              {g.name}
              {g.isRestyling ? <Badge tone="accent">Рестайлинг</Badge> : null}
              <StatusBadge resource="model-generations" isDeleted={g.isDeleted} />
            </>
          ) : (
            <span className="skeleton page-header__title-skel" aria-hidden="true" />
          )
        }
        subtitle={g ? `Годы выпуска: ${formatYears(g.startYear, g.endYear)}` : undefined}
        actions={
          g ? (
            <>
              <Button icon="edit" onClick={() => setDialog({ type: 'generation', item: g })}>
                Изменить
              </Button>
              <DeleteButton item={g} actions={generationActions} />
            </>
          ) : null
        }
      />
      <section className="section">
        <div className="section__head">
          <h2 className="section__title">Кузова поколения</h2>
          <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'body' })}>
            Добавить кузов
          </Button>
        </div>
        <BodiesTable
          items={bodies.data}
          isLoading={bodies.isPending}
          isFetching={bodies.isFetching}
          error={bodies.error}
          onRetry={bodies.refetch}
          actions={bodyActions}
          onOpen={(body) => navigate(paths.body(body.id))}
          onCreate={
            <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'body' })}>
              Добавить кузов
            </Button>
          }
        />
      </section>

      {dialog?.type === 'generation' ? (
        <GenerationForm generation={dialog.item} model={model.data} onClose={() => setDialog(null)} />
      ) : null}
      {dialog?.type === 'body' ? (
        <BodyForm body={dialog.item} generation={g} onClose={() => setDialog(null)} />
      ) : null}
    </div>
  )
}
