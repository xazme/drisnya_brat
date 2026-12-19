import type { FormEvent } from 'react'
import { useChangeResource, useCreateResource } from '../../api/mutations'
import { enumLabel, enumOptions } from '../../api/types'
import type { GenerationBodyLookup, VehicleSpecLookup, WheelPosition } from '../../api/types'
import { useFormState } from '../../../../lib/useForm'
import { focusFirstError, required, validate } from '../../../../lib/validate'
import { RadioGroup } from '../../../../components/ui/RadioGroup'
import { FormDialog } from '../../../../components/ui/FormDialog'

interface Values extends Record<string, unknown> {
  wheelPosition: WheelPosition | ''
}

export interface SpecFormProps {
  spec?: VehicleSpecLookup
  body?: GenerationBodyLookup
  onClose: () => void
}

export function SpecForm({ spec, body, onClose }: SpecFormProps) {
  const isEdit = Boolean(spec)
  const create = useCreateResource('vehicle-specs', { silentError: true, onSuccess: onClose })
  const change = useChangeResource('vehicle-specs', { silentError: true, onSuccess: onClose })
  const form = useFormState<Values>({ wheelPosition: spec?.wheelPosition ?? '' })
  const error = create.error ?? change.error

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(form.values, { wheelPosition: [required('Выберите положение руля')] })
    if (Object.keys(nextErrors).length > 0) {
      form.setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }
    const wheelPosition = form.values.wheelPosition as WheelPosition
    if (isEdit && spec) {
      if (wheelPosition === spec.wheelPosition) {
        onClose()
        return
      }
      change.mutate({ id: spec.id, label: enumLabel('wheelPosition', spec.wheelPosition), patch: { wheelPosition } })
    } else if (body) {
      create.mutate({ generationBodyId: body.id, wheelPosition })
    }
  }

  return (
    <FormDialog
      title={isEdit ? 'Изменить спецификацию' : 'Новая спецификация'}
      description={body ? `Кузов: ${body.code}` : undefined}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Сохранить' : 'Создать спецификацию'}
      isPending={create.isPending || change.isPending}
      error={error}
      size="sm"
    >
      <RadioGroup
        label="Положение руля"
        name="wheelPosition"
        options={enumOptions('wheelPosition')}
        value={form.values.wheelPosition}
        onChange={(value) => form.setField('wheelPosition', value as WheelPosition | '')}
        error={form.errors.wheelPosition}
      />
    </FormDialog>
  )
}
