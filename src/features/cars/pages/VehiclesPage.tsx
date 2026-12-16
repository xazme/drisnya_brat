import { useState } from 'react'
import { usePageTitle, useSearchParams, useRouter } from '../../../app/routing'
import { useVehicles } from '../api/queries'
import type { VehicleListParams, VehicleLookup } from '../api/types'
import { VehicleForm } from '../components/forms/VehicleForm'
import {
  BodySelect,
  BrandSelect,
  EngineSelect,
  GenerationSelect,
  GearboxSelect,
  ModelSelect,
} from '../components/selects'
import { VehiclesTable } from '../components/tables/VehiclesTable'
import { Button } from '../../../components/ui/Button'
import { Field } from '../../../components/ui/Field'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Pager } from '../../../components/ui/Pager'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Select } from '../../../components/ui/Select'
import { Switch } from '../../../components/ui/Switch'
import { useEntityActions } from '../components/useEntityActions'
import type { EntityActionsApi } from '../components/useEntityActions'
import { enumOptions } from '../api/types'
import type { WheelDrive } from '../api/types'
import { formatCount } from '../../../lib/format'
import { paths } from '../paths'

const PAGE_SIZES = [25, 50, 100]
const FILTER_KEYS = [
  'carBrandId',
  'brandModelId',
  'modelGenerationId',
  'generationBodyId',
  'engineId',
  'gearboxId',
  'wheelDrive',
  'q',
  'deleted',
  'size',
] as const

type FilterKey = (typeof FILTER_KEYS)[number]
type Filters = Record<FilterKey, string>

function readFilters(params: URLSearchParams): Filters {
  const filters = {} as Filters
  for (const key of FILTER_KEYS) filters[key] = params.get(key) ?? ''
  return filters
}

export default function VehiclesPage() {
  usePageTitle('Автомобили')
  const { navigate } = useRouter()
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params)
  const [creating, setCreating] = useState(false)
  const actions = useEntityActions('vehicles')

  const hasFilters = (Object.keys(filters) as FilterKey[]).some((key) => key !== 'size' && filters[key])
  const size = Number(filters.size) || 50
  const query: VehicleListParams = {
    carBrandId: filters.carBrandId || undefined,
    brandModelId: filters.brandModelId || undefined,
    modelGenerationId: filters.modelGenerationId || undefined,
    generationBodyId: filters.generationBodyId || undefined,
    engineId: filters.engineId || undefined,
    gearboxId: filters.gearboxId || undefined,
    wheelDrive: (filters.wheelDrive || undefined) as WheelDrive | undefined,
    q: filters.q || undefined,
    includeDeleted: filters.deleted === '1',
    size,
  }
  const reset = () => setParams(Object.fromEntries(FILTER_KEYS.map((key) => [key, ''])))

  return (
    <div className="page">
      <PageHeader
        title="Автомобили"
        subtitle="Каталог автомобилей: марка, модель, поколение, кузов, руль, двигатель, КПП и привод"
        actions={
          <Button variant="primary" icon="plus" onClick={() => setCreating(true)}>
            Добавить автомобиль
          </Button>
        }
      />
      <div className="filters filters--wide">
        <Field label="Марка">
          <BrandSelect
            scope="all"
            value={filters.carBrandId}
            onChange={(event) =>
              setParams({
                carBrandId: event.target.value,
                brandModelId: '',
                modelGenerationId: '',
                generationBodyId: '',
              })
            }
          />
        </Field>
        <Field label="Модель">
          <ModelSelect
            scope="all"
            carBrandId={filters.carBrandId || undefined}
            value={filters.brandModelId}
            onChange={(event) =>
              setParams({ brandModelId: event.target.value, modelGenerationId: '', generationBodyId: '' })
            }
          />
        </Field>
        <Field label="Поколение">
          <GenerationSelect
            scope="all"
            brandModelId={filters.brandModelId || undefined}
            value={filters.modelGenerationId}
            onChange={(event) => setParams({ modelGenerationId: event.target.value, generationBodyId: '' })}
          />
        </Field>
        <Field label="Кузов">
          <BodySelect
            scope="all"
            modelGenerationId={filters.modelGenerationId || undefined}
            value={filters.generationBodyId}
            onChange={(event) => setParams({ generationBodyId: event.target.value })}
          />
        </Field>
        <Field label="Двигатель">
          <EngineSelect scope="all" value={filters.engineId} onChange={(event) => setParams({ engineId: event.target.value })} />
        </Field>
        <Field label="КПП">
          <GearboxSelect scope="all" value={filters.gearboxId} onChange={(event) => setParams({ gearboxId: event.target.value })} />
        </Field>
        <Field label="Привод">
          <Select
            options={enumOptions('wheelDrive')}
            placeholder="Любой"
            value={filters.wheelDrive}
            onChange={(event) => setParams({ wheelDrive: event.target.value })}
          />
        </Field>
        <Field label="Поиск">
          <SearchInput
            className="search--block"
            value={filters.q}
            onChange={(value) => setParams({ q: value })}
            placeholder="Например, Camry или XV70…"
          />
        </Field>
        <div className="filters__actions">
          <Switch
            label="Показывать удалённые"
            checked={filters.deleted === '1'}
            onChange={(event) => setParams({ deleted: event.target.checked ? '1' : '' })}
          />
          <div className="inline">
            {/* Кнопка всегда на месте (заблокирована без фильтров), чтобы селект размера не прыгал */}
            <Button variant="ghost" size="sm" icon="close" disabled={!hasFilters} onClick={reset}>
              Сбросить фильтры
            </Button>
            <Select
              className="filters__size"
              aria-label="Записей на страницу"
              options={PAGE_SIZES.map((value) => ({ value: String(value), label: `${value} на страницу` }))}
              value={String(size)}
              onChange={(event) => setParams({ size: event.target.value })}
            />
          </div>
        </div>
      </div>

      {/* key сбрасывает стек курсоров при смене фильтров */}
      <VehiclesSection
        key={JSON.stringify(query)}
        query={query}
        actions={actions}
        onOpen={(vehicle) => navigate(paths.vehicle(vehicle.id))}
      />

      {creating ? (
        <VehicleForm
          defaults={{ carBrandId: filters.carBrandId, engineId: filters.engineId, gearboxId: filters.gearboxId }}
          onClose={() => setCreating(false)}
          onCreated={() => setCreating(false)}
          successAction={(created) => ({ label: 'Открыть', onClick: () => navigate(paths.vehicle(created.id)) })}
        />
      ) : null}
    </div>
  )
}

interface VehiclesSectionProps {
  query: VehicleListParams
  actions: EntityActionsApi<'vehicles'>
  onOpen: (vehicle: VehicleLookup) => void
}

// Курсорная навигация API не возвращает предыдущий курсор — храним стек сами,
// чтобы «Назад» возвращал на просмотренную страницу
function VehiclesSection({ query, actions, onOpen }: VehiclesSectionProps) {
  const [cursors, setCursors] = useState<(string | undefined)[]>([undefined])
  const cursor = cursors[cursors.length - 1]
  const { data, isPending, isFetching, isPlaceholderData, error, refetch } = useVehicles({ ...query, cursor })
  const page = cursors.length
  const hasNext = Boolean(data?.hasNext && data.nextCursor)
  const summary = data
    ? data.items.length > 0
      ? `${formatCount(data.items.length, ['автомобиль', 'автомобиля', 'автомобилей'])} на странице`
      : 'На этой странице ничего нет'
    : undefined

  return (
    <>
      <VehiclesTable
        items={data?.items}
        isLoading={isPending}
        isFetching={isFetching}
        error={error}
        onRetry={refetch}
        actions={actions}
        onOpen={onOpen}
      />
      <Pager
        page={page}
        canPrev={page > 1}
        canNext={hasNext}
        isPending={isPlaceholderData}
        onPrev={() => setCursors((stack) => stack.slice(0, -1))}
        onNext={() => setCursors((stack) => [...stack, data?.nextCursor ?? undefined])}
        summary={summary}
      />
    </>
  )
}
