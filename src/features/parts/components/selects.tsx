import { useMemo } from 'react'
import { Select } from '../../../components/ui/Select'
import type { SelectOption, SelectProps } from '../../../components/ui/Select'
import { SCOPE_PARAMS } from '../../../catalog/components/selectHelpers'
import type { LookupSelectProps } from '../../../catalog/components/selectHelpers'
import { useVehicles } from '../../../domain/vehicle/queries'
import { vehicleTitle } from '../../../domain/vehicle/types'
import { useOems, usePartNames } from '../api/queries'
import { vehicleFilterParams } from './vehicleFilters'
import type { VehicleSelectFilters } from './vehicleFilters'

export function PartNameSelect({ scope = 'active', value, onChange, placeholder, ...rest }: LookupSelectProps) {
  const { data, isPending } = usePartNames({ ...SCOPE_PARAMS[scope], size: 100 })
  const options = useMemo<SelectOption[]>(
    () =>
      (data?.items ?? []).map((item) => ({
        value: item.id,
        label: `${item.name} · ${item.articlePrefix}${item.isDeleted ? ' (удалено)' : ''}`,
      })),
    [data],
  )
  return (
    <Select
      options={options}
      placeholder={placeholder ?? (scope === 'active' ? 'Выберите название запчасти…' : 'Все названия')}
      value={value}
      onChange={onChange}
      loading={isPending}
      {...rest}
    />
  )
}

export function OemSelect({
  scope = 'active',
  excludeIds,
  value,
  onChange,
  placeholder,
  ...rest
}: LookupSelectProps & { excludeIds?: ReadonlySet<string> }) {
  const { data, isPending } = useOems({ ...SCOPE_PARAMS[scope], size: 100 })
  const options = useMemo<SelectOption[]>(
    () =>
      (data?.items ?? [])
        .filter((item) => !excludeIds?.has(item.id))
        .map((item) => ({
          value: item.id,
          label: `${item.oem}${item.isDeleted ? ' (удалён)' : ''}`,
        })),
    [data, excludeIds],
  )
  return (
    <Select
      options={options}
      placeholder={placeholder ?? (scope === 'active' ? 'Выберите OEM-номер…' : 'Все OEM-номера')}
      value={value}
      onChange={onChange}
      loading={isPending}
      {...rest}
    />
  )
}

export function VehicleSelect({
  filters,
  value,
  onChange,
  placeholder,
  ...rest
}: Omit<SelectProps, 'options'> & { filters: VehicleSelectFilters }) {
  const { data, isPending } = useVehicles(vehicleFilterParams(filters))
  const options = useMemo<SelectOption[]>(
    () =>
      (data?.items ?? []).map((vehicle) => ({
        value: vehicle.id,
        label: `${vehicleTitle(vehicle)} · ${vehicle.generationBodyCode} · ${vehicle.engineCode}/${vehicle.gearboxCode}${vehicle.isDeleted ? ' (удалён)' : ''}`,
      })),
    [data],
  )
  return (
    <Select
      options={options}
      placeholder={placeholder ?? 'Выберите автомобиль…'}
      value={value}
      onChange={onChange}
      loading={isPending}
      {...rest}
    />
  )
}
