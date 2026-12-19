import { useState } from 'react'

import { usePageTitle, useParams, useRouter } from '../../../core/router/routing'
import { useBrand, useBrandModel, useModelGenerations } from '../api/queries'
import type { BrandModelLookup, ModelGenerationLookup } from '../api/types'
import { ModelForm } from '../components/forms/ModelForm'
import { GenerationForm } from '../components/forms/GenerationForm'
import { DeleteButton } from '../../../catalog/components/DeleteButton'
import { StatusBadge } from '../components/StatusBadge'
import { GenerationsTable } from '../components/tables/GenerationsTable'
import { Button } from '../../../components/ui/Button'
import { ErrorBlock } from '../../../components/ui/Alert'
import { PageHeader } from '../../../components/ui/PageHeader'
import type { Crumb } from '../../../components/ui/Breadcrumbs'
import { useEntityActions } from '../components/useEntityActions'
import { paths } from '../paths'

type Dialog = { type: 'model'; item?: BrandModelLookup } | { type: 'generation'; item?: ModelGenerationLookup }

// Страница модели: поколения (версии модельного ряда с годами выпуска)
export default function ModelPage() {
  const { modelId } = useParams()
  const { navigate } = useRouter()
  const [dialog, setDialog] = useState<Dialog | null>(null)

  // Модель и её марка: марка берётся из кэша списков мгновенно, поэтому цепочки
  // последовательных запросов при переходе из таблицы не возникает
  const model = useBrandModel(modelId)
  const brand = useBrand(model.data?.carBrandId)
  const generations = useModelGenerations({ brandModelId: modelId })

  usePageTitle(model.data?.name ?? 'Модель')

  const modelActions = useEntityActions('brand-models', { onEdit: (item) => setDialog({ type: 'model', item }) })
  const generationActions = useEntityActions('model-generations', {
    onEdit: (item) => setDialog({ type: 'generation', item }),
  })

  if (model.error) {
    return <ErrorBlock error={model.error} onRetry={model.refetch} title="Не удалось загрузить модель" />
  }

  const crumbs: Crumb[] = [
    { label: 'Марки автомобилей', to: paths.brands() },
    { label: brand.data?.name ?? 'Марка', to: brand.data ? paths.brand(brand.data.id) : undefined, loading: brand.isPending },
    { label: model.data?.name ?? 'Модель', loading: model.isPending },
  ]

  return (
    <div className="page">
      <PageHeader
        crumbs={crumbs}
        title={
          model.data ? (
            <>
              {model.data.name}
              <StatusBadge resource="brand-models" isDeleted={model.data.isDeleted} />
            </>
          ) : (
            <span className="skeleton page-header__title-skel" aria-hidden="true" />
          )
        }
        subtitle="Поколения модели: название, годы выпуска и признак рестайлинга"
        actions={
          model.data ? (
            <>
              <Button icon="edit" onClick={() => setDialog({ type: 'model', item: model.data })}>
                Переименовать
              </Button>
              <DeleteButton item={model.data} actions={modelActions} />
            </>
          ) : null
        }
      />
      <section className="section">
        <div className="section__head">
          <h2 className="section__title">Поколения</h2>
          <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'generation' })}>
            Добавить поколение
          </Button>
        </div>
        <GenerationsTable
          items={generations.data}
          isLoading={generations.isPending}
          isFetching={generations.isFetching}
          error={generations.error}
          onRetry={generations.refetch}
          actions={generationActions}
          onOpen={(generation) => navigate(paths.generation(generation.id))}
          onCreate={
            <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'generation' })}>
              Добавить поколение
            </Button>
          }
        />
      </section>

      {dialog?.type === 'model' ? <ModelForm model={dialog.item} brand={brand.data} onClose={() => setDialog(null)} /> : null}
      {dialog?.type === 'generation' ? (
        <GenerationForm generation={dialog.item} model={model.data} onClose={() => setDialog(null)} />
      ) : null}
    </div>
  )
}
