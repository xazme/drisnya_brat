import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useCreatePartOems } from '../../api/partLinkCreate'
import type { OemLookup, VehiclePartDetails, VehiclePartLookup } from '../../api/types'
import { FormDialog } from '../../../../components/ui/FormDialog'
import { OemPicker } from '../OemPicker'

export interface PartOemFormProps {
  part: VehiclePartLookup | VehiclePartDetails
  onClose: () => void
}

export function PartOemForm({ part, onClose }: PartOemFormProps) {
  const create = useCreatePartOems(part.id, { onSuccess: onClose })
  const [selected, setSelected] = useState<OemLookup[]>([])
  const [error, setError] = useState<string | undefined>()
  const linkedIds = useMemo(
    () => new Set(part.oems.filter((link) => !link.isDeleted).map((link) => link.oemId)),
    [part.oems],
  )

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (selected.length === 0) {
      setError('Выберите хотя бы один OEM-номер')
      return
    }
    if (selected.length > 500) {
      setError('За один раз можно привязать не более 500 OEM-номеров')
      return
    }
    const alreadyLinked = selected.find((oem) => linkedIds.has(oem.id))
    if (alreadyLinked) {
      setError(`OEM-номер «${alreadyLinked.oem}» уже привязан к запчасти`)
      return
    }
    create.mutate({ oems: selected })
  }

  return (
    <FormDialog
      title="Привязать OEM-номера"
      description={`Запчасть: ${part.partName}. Можно выбрать несколько номеров`}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={selected.length > 1 ? `Привязать (${selected.length})` : 'Привязать'}
      isPending={create.isPending}
      error={create.error}
    >
      <OemPicker
        selected={selected}
        onChange={(oems) => {
          setSelected(oems)
          setError(undefined)
        }}
        excludeIds={linkedIds}
        error={error}
      />
    </FormDialog>
  )
}
