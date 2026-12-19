import { useMemo } from 'react'
import { Combobox } from '../../../components/ui/Combobox'
import type { SelectOption } from '../../../components/ui/Select'
import { SCOPE_PARAMS } from '../../../catalog/components/selectHelpers'
import type { LookupSelectProps } from '../../../catalog/components/selectHelpers'
import { formatYears } from '../../../lib/format'
import { useBrandModels, useBrands, useGenerationBodies, useModelGenerations } from '../queries'
import { enumLabel } from '../enums'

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
    <Combobox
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
    <Combobox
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
    <Combobox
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
    <Combobox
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
