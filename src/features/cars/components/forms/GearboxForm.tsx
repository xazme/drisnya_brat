import type { FormEvent } from 'react'
import { useChangeResource, useCreateResource } from '../../api/mutations'
import type { ChangePatch } from '../../api/resources'
import { enumLabel, enumOptions } from '../../api/types'
import type { CarBrandLookup, CreateGearboxRequest, GearboxLookup, GearboxType, IdResponse } from '../../api/types'
import { useFormState } from '../../../../lib/useForm'
import { focusFirstError, isEmpty, required, validate } from '../../../../lib/validate'
import { BrandSelect } from '../../../../domain/vehicle/components/hierarchySelects'
import { Field, FieldRow } from '../../../../components/ui/Field'
import { Input } from '../../../../components/ui/Input'
import { Select } from '../../../../components/ui/Select'
import { FormDialog } from '../../../../components/ui/FormDialog'

const stagesRule = (value: unknown): string | undefined => {
  if (isEmpty(value)) return 'Укажите число ступеней'
  const number = Number(value)
  if (!Number.isInteger(number) || number < 1) return 'Число ступеней — целое от 1'
  return undefined
}

interface Values extends Record<string, unknown> {
  carBrandId: string
  code: string
  type: GearboxType | ''
  stages: string
}

export interface GearboxFormProps {
  gearbox?: GearboxLookup
  brand?: CarBrandLookup
  onClose: () => void
  onCreated?: (created: IdResponse, body: CreateGearboxRequest) => void
}

export function GearboxForm({ gearbox, brand, onClose, onCreated }: GearboxFormProps) {
  const isEdit = Boolean(gearbox)
  const create = useCreateResource('gearboxes', {
    silentError: true,
    onSuccess: (created, body) => {
      onCreated?.(created, body)
      onClose()
    },
  })
  const change = useChangeResource('gearboxes', { silentError: true, onSuccess: onClose })
  const form = useFormState<Values>({
    carBrandId: gearbox?.carBrandId ?? brand?.id ?? '',
    code: gearbox?.code ?? '',
    type: gearbox?.type ?? '',
    stages: gearbox ? String(gearbox.stages) : '',
  })
  const error = create.error ?? change.error

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(form.values, {
      carBrandId: isEdit ? [] : [required('Выберите марку')],
      code: [required('Укажите код коробки передач')],
      type: [required('Выберите тип коробки')],
      stages: [stagesRule],
    })
    if (Object.keys(nextErrors).length > 0) {
      form.setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }
    const code = form.values.code.trim()
    const type = form.values.type as GearboxType
    const stages = Number(form.values.stages)

    if (isEdit && gearbox) {
      const patch: ChangePatch<'gearboxes'> = {}
      if (code !== gearbox.code) patch.code = code
      if (type !== gearbox.type) patch.type = type
      if (stages !== gearbox.stages) patch.stages = stages
      if (Object.keys(patch).length === 0) {
        onClose()
        return
      }
      change.mutate({ id: gearbox.id, label: gearbox.code, patch })
    } else {
      create.mutate({ carBrandId: form.values.carBrandId, code, type, stages })
    }
  }

  const description = isEdit
    ? [brand ? `Марка: ${brand.name} (не меняется)` : null, gearbox ? enumLabel('gearboxType', gearbox.type) : null]
        .filter(Boolean)
        .join(' · ') || undefined
    : undefined

  return (
    <FormDialog
      title={isEdit ? 'Изменить коробку передач' : 'Новая коробка передач'}
      description={description}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Сохранить' : 'Создать коробку передач'}
      isPending={create.isPending || change.isPending}
      error={error}
    >
      {!isEdit ? (
        <Field label="Марка" name="carBrandId" error={form.errors.carBrandId} required>
          <BrandSelect value={form.values.carBrandId} onChange={(event) => form.setField('carBrandId', event.target.value)} />
        </Field>
      ) : null}
      <FieldRow>
        <Field label="Код коробки" name="code" error={form.errors.code} required hint="Например, U760E">
          <Input
            value={form.values.code}
            onChange={(event) => form.setField('code', event.target.value)}
            maxLength={100}
            autoComplete="off"
            spellCheck={false}
            data-autofocus
          />
        </Field>
        <Field label="Тип" name="type" error={form.errors.type} required>
          <Select
            options={enumOptions('gearboxType')}
            placeholder="Выберите тип…"
            value={form.values.type}
            onChange={(event) => form.setField('type', event.target.value as GearboxType | '')}
          />
        </Field>
        <Field label="Ступени" name="stages" error={form.errors.stages} required>
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            max={30}
            step={1}
            placeholder="6…"
            value={form.values.stages}
            onChange={(event) => form.setField('stages', event.target.value)}
          />
        </Field>
      </FieldRow>
    </FormDialog>
  )
}
