import { useState } from 'react'
import { usePageTitle, useSearchParams, useRouter } from '../../../core/router/routing'
import { useVehicles } from '../api/queries'
import type { VehicleListParams, VehicleLookup } from '../api/types'
import type { WheelDrive } from '../../../domain/vehicle/enums'
import { VehicleForm } from '../components/forms/VehicleForm'
import { VehiclesFilters } from '../components/VehiclesFilters'
import { VehiclesTable } from '../components/tables/VehiclesTable'
import { useEntityActions } from '../components/useEntityActions'
import type { EntityActionsApi } from '../components/useEntityActions'
import { readVehicleFilters } from '../components/vehicleFilters'
import { CursorListSection } from '../../../catalog/components/CursorListSection'
import { Button } from '../../../components/ui/Button'
import { PageHeader } from '../../../components/ui/PageHeader'
import { useCursorStack } from '../../../lib/useCursorStack'
import { paths } from '../paths'

export default function VehiclesPage() {
  usePageTitle('Автомобили')
  const { navigate } = useRouter()
  const [params, setParams] = useSearchParams()
  const filters = readVehicleFilters(params)
  const [creating, setCreating] = useState(false)
  const actions = useEntityActions('vehicles')

  const size = Number(filters.size) || 50
  const query: Omit<VehicleListParams, 'cursor'> = {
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
      <VehiclesFilters filters={filters} onChange={setParams} />

      {/* key сбрасывает стек курсоров при смене фильтров */}
      <VehiclesSection
        key={JSON.stringify(query)}
        query={query}
        actions={actions}
        size={size}
        onSizeChange={(value) => setParams({ size: value })}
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
  query: Omit<VehicleListParams, 'cursor'>
  actions: EntityActionsApi<VehicleLookup>
  size: number
  onSizeChange: (value: string) => void
  onOpen: (vehicle: VehicleLookup) => void
}

function VehiclesSection({ query, actions, size, onSizeChange, onOpen }: VehiclesSectionProps) {
  const pager = useCursorStack()
  const vehicles = useVehicles({ ...query, cursor: pager.cursor })

  return (
    <CursorListSection
      pager={pager}
      data={vehicles.data}
      isPending={vehicles.isPending}
      isFetching={vehicles.isFetching}
      isPlaceholderData={vehicles.isPlaceholderData}
      error={vehicles.error}
      onRetry={vehicles.refetch}
      labels={['автомобиль', 'автомобиля', 'автомобилей']}
      size={size}
      onSizeChange={onSizeChange}
      renderTable={(items, queries) => (
        <VehiclesTable items={items} {...queries} actions={actions} onOpen={onOpen} />
      )}
    />
  )
}
