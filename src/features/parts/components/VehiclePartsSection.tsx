import { useVehicleParts } from '../api/queries'
import type { VehiclePartListParams, VehiclePartLookup } from '../api/types'
import { CursorListSection } from '../../../catalog/components/CursorListSection'
import { useCursorStack } from '../../../lib/useCursorStack'
import { VehiclePartsTable } from './tables/VehiclePartsTable'
import type { EntityActionsApi } from './useEntityActions'

export interface VehiclePartsSectionProps {
  query: Omit<VehiclePartListParams, 'cursor'>
  actions: EntityActionsApi<VehiclePartLookup>
  size: number
  onSizeChange: (value: string) => void
  onOpen: (part: VehiclePartLookup) => void
}

export function VehiclePartsSection({ query, actions, size, onSizeChange, onOpen }: VehiclePartsSectionProps) {
  const pager = useCursorStack()
  const vehicles = useVehicleParts({ ...query, cursor: pager.cursor })

  return (
    <CursorListSection
      pager={pager}
      data={vehicles.data}
      isPending={vehicles.isPending}
      isFetching={vehicles.isFetching}
      isPlaceholderData={vehicles.isPlaceholderData}
      error={vehicles.error}
      onRetry={vehicles.refetch}
      labels={['запчасть', 'запчасти', 'запчастей']}
      size={size}
      onSizeChange={onSizeChange}
      renderTable={(items, queries) => (
        <VehiclePartsTable items={items} {...queries} actions={actions} onOpen={onOpen} />
      )}
    />
  )
}
