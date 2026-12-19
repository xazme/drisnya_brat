import { VehicleCascadeFields } from '../../../domain/vehicle/components/VehicleCascadeFields'
import { FilterActions } from '../../../catalog/components/FilterActions'
import { Field } from '../../../components/ui/Field'
import { SearchInput } from '../../../components/ui/SearchInput'
import { PartNameSelect } from './selects'
import { emptyVehiclePartFilters } from './vehiclePartFilters'
import type { VehiclePartFilters, VehiclePartFilterKey } from './vehiclePartFilters'

export interface VehiclePartsFiltersProps {
  filters: VehiclePartFilters
  onChange: (update: Record<string, string>) => void
}

export function VehiclePartsFilters({ filters, onChange }: VehiclePartsFiltersProps) {
  const hasFilters = (Object.keys(filters) as VehiclePartFilterKey[]).some(
    (key) => key !== 'size' && filters[key],
  )

  return (
    <div className="filters filters--wide">
      <Field label="Название запчасти">
        <PartNameSelect
          scope="all"
          value={filters.partNameId}
          onChange={(event) => onChange({ partNameId: event.target.value })}
        />
      </Field>
      <VehicleCascadeFields
        layout="flat"
        scope="all"
        value={filters}
        onChange={(patch) => onChange({ ...patch, vehicleId: '' })}
      />
      <Field label="Поиск">
        <SearchInput
          className="search--block"
          value={filters.q}
          onChange={(value) => onChange({ q: value })}
          placeholder="Название, OEM-номер…"
          label="Поиск по запчастям"
        />
      </Field>
      <FilterActions
        includeDeleted={filters.deleted === '1'}
        onIncludeDeletedChange={(checked) => onChange({ deleted: checked ? '1' : '' })}
        hasFilters={hasFilters}
        onReset={() => onChange(emptyVehiclePartFilters())}
        size={Number(filters.size) || 50}
        onSizeChange={(value) => onChange({ size: value })}
      />
    </div>
  )
}
