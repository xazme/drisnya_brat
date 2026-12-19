import { useMemo } from 'react'
import { Combobox } from '../../../components/ui/Combobox'
import type { SelectOption } from '../../../components/ui/Select'
import { SCOPE_PARAMS } from '../../../catalog/components/selectHelpers'
import type { LookupSelectProps } from '../../../catalog/components/selectHelpers'
import { usePartNames } from '../api/queries'

export function PartNameSelect({ scope = 'active', value, onChange, placeholder, ...rest }: LookupSelectProps) {
  const { data, isPending } = usePartNames({ ...SCOPE_PARAMS[scope], size: 100 })
  const options = useMemo<SelectOption[]>(
    () =>
      (data?.items ?? []).map((item) => ({
        value: item.id,
        label: `${item.name}${item.isDeleted ? ' (удалено)' : ''}`,
      })),
    [data],
  )
  return (
    <Combobox
      options={options}
      placeholder={placeholder ?? (scope === 'active' ? 'Выберите название запчасти…' : 'Все названия')}
      value={value}
      onChange={onChange}
      loading={isPending}
      {...rest}
    />
  )
}
