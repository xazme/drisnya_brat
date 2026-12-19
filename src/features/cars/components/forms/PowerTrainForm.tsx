import type { FormEvent } from 'react'
import { useChangeResource, useCreateResource } from '../../api/mutations'
import { useEngines, useGearboxes } from '../../api/queries'
import { enumLabel, enumOptions } from '../../api/types'
import type { PowerTrainLookup, WheelDrive } from '../../api/types'
import { useFormState } from '../../../../lib/useForm'
import { focusFirstError, required, validate } from '../../../../lib/validate'
import { BrandSelect } from '../../../../domain/vehicle/components/hierarchySelects'
import { EngineSelect, GearboxSelect } from '../powertrainSelects'
import { Field, FieldRow } from '../../../../components/ui/Field'
import { RadioGroup } from '../../../../components/ui/RadioGroup'
import { FormDialog } from '../../../../components/ui/FormDialog'

interface Values extends Record<string, unknown> {
  carBrandId: string
  engineId: string
  gearboxId: string
  wheelDrive: WheelDrive | ''
}

export interface PowerTrainFormProps {
  train?: PowerTrainLookup
  defaults?: { carBrandId?: string; engineId?: string; gearboxId?: string }
  onClose: () => void
}

export function PowerTrainForm({ train, defaults, onClose }: PowerTrainFormProps) {
  const isEdit = Boolean(train)
  const create = useCreateResource('power-trains', { silentError: true, onSuccess: onClose })
  const change = useChangeResource('power-trains', { silentError: true, onSuccess: onClose })
  const { data: engines } = useEngines({ includeDeleted: true })
  const { data: gearboxes } = useGearboxes({ includeDeleted: true })
  const form = useFormState<Values>({
    carBrandId: defaults?.carBrandId ?? '',
    engineId: train?.engineId ?? defaults?.engineId ?? '',
    gearboxId: train?.gearboxId ?? defaults?.gearboxId ?? '',
    wheelDrive: train?.wheelDrive ?? '',
  })
  const error = create.error ?? change.error

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(form.values, {
      engineId: isEdit ? [] : [required('Выберите двигатель')],
      gearboxId: isEdit ? [] : [required('Выберите коробку передач')],
      wheelDrive: [required('Выберите привод')],
    })
    if (Object.keys(nextErrors).length > 0) {
      form.setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }
    const wheelDrive = form.values.wheelDrive as WheelDrive
    if (isEdit && train) {
      if (wheelDrive === train.wheelDrive) {
        onClose()
        return
      }
      change.mutate({ id: train.id, patch: { wheelDrive } })
    } else {
      create.mutate({ engineId: form.values.engineId, gearboxId: form.values.gearboxId, wheelDrive })
    }
  }

  const engine = engines?.find((item) => item.id === form.values.engineId)
  const gearbox = gearboxes?.find((item) => item.id === form.values.gearboxId)

  return (
    <FormDialog
      title={isEdit ? 'Изменить привод' : 'Новый силовой агрегат'}
      description={
        isEdit && train
          ? `Двигатель ${engine?.code ?? '—'} + коробка ${gearbox?.code ?? '—'} · ${enumLabel('wheelDrive', train.wheelDrive)}`
          : 'Силовой агрегат = двигатель + коробка передач + привод'
      }
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Сохранить' : 'Создать агрегат'}
      isPending={create.isPending || change.isPending}
      error={error}
    >
      {isEdit ? null : (
        <>
          <Field label="Марка" name="carBrandId" hint="Сужает список двигателей и коробок">
            <BrandSelect
              scope="all"
              placeholder="Все марки"
              value={form.values.carBrandId}
              onChange={(event) =>
                form.setFields({ carBrandId: event.target.value, engineId: '', gearboxId: '' })
              }
            />
          </Field>
          <FieldRow>
            <Field label="Двигатель" name="engineId" error={form.errors.engineId} required>
              <EngineSelect
                carBrandId={form.values.carBrandId || undefined}
                value={form.values.engineId}
                onChange={(event) => form.setField('engineId', event.target.value)}
              />
            </Field>
            <Field label="Коробка передач" name="gearboxId" error={form.errors.gearboxId} required>
              <GearboxSelect
                carBrandId={form.values.carBrandId || undefined}
                value={form.values.gearboxId}
                onChange={(event) => form.setField('gearboxId', event.target.value)}
              />
            </Field>
          </FieldRow>
        </>
      )}
      <RadioGroup
        label="Привод"
        name="wheelDrive"
        options={enumOptions('wheelDrive')}
        value={form.values.wheelDrive}
        onChange={(value) => form.setField('wheelDrive', value as WheelDrive | '')}
        error={form.errors.wheelDrive}
      />
    </FormDialog>
  )
}
