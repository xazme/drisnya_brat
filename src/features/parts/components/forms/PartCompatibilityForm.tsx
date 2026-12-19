import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useCreatePartCompatibilities } from '../../api/partLinkCreate'
import type { VehiclePartDetails, VehiclePartLookup } from '../../api/types'
import type { VehicleLookup } from '../../../../domain/vehicle/types'
import { FormDialog } from '../../../../components/ui/FormDialog'
import { VehiclePicker } from '../VehiclePicker'

export interface PartCompatibilityFormProps {
  part: VehiclePartLookup | VehiclePartDetails
  onClose: () => void
}

export function PartCompatibilityForm({ part, onClose }: PartCompatibilityFormProps) {
  const create = useCreatePartCompatibilities(part.id, { onSuccess: onClose })
  const [selected, setSelected] = useState<VehicleLookup[]>([])
  const [error, setError] = useState<string | undefined>()
  const linkedIds = useMemo(
    () => new Set(part.compatibilities.filter((link) => !link.isDeleted).map((link) => link.vehicleId)),
    [part.compatibilities],
  )

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (selected.length === 0) {
      setError('Выберите хотя бы один автомобиль из списка')
      return
    }
    if (selected.length > 500) {
      setError('За один раз можно добавить не более 500 автомобилей')
      return
    }
    const alreadyLinked = selected.find((vehicle) => linkedIds.has(vehicle.id))
    if (alreadyLinked) {
      setError(`Автомобиль «${alreadyLinked.carBrandName} ${alreadyLinked.brandModelName}» уже добавлен в совместимые`)
      return
    }
    create.mutate({ vehicles: selected })
  }

  return (
    <FormDialog
      title="Добавить совместимый автомобиль"
      description={`Запчасть: ${part.partName}. Найдите автомобили по фильтрам и выберите один или несколько`}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={selected.length > 1 ? `Добавить (${selected.length})` : 'Добавить'}
      isPending={create.isPending}
      error={create.error}
      size="2xl"
    >
      <VehiclePicker
        selected={selected}
        onChange={(vehicles) => {
          setSelected(vehicles)
          setError(undefined)
        }}
        excludeIds={linkedIds}
        error={error}
      />
    </FormDialog>
  )
}
