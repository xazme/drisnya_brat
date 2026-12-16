import { useMemo, useState } from 'react'
import { usePageTitle, useSearchParams } from '../../../app/routing'
import { useBrands, useEngines } from '../api/queries'
import type { EngineLookup } from '../api/types'
import { EngineForm } from '../components/forms/EngineForm'
import { BrandSelect } from '../components/selects'
import { EnginesTable } from '../components/tables/EnginesTable'
import { Button } from '../../../components/ui/Button'
import { Field } from '../../../components/ui/Field'
import { PageHeader } from '../../../components/ui/PageHeader'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Switch } from '../../../components/ui/Switch'
import { useEntityActions } from '../components/useEntityActions'

// Все двигатели каталога с фильтрами по марке и коду
export default function EnginesPage() {
  usePageTitle('Двигатели')
  const [params, setParams] = useSearchParams()
  const carBrandId = params.get('carBrandId') ?? ''
  const q = params.get('q') ?? ''
  const includeDeleted = params.get('deleted') === '1'
  const [dialog, setDialog] = useState<{ item?: EngineLookup } | null>(null)
  const hasFilters = Boolean(carBrandId || q || includeDeleted)

  const brands = useBrands({ includeDeleted: true })
  const engines = useEngines({ carBrandId: carBrandId || undefined, prefix: q || undefined, includeDeleted })
  const actions = useEntityActions('engines', { onEdit: (item) => setDialog({ item }) })

  const brandById = useMemo(() => new Map((brands.data ?? []).map((brand) => [brand.id, brand])), [brands.data])
  const editBrand = dialog?.item ? brandById.get(dialog.item.carBrandId) : undefined

  return (
    <div className="page">
      <PageHeader
        title="Двигатели"
        subtitle="Справочник двигателей по маркам: код, объём, топливо и система впрыска"
        actions={
          <Button variant="primary" icon="plus" onClick={() => setDialog({})}>
            Добавить двигатель
          </Button>
        }
      />
      <div className="filters">
        <Field label="Марка">
          <BrandSelect scope="all" value={carBrandId} onChange={(event) => setParams({ carBrandId: event.target.value })} />
        </Field>
        <Field label="Код двигателя">
          <SearchInput
            className="search--block"
            value={q}
            onChange={(value) => setParams({ q: value })}
            placeholder="Начало кода, например 2AR…"
            label="Поиск по коду двигателя"
          />
        </Field>
        <Field label="Удалённые">
          <Switch
            label="Показывать удалённые"
            checked={includeDeleted}
            onChange={(event) => setParams({ deleted: event.target.checked ? '1' : '' })}
          />
        </Field>
        <Field label="Фильтры">
          <Button block icon="close" disabled={!hasFilters} onClick={() => setParams({ carBrandId: '', q: '', deleted: '' })}>
            Сбросить
          </Button>
        </Field>
      </div>
      <EnginesTable
        showBrand={!carBrandId}
        items={engines.data}
        isLoading={engines.isPending}
        isFetching={engines.isFetching}
        error={engines.error}
        onRetry={engines.refetch}
        actions={actions}
        onCreate={
          <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({})}>
            Добавить двигатель
          </Button>
        }
      />
      {dialog ? <EngineForm engine={dialog.item} brand={editBrand} onClose={() => setDialog(null)} /> : null}
    </div>
  )
}
