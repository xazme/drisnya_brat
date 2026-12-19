import { useMemo } from 'react'
import type { FormEvent } from 'react'
import { useCreatePartOem } from '../../api/partLinkCreate'
import { useOems } from '../../api/queries'
import type { VehiclePartDetails, VehiclePartLookup } from '../../api/types'
import { useFormState } from '../../../../lib/useForm'
import { focusFirstError, required, validate } from '../../../../lib/validate'
import { Field } from '../../../../components/ui/Field'
import { OemSelect } from '../selects'
import { FormDialog } from '../../../../components/ui/FormDialog'

interface Values extends Record<string, unknown> {
  oemId: string
}

export interface PartOemFormProps {
  part: VehiclePartLookup | VehiclePartDetails
  onClose: () => void
}

export function PartOemForm({ part, onClose }: PartOemFormProps) {
  const create = useCreatePartOem(part.id, { onSuccess: onClose })
  const { data: oems } = useOems({ includeDeleted: false, size: 100 })
  const form = useFormState<Values>({ oemId: '' })
  const linkedIds = useMemo(
    () => new Set(part.oems.filter((link) => !link.isDeleted).map((link) => link.oemId)),
    [part.oems],
  )

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(form.values, {
      oemId: [
        required('Выберите OEM-номер'),
        (value) => (linkedIds.has(String(value)) ? 'Этот OEM-номер уже привязан к запчасти' : undefined),
      ],
    })
    if (Object.keys(nextErrors).length > 0) {
      form.setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }
    const oem = oems?.items.find((item) => item.id === form.values.oemId)
    create.mutate({ oemId: form.values.oemId, oem })
  }

  return (
    <FormDialog
      title="Привязать OEM-номер"
      description={`Запчасть: ${part.partName}`}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel="Привязать"
      isPending={create.isPending}
      error={create.error}
    >
      <Field
        label="OEM-номер"
        name="oemId"
        error={form.errors.oemId}
        required
        hint="Если нужного номера нет — добавьте его в разделе «OEM-номера»"
      >
        <OemSelect
          excludeIds={linkedIds}
          value={form.values.oemId}
          onChange={(event) => form.setField('oemId', event.target.value)}
          data-autofocus
        />
      </Field>
    </FormDialog>
  )
}
