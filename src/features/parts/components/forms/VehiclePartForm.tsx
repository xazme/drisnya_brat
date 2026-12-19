import type { FormEvent } from 'react'
import { useCreateResource } from '../../api/mutations'
import type { CreateResourceOptions } from '../../api/mutations'
import type { IdResponse } from '../../api/types'
import { useFormState } from '../../../../lib/useForm'
import { focusFirstError, required, validate } from '../../../../lib/validate'
import { Field } from '../../../../components/ui/Field'
import { PartNameSelect } from '../selects'
import { FormDialog } from '../../../../components/ui/FormDialog'

interface Values extends Record<string, unknown> {
  partNameId: string
}

export interface VehiclePartFormProps {
  defaults?: { partNameId?: string }
  successAction?: CreateResourceOptions<'vehicle-parts'>['successAction']
  onClose: () => void
  onCreated: (created: IdResponse) => void
}

// Запчасть создаётся по названию из справочника; OEM-номера и совместимые
// автомобили добавляются уже на карточке запчасти
export function VehiclePartForm({ defaults, successAction, onClose, onCreated }: VehiclePartFormProps) {
  const create = useCreateResource('vehicle-parts', { silentError: true, onSuccess: onCreated, successAction })
  const form = useFormState<Values>({ partNameId: defaults?.partNameId ?? '' })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(form.values, { partNameId: [required('Выберите название запчасти')] })
    if (Object.keys(nextErrors).length > 0) {
      form.setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }
    create.mutate({ partNameId: form.values.partNameId })
  }

  return (
    <FormDialog
      title="Новая запчасть"
      description="Название и префикс артикула берутся из справочника названий запчастей"
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel="Создать запчасть"
      isPending={create.isPending}
      error={create.error}
    >
      <Field
        label="Название запчасти"
        name="partNameId"
        error={form.errors.partNameId}
        required
        hint="Если нужного названия нет — добавьте его в разделе «Названия запчастей»"
      >
        <PartNameSelect
          value={form.values.partNameId}
          onChange={(event) => form.setField('partNameId', event.target.value)}
          data-autofocus
        />
      </Field>
    </FormDialog>
  )
}
