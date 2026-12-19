import { VehicleCascadeFields } from '../../../domain/vehicle/components/VehicleCascadeFields'
import { enumOptions } from '../../../domain/vehicle/enums'
import { FilterActions } from '../../../catalog/components/FilterActions'
import { Field } from '../../../components/ui/Field'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Select } from '../../../components/ui/Select'
import { EngineSelect, GearboxSelect } from './powertrainSelects'
import { emptyVehicleFilters } from './vehicleFilters'
import type { VehicleFilters, VehicleFilterKey } from './vehicleFilters'

export interface VehiclesFiltersProps {
  filters: VehicleFilters
  onChange: (update: Record<string, string>) => void
}

export function VehiclesFilters({ filters, onChange }: VehiclesFiltersProps) {
  const hasFilters = (Object.keys(filters) as VehicleFilterKey[]).some((key) => key !== 'size' && filters[key])

  return (
    <div className="filters filters--wide">
      <VehicleCascadeFields layout="flat" scope="all" value={filters} onChange={(patch) => onChange({ ...patch })} />
      <Field label="Двигатель">
        <EngineSelect
          scope="all"
          value={filters.engineId}
          onChange={(event) => onChange({ engineId: event.target.value })}
        />
      </Field>
      <Field label="КПП">
        <GearboxSelect
          scope="all"
          value={filters.gearboxId}
          onChange={(event) => onChange({ gearboxId: event.target.value })}
        />
      </Field>
      <Field label="Привод">
        <Select
          options={enumOptions('wheelDrive')}
          placeholder="Любой"
          value={filters.wheelDrive}
          onChange={(event) => onChange({ wheelDrive: event.target.value })}
        />
      </Field>
      <Field label="Поиск">
        <SearchInput
          className="search--block"
          value={filters.q}
          onChange={(value) => onChange({ q: value })}
          placeholder="Например, Camry или XV70…"
        />
      </Field>
      <FilterActions
        includeDeleted={filters.deleted === '1'}
        onIncludeDeletedChange={(checked) => onChange({ deleted: checked ? '1' : '' })}
        hasFilters={hasFilters}
        onReset={() => onChange(emptyVehicleFilters())}
        size={Number(filters.size) || 50}
        onSizeChange={(value) => onChange({ size: value })}
      />
    </div>
  )
}
