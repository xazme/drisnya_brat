import { useMemo } from 'react'
import { Select } from '../../../components/ui/Select'
import type { SelectOption, SelectOptionGroup, SelectProps } from '../../../components/ui/Select'
import {
  useBrandModels,
  useBrands,
  useEngines,
  useGearboxes,
  useGenerationBodies,
  useModelGenerations,
  usePowerTrains,
  useVehicleSpecs,
} from '../api/queries'
import { enumLabel } from '../api/types'
import { formatCapacity, formatYears } from '../../../lib/format'

// scope: 'active' — только действующие (для форм), 'all' — включая удалённые (для фильтры)
export type LookupScope = 'active' | 'all'

const SCOPE_PARAMS: Record<LookupScope, { includeDeleted: boolean }> = {
  active: { includeDeleted: false },
  all: { includeDeleted: true },
}

const byLabel =
  <L,>(labelOf: (item: L) => string) =>
  (a: L, b: L): number =>
    labelOf(a).localeCompare(labelOf(b), 'ru', { numeric: true })

// Группирует варианты по марке; если марка выбрана — возвращает плоский список
function groupByBrand<L extends { id: string }>(
  items: readonly L[],
  { brands, brandId, brandOf, labelOf }: {
    brands: readonly { id: string; name: string }[] | undefined
    brandId: string | undefined
    brandOf: (item: L) => string | undefined
    labelOf: (item: L) => string
  },
): (SelectOption | SelectOptionGroup)[] {
  const brandNames = new Map((brands ?? []).map((brand) => [brand.id, brand.name]))
  const filtered = brandId ? items.filter((item) => brandOf(item) === brandId) : items
  const toOption = (item: L): SelectOption => ({ value: item.id, label: labelOf(item) })
  if (brandId) return filtered.toSorted(byLabel(labelOf)).map(toOption)

  const groups = new Map<string, L[]>()
  for (const item of filtered) {
    const name = brandNames.get(brandOf(item) ?? '') ?? 'Без марки'
    const group = groups.get(name)
    if (group) group.push(item)
    else groups.set(name, [item])
  }
  return [...groups.entries()]
    .toSorted(([a], [b]) => a.localeCompare(b, 'ru'))
    .map(([label, list]): SelectOptionGroup => ({ label, options: list.toSorted(byLabel(labelOf)).map(toOption) }))
}

interface LookupSelectProps extends Omit<SelectProps, 'options'> {
  scope?: LookupScope
}

export function BrandSelect({ scope = 'active', value, onChange, placeholder, ...rest }: LookupSelectProps) {
  const { data, isPending } = useBrands(SCOPE_PARAMS[scope])
  const options = useMemo<SelectOption[]>(
    () =>
      (data ?? []).map((brand) => ({
        value: brand.id,
        label: brand.isDeleted ? `${brand.name} (удалена)` : brand.name,
      })),
    [data],
  )
  return (
    <Select
      options={options}
      placeholder={placeholder ?? (scope === 'active' ? 'Выберите марку…' : 'Все марки')}
      value={value}
      onChange={onChange}
      loading={isPending}
      {...rest}
    />
  )
}

export function ModelSelect({
  scope = 'active',
  carBrandId,
  value,
  onChange,
  placeholder,
  ...rest
}: LookupSelectProps & { carBrandId?: string }) {
  const { data, isPending } = useBrandModels({ carBrandId, ...SCOPE_PARAMS[scope] })
  const options = useMemo<SelectOption[]>(
    () =>
      (data ?? []).map((model) => ({
        value: model.id,
        label: model.isDeleted ? `${model.name} (удалена)` : model.name,
      })),
    [data],
  )
  return (
    <Select
      options={options}
      placeholder={
        carBrandId
          ? placeholder ?? (scope === 'active' ? 'Выберите модель…' : 'Все модели')
          : 'Сначала выберите марку'
      }
      value={value}
      onChange={onChange}
      loading={Boolean(carBrandId) && isPending}
      disabled={!carBrandId}
      {...rest}
    />
  )
}

export function GenerationSelect({
  scope = 'active',
  brandModelId,
  value,
  onChange,
  placeholder,
  ...rest
}: LookupSelectProps & { brandModelId?: string }) {
  const { data, isPending } = useModelGenerations({ brandModelId, ...SCOPE_PARAMS[scope] })
  const options = useMemo<SelectOption[]>(
    () =>
      (data ?? []).map((generation) => ({
        value: generation.id,
        label: `${generation.name} · ${formatYears(generation.startYear, generation.endYear)}${generation.isDeleted ? ' (удалено)' : ''}`,
      })),
    [data],
  )
  return (
    <Select
      options={options}
      placeholder={
        brandModelId
          ? placeholder ?? (scope === 'active' ? 'Выберите поколение…' : 'Все поколения')
          : 'Сначала выберите модель'
      }
      value={value}
      onChange={onChange}
      loading={Boolean(brandModelId) && isPending}
      disabled={!brandModelId}
      {...rest}
    />
  )
}

export function BodySelect({
  scope = 'active',
  modelGenerationId,
  value,
  onChange,
  placeholder,
  ...rest
}: LookupSelectProps & { modelGenerationId?: string }) {
  const { data, isPending } = useGenerationBodies({ modelGenerationId, ...SCOPE_PARAMS[scope] })
  const options = useMemo<SelectOption[]>(
    () =>
      (data ?? []).map((body) => ({
        value: body.id,
        label: `${body.code} · ${enumLabel('bodyType', body.bodyType)}${body.isDeleted ? ' (удалён)' : ''}`,
      })),
    [data],
  )
  return (
    <Select
      options={options}
      placeholder={
        modelGenerationId
          ? placeholder ?? (scope === 'active' ? 'Выберите кузов…' : 'Все кузова')
          : 'Сначала выберите поколение'
      }
      value={value}
      onChange={onChange}
      loading={Boolean(modelGenerationId) && isPending}
      disabled={!modelGenerationId}
      {...rest}
    />
  )
}

export function SpecSelect({
  scope = 'active',
  generationBodyId,
  value,
  onChange,
  placeholder,
  ...rest
}: LookupSelectProps & { generationBodyId?: string }) {
  const { data, isPending } = useVehicleSpecs({ generationBodyId, ...SCOPE_PARAMS[scope] })
  const options = useMemo<SelectOption[]>(
    () =>
      (data ?? []).map((spec) => ({
        value: spec.id,
        label: `${enumLabel('wheelPosition', spec.wheelPosition)}${spec.isDeleted ? ' (удалена)' : ''}`,
      })),
    [data],
  )
  return (
    <Select
      options={options}
      placeholder={generationBodyId ? (placeholder ?? 'Выберите спецификацию…') : 'Сначала выберите кузов'}
      value={value}
      onChange={onChange}
      loading={Boolean(generationBodyId) && isPending}
      disabled={!generationBodyId}
      {...rest}
    />
  )
}

export function EngineSelect({
  scope = 'active',
  carBrandId,
  value,
  onChange,
  placeholder,
  ...rest
}: LookupSelectProps & { carBrandId?: string }) {
  const { data: engines, isPending } = useEngines(SCOPE_PARAMS[scope])
  const { data: brands } = useBrands({ includeDeleted: true })
  const options = useMemo(
    () =>
      groupByBrand(engines ?? [], {
        brands,
        brandId: carBrandId,
        brandOf: (engine) => engine.carBrandId,
        labelOf: (engine) =>
          `${engine.code} · ${formatCapacity(engine.capacity)} · ${enumLabel('fuelType', engine.fuelType)}${engine.isDeleted ? ' (удалён)' : ''}`,
      }),
    [engines, brands, carBrandId],
  )
  return (
    <Select
      options={options}
      placeholder={placeholder ?? (scope === 'active' ? 'Выберите двигатель…' : 'Все двигатели')}
      value={value}
      onChange={onChange}
      loading={isPending}
      {...rest}
    />
  )
}

export function GearboxSelect({
  scope = 'active',
  carBrandId,
  value,
  onChange,
  placeholder,
  ...rest
}: LookupSelectProps & { carBrandId?: string }) {
  const { data: gearboxes, isPending } = useGearboxes(SCOPE_PARAMS[scope])
  const { data: brands } = useBrands({ includeDeleted: true })
  const options = useMemo(
    () =>
      groupByBrand(gearboxes ?? [], {
        brands,
        brandId: carBrandId,
        brandOf: (gearbox) => gearbox.carBrandId,
        labelOf: (gearbox) =>
          `${gearbox.code} · ${enumLabel('gearboxType', gearbox.type)} · ${gearbox.stages}\u00a0ст.${gearbox.isDeleted ? ' (удалена)' : ''}`,
      }),
    [gearboxes, brands, carBrandId],
  )
  return (
    <Select
      options={options}
      placeholder={placeholder ?? (scope === 'active' ? 'Выберите КПП…' : 'Все КПП')}
      value={value}
      onChange={onChange}
      loading={isPending}
      {...rest}
    />
  )
}

export function PowerTrainSelect({
  scope = 'active',
  carBrandId,
  engineId,
  gearboxId,
  value,
  onChange,
  placeholder,
  ...rest
}: LookupSelectProps & { carBrandId?: string; engineId?: string; gearboxId?: string }) {
  const { data: powerTrains, isPending } = usePowerTrains({ ...SCOPE_PARAMS[scope], engineId, gearboxId })
  const { data: engines } = useEngines({ includeDeleted: true })
  const { data: gearboxes } = useGearboxes({ includeDeleted: true })
  const { data: brands } = useBrands({ includeDeleted: true })
  const options = useMemo(() => {
    const engineById = new Map((engines ?? []).map((engine) => [engine.id, engine]))
    const gearboxById = new Map((gearboxes ?? []).map((gearbox) => [gearbox.id, gearbox]))
    return groupByBrand(powerTrains ?? [], {
      brands,
      brandId: carBrandId,
      brandOf: (train) => engineById.get(train.engineId)?.carBrandId,
      labelOf: (train) =>
        `${engineById.get(train.engineId)?.code ?? '—'} + ${gearboxById.get(train.gearboxId)?.code ?? '—'} · ${enumLabel('wheelDrive', train.wheelDrive)}${train.isDeleted ? ' (удалён)' : ''}`,
    })
  }, [powerTrains, engines, gearboxes, brands, carBrandId])
  return (
    <Select
      options={options}
      placeholder={placeholder ?? (scope === 'active' ? 'Выберите силовой агрегат…' : 'Все агрегаты')}
      value={value}
      onChange={onChange}
      loading={isPending}
      {...rest}
    />
  )
}
