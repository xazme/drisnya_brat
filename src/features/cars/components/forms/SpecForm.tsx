import type { FormEvent } from 'react'
import { useChangeResource, useCreateResource } from '../../api/mutations'
import type { ChangePatch } from '../../api/resources'
import { enumLabel, enumOptions } from '../../api/types'
import type { GenerationBodyLookup, MarketSpec, VehicleSpecLookup, WheelPosition } from '../../api/types'
import { useFormState } from '../../../../lib/useForm'
import { focusFirstError, required, validate } from '../../../../lib/validate'
import { Field } from '../../../../components/ui/Field'
import { Select } from '../../../../components/ui/Select'
import { RadioGroup } from '../../../../components/ui/RadioGroup'
import { FormDialog } from '../../../../components/ui/FormDialog'

interface Values extends Record<string, unknown> {
  wheelPosition: WheelPosition | ''
  marketSpec: MarketSpec | ''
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
  const form = useFormState<Values>({
    wheelPosition: spec?.wheelPosition ?? '',
    marketSpec: spec?.marketSpec ?? '',
  })
  const error = create.error ?? change.error

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(form.values, {
      wheelPosition: [required('Выберите положение руля')],
      marketSpec: [required('Выберите рынок')],
    })
    if (Object.keys(nextErrors).length > 0) {
      form.setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }
    const wheelPosition = form.values.wheelPosition as WheelPosition
    const marketSpec = form.values.marketSpec as MarketSpec
    if (isEdit && spec) {
      const patch: ChangePatch<'vehicle-specs'> = {}
      if (wheelPosition !== spec.wheelPosition) patch.wheelPosition = wheelPosition
      if (marketSpec !== spec.marketSpec) patch.marketSpec = marketSpec
      if (Object.keys(patch).length === 0) {
        onClose()
        return
      }
      change.mutate({
        id: spec.id,
        label: `${enumLabel('wheelPosition', spec.wheelPosition)} · ${enumLabel('marketSpec', spec.marketSpec)}`,
        patch,
      })
    } else if (body) {
      create.mutate({ generationBodyId: body.id, wheelPosition, marketSpec })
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
      <Field label="Рынок" name="marketSpec" error={form.errors.marketSpec} required>
        <Select
          options={enumOptions('marketSpec')}
          placeholder="Выберите рынок…"
          value={form.values.marketSpec}
          onChange={(event) => form.setField('marketSpec', event.target.value as MarketSpec | '')}
        />
      </Field>
    </FormDialog>
  )
}
