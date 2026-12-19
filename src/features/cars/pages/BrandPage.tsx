import { useState } from 'react'
import { Link } from '../../../core/router/Router'
import { usePageTitle, useParams, useRouter, useSearchParams } from '../../../core/router/routing'
import { useBrand, useBrandModels, useEngines, useGearboxes } from '../api/queries'
import type { BrandModelLookup, CarBrandLookup, EngineLookup, GearboxLookup } from '../api/types'
import { BrandForm } from '../components/forms/BrandForm'
import { EngineForm } from '../components/forms/EngineForm'
import { GearboxForm } from '../components/forms/GearboxForm'
import { ModelForm } from '../components/forms/ModelForm'
import { DeleteButton } from '../../../catalog/components/DeleteButton'
import { StatusBadge } from '../components/StatusBadge'
import { EnginesTable } from '../components/tables/EnginesTable'
import { GearboxesTable } from '../components/tables/GearboxesTable'
import { ModelsTable } from '../components/tables/ModelsTable'
import { Button } from '../../../components/ui/Button'
import { ErrorBlock } from '../../../components/ui/Alert'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Tabs } from '../../../components/ui/Tabs'
import type { TabItem } from '../../../components/ui/Tabs'
import { useEntityActions } from '../components/useEntityActions'
import { paths } from '../paths'
import type { BrandTab } from '../paths'

const TAB_LABELS: Record<BrandTab, string> = { models: 'Модели', engines: 'Двигатели', gearboxes: 'Коробки передач' }

type Dialog =
  | { type: 'brand'; item?: CarBrandLookup }
  | { type: 'model'; item?: BrandModelLookup }
  | { type: 'engine'; item?: EngineLookup }
  | { type: 'gearbox'; item?: GearboxLookup }

function isBrandTab(value: string | null): value is BrandTab {
  return value === 'models' || value === 'engines' || value === 'gearboxes'
}

// Страница марки: модели (иерархия кузов→автомобиль) и агрегаты этой марки
export default function BrandPage() {
  const { brandId } = useParams()
  const { navigate } = useRouter()
  const [params] = useSearchParams()
  const tabParam = params.get('tab')
  const tab: BrandTab = isBrandTab(tabParam) ? tabParam : 'models'
  const [dialog, setDialog] = useState<Dialog | null>(null)

  const brand = useBrand(brandId)
  const models = useBrandModels({ carBrandId: brandId })
  const engines = useEngines({ carBrandId: brandId })
  const gearboxes = useGearboxes({ carBrandId: brandId })

  usePageTitle(brand.data?.name ?? 'Марка')

  const brandActions = useEntityActions('car-brands', { onEdit: (item) => setDialog({ type: 'brand', item }) })
  const modelActions = useEntityActions('brand-models', { onEdit: (item) => setDialog({ type: 'model', item }) })
  const engineActions = useEntityActions('engines', { onEdit: (item) => setDialog({ type: 'engine', item }) })
  const gearboxActions = useEntityActions('gearboxes', { onEdit: (item) => setDialog({ type: 'gearbox', item }) })

  if (brand.error) {
    return <ErrorBlock error={brand.error} onRetry={brand.refetch} title="Не удалось загрузить марку" />
  }

  const name = brand.data?.name
  const crumbs = [{ label: 'Марки автомобилей', to: paths.brands() }, { label: name ?? 'Марка', loading: brand.isPending }]

  const tabs: TabItem[] = [
    { to: paths.brand(brandId ?? '', 'models'), label: TAB_LABELS.models, count: models.data?.length, active: tab === 'models' },
    { to: paths.brand(brandId ?? '', 'engines'), label: TAB_LABELS.engines, count: engines.data?.length, active: tab === 'engines' },
    { to: paths.brand(brandId ?? '', 'gearboxes'), label: TAB_LABELS.gearboxes, count: gearboxes.data?.length, active: tab === 'gearboxes' },
  ]

  return (
    <div className="page">
      <PageHeader
        crumbs={crumbs}
        title={
          brand.data ? (
            <>
              {brand.data.name}
              <StatusBadge resource="car-brands" isDeleted={brand.data.isDeleted} />
            </>
          ) : (
            <span className="skeleton page-header__title-skel" aria-hidden="true" />
          )
        }
        subtitle={brand.data?.isDeleted ? 'Марка удалена — её объекты нельзя использовать в новых записях до восстановления.' : undefined}
        actions={
          brand.data ? (
            <>
              <Button icon="edit" onClick={() => setDialog({ type: 'brand', item: brand.data })}>
                Переименовать
              </Button>
              <DeleteButton item={brand.data} actions={brandActions} />
            </>
          ) : null
        }
      />
      <Tabs items={tabs} label="Разделы марки" />

      {tab === 'models' ? (
        <section className="section">
          <div className="section__head">
            <h2 className="section__title">Модели марки</h2>
            <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'model' })}>
              Добавить модель
            </Button>
          </div>
          <ModelsTable
            items={models.data}
            isLoading={models.isPending}
            isFetching={models.isFetching}
            error={models.error}
            onRetry={models.refetch}
            actions={modelActions}
            onOpen={(model) => navigate(paths.model(model.id))}
            onCreate={
              <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'model' })}>
                Добавить модель
              </Button>
            }
          />
        </section>
      ) : null}

      {tab === 'engines' ? (
        <section className="section">
          <div className="section__head">
            <h2 className="section__title">Двигатели марки</h2>
            <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'engine' })}>
              Добавить двигатель
            </Button>
          </div>
          <EnginesTable
            items={engines.data}
            isLoading={engines.isPending}
            isFetching={engines.isFetching}
            error={engines.error}
            onRetry={engines.refetch}
            actions={engineActions}
            onCreate={
              <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'engine' })}>
                Добавить двигатель
              </Button>
            }
          />
          <p className="faint">
            Все двигатели по всем маркам — в разделе <Link to={paths.engines()}>Двигатели</Link>.
          </p>
        </section>
      ) : null}

      {tab === 'gearboxes' ? (
        <section className="section">
          <div className="section__head">
            <h2 className="section__title">Коробки передач марки</h2>
            <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'gearbox' })}>
              Добавить КПП
            </Button>
          </div>
          <GearboxesTable
            items={gearboxes.data}
            isLoading={gearboxes.isPending}
            isFetching={gearboxes.isFetching}
            error={gearboxes.error}
            onRetry={gearboxes.refetch}
            actions={gearboxActions}
            onCreate={
              <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({ type: 'gearbox' })}>
                Добавить КПП
              </Button>
            }
          />
          <p className="faint">
            Все коробки по всем маркам — в разделе <Link to={paths.gearboxes()}>Коробки передач</Link>.
          </p>
        </section>
      ) : null}

      {dialog?.type === 'brand' ? <BrandForm brand={dialog.item} onClose={() => setDialog(null)} /> : null}
      {dialog?.type === 'model' ? <ModelForm model={dialog.item} brand={brand.data} onClose={() => setDialog(null)} /> : null}
      {dialog?.type === 'engine' ? <EngineForm engine={dialog.item} brand={brand.data} onClose={() => setDialog(null)} /> : null}
      {dialog?.type === 'gearbox' ? <GearboxForm gearbox={dialog.item} brand={brand.data} onClose={() => setDialog(null)} /> : null}
    </div>
  )
}
