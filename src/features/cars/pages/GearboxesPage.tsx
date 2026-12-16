import { useMemo, useState } from 'react'
import { usePageTitle, useSearchParams } from '../../../app/routing'
import { useBrands, useGearboxes } from '../api/queries'
import type { GearboxLookup } from '../api/types'
import { GearboxForm } from '../components/forms/GearboxForm'
import { BrandSelect } from '../components/selects'
import { GearboxesTable } from '../components/tables/GearboxesTable'
import { Button } from '../../../components/ui/Button'
import { Field } from '../../../components/ui/Field'
import { PageHeader } from '../../../components/ui/PageHeader'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Switch } from '../../../components/ui/Switch'
import { useEntityActions } from '../components/useEntityActions'

// Все коробки передач каталога с фильтрами по марке и коду
export default function GearboxesPage() {
  usePageTitle('Коробки передач')
  const [params, setParams] = useSearchParams()
  const carBrandId = params.get('carBrandId') ?? ''
  const q = params.get('q') ?? ''
  const includeDeleted = params.get('deleted') === '1'
  const [dialog, setDialog] = useState<{ item?: GearboxLookup } | null>(null)
  const hasFilters = Boolean(carBrandId || q || includeDeleted)

  const brands = useBrands({ includeDeleted: true })
  const gearboxes = useGearboxes({ carBrandId: carBrandId || undefined, prefix: q || undefined, includeDeleted })
  const actions = useEntityActions('gearboxes', { onEdit: (item) => setDialog({ item }) })

  const brandById = useMemo(() => new Map((brands.data ?? []).map((brand) => [brand.id, brand])), [brands.data])
  const editBrand = dialog?.item ? brandById.get(dialog.item.carBrandId) : undefined

  return (
    <div className="page">
      <PageHeader
        title="Коробки передач"
        subtitle="Справочник КПП по маркам: код, тип и число ступеней"
        actions={
          <Button variant="primary" icon="plus" onClick={() => setDialog({})}>
            Добавить КПП
          </Button>
        }
      />
      <div className="filters">
        <Field label="Марка">
          <BrandSelect scope="all" value={carBrandId} onChange={(event) => setParams({ carBrandId: event.target.value })} />
        </Field>
        <Field label="Код коробки">
          <SearchInput
            className="search--block"
            value={q}
            onChange={(value) => setParams({ q: value })}
            placeholder="Начало кода, например U760…"
            label="Поиск по коду коробки"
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
      <GearboxesTable
        showBrand={!carBrandId}
        items={gearboxes.data}
        isLoading={gearboxes.isPending}
        isFetching={gearboxes.isFetching}
        error={gearboxes.error}
        onRetry={gearboxes.refetch}
        actions={actions}
        onCreate={
          <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({})}>
            Добавить КПП
          </Button>
        }
      />
      {dialog ? <GearboxForm gearbox={dialog.item} brand={editBrand} onClose={() => setDialog(null)} /> : null}
    </div>
  )
}
