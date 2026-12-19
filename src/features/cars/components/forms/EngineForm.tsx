import type { FormEvent } from 'react'
import { useChangeResource, useCreateResource } from '../../api/mutations'
import type { ChangePatch } from '../../api/resources'
import { enumOptions } from '../../api/types'
import type {
  CarBrandLookup,
  CreateEngineRequest,
  EngineLookup,
  FuelInjectionSystem,
  FuelType,
  IdResponse,
} from '../../api/types'
import { useFormState } from '../../../../lib/useForm'
import { focusFirstError, isEmpty, required, validate } from '../../../../lib/validate'
import { BrandSelect } from '../../../../domain/vehicle/components/hierarchySelects'
import { Field, FieldRow } from '../../../../components/ui/Field'
import { Input } from '../../../../components/ui/Input'
import { Select } from '../../../../components/ui/Select'
import { FormDialog } from '../../../../components/ui/FormDialog'

const capacityRule = (value: unknown): string | undefined => {
  if (isEmpty(value)) return 'Укажите объём, например 2.0'
  const number = Number(value)
  if (!Number.isFinite(number) || number < 0) return 'Объём должен быть неотрицательным числом'
  if (number > 100) return 'Слишком большой объём'
  return undefined
}

interface Values extends Record<string, unknown> {
  carBrandId: string
  code: string
  capacity: string
  fuelType: FuelType | ''
  fuelInjectionSystem: FuelInjectionSystem | ''
}

export interface EngineFormProps {
  engine?: EngineLookup
  brand?: CarBrandLookup
  onClose: () => void
  onCreated?: (created: IdResponse, body: CreateEngineRequest) => void
}

export function EngineForm({ engine, brand, onClose, onCreated }: EngineFormProps) {
  const isEdit = Boolean(engine)
  const create = useCreateResource('engines', {
    silentError: true,
    onSuccess: (created, body) => {
      onCreated?.(created, body)
      onClose()
    },
  })
  const change = useChangeResource('engines', { silentError: true, onSuccess: onClose })
  const form = useFormState<Values>({
    carBrandId: engine?.carBrandId ?? brand?.id ?? '',
    code: engine?.code ?? '',
    capacity: engine ? String(engine.capacity) : '',
    fuelType: engine?.fuelType ?? '',
    fuelInjectionSystem: engine?.fuelInjectionSystem ?? '',
  })
  const error = create.error ?? change.error

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(form.values, {
      carBrandId: isEdit ? [] : [required('Выберите марку')],
      code: [required('Укажите код двигателя')],
      capacity: [capacityRule],
      fuelType: [required('Выберите топливо')],
      fuelInjectionSystem: [required('Выберите систему впрыска')],
    })
    if (Object.keys(nextErrors).length > 0) {
      form.setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }
    const code = form.values.code.trim()
    const capacity = Number(form.values.capacity)
    const fuelType = form.values.fuelType as FuelType
    const fuelInjectionSystem = form.values.fuelInjectionSystem as FuelInjectionSystem

    if (isEdit && engine) {
      const patch: ChangePatch<'engines'> = {}
      if (code !== engine.code) patch.code = code
      if (capacity !== engine.capacity) patch.capacity = capacity
      if (fuelType !== engine.fuelType) patch.fuelType = fuelType
      if (fuelInjectionSystem !== engine.fuelInjectionSystem) patch.fuelInjectionSystem = fuelInjectionSystem
      if (Object.keys(patch).length === 0) {
        onClose()
        return
      }
      change.mutate({ id: engine.id, label: engine.code, patch })
    } else {
      create.mutate({ carBrandId: form.values.carBrandId, code, capacity, fuelType, fuelInjectionSystem })
    }
  }

  return (
    <FormDialog
      title={isEdit ? 'Изменить двигатель' : 'Новый двигатель'}
      description={isEdit && brand ? `Марка: ${brand.name} (не меняется)` : undefined}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Сохранить' : 'Создать двигатель'}
      isPending={create.isPending || change.isPending}
      error={error}
    >
      {!isEdit ? (
        <Field label="Марка" name="carBrandId" error={form.errors.carBrandId} required>
          <BrandSelect value={form.values.carBrandId} onChange={(event) => form.setField('carBrandId', event.target.value)} />
        </Field>
      ) : null}
      <FieldRow>
        <Field label="Код двигателя" name="code" error={form.errors.code} required hint="Например, 2AR-FE">
          <Input
            value={form.values.code}
            onChange={(event) => form.setField('code', event.target.value)}
            maxLength={100}
            autoComplete="off"
            spellCheck={false}
            data-autofocus
          />
        </Field>
        <Field label="Объём, л" name="capacity" error={form.errors.capacity} required>
          <Input
            type="number"
            inputMode="decimal"
            min={0}
            max={100}
            step={0.1}
            placeholder="2.0…"
            value={form.values.capacity}
            onChange={(event) => form.setField('capacity', event.target.value)}
          />
        </Field>
      </FieldRow>
      <FieldRow>
        <Field label="Топливо" name="fuelType" error={form.errors.fuelType} required>
          <Select
            options={enumOptions('fuelType')}
            placeholder="Выберите топливо…"
            value={form.values.fuelType}
            onChange={(event) => form.setField('fuelType', event.target.value as FuelType | '')}
          />
        </Field>
        <Field label="Система впрыска" name="fuelInjectionSystem" error={form.errors.fuelInjectionSystem} required>
          <Select
            options={enumOptions('fuelInjectionSystem')}
            placeholder="Выберите систему…"
            value={form.values.fuelInjectionSystem}
            onChange={(event) =>
              form.setField('fuelInjectionSystem', event.target.value as FuelInjectionSystem | '')
            }
          />
        </Field>
      </FieldRow>
    </FormDialog>
  )
}
