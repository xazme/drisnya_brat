import { useState } from 'react'
import { usePageTitle, useRouter, useSearchParams } from '../../../core/router/routing'
import { useEntityActions } from '../components/useEntityActions'
import { VehiclePartForm } from '../components/forms/VehiclePartForm'
import { VehiclePartsFilters } from '../components/VehiclePartsFilters'
import { VehiclePartsSection } from '../components/VehiclePartsSection'
import { readVehiclePartFilters } from '../components/vehiclePartFilters'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { PageHeader } from '../../../components/ui/PageHeader'
import type { VehiclePartListParams } from '../api/types'
import { paths } from '../paths'

export default function VehiclePartsPage() {
  usePageTitle('Запчасти')
  const { navigate } = useRouter()
  const [params, setParams] = useSearchParams()
  const filters = readVehiclePartFilters(params)
  const [creating, setCreating] = useState(false)
  const actions = useEntityActions('vehicle-parts')

  const size = Number(filters.size) || 50
  const query: Omit<VehiclePartListParams, 'cursor'> = {
    partNameId: filters.partNameId || undefined,
    vehicleId: filters.vehicleId || undefined,
    carBrandId: filters.carBrandId || undefined,
    brandModelId: filters.brandModelId || undefined,
    modelGenerationId: filters.modelGenerationId || undefined,
    generationBodyId: filters.generationBodyId || undefined,
    q: filters.q || undefined,
    includeDeleted: filters.deleted === '1',
    size,
  }

  return (
    <div className="page">
      <PageHeader
        title="Запчасти"
        subtitle="Каталог запчастей: название, префикс артикула, OEM-номера и совместимые автомобили"
        actions={
          <Button variant="primary" icon="plus" onClick={() => setCreating(true)}>
            Добавить запчасть
          </Button>
        }
      />
      <VehiclePartsFilters filters={filters} onChange={setParams} />

      {filters.vehicleId ? (
        <Alert
          tone="info"
          title="Фильтр по автомобилю"
          description="Показаны только запчасти, совместимые с выбранным автомобилем."
          action={
            <Button size="sm" icon="close" onClick={() => setParams({ vehicleId: '' })}>
              Показать все
            </Button>
          }
        />
      ) : null}

      {/* key сбрасывает стек курсоров при смене фильтров */}
      <VehiclePartsSection
        key={JSON.stringify(query)}
        query={query}
        actions={actions}
        size={size}
        onSizeChange={(value) => setParams({ size: value })}
        onOpen={(part) => navigate(paths.part(part.id))}
      />

      {creating ? (
        <VehiclePartForm
          defaults={{ partNameId: filters.partNameId }}
          onClose={() => setCreating(false)}
          onCreated={() => setCreating(false)}
          successAction={(created) => ({ label: 'Открыть', onClick: () => navigate(paths.part(created.id)) })}
        />
      ) : null}
    </div>
  )
}
