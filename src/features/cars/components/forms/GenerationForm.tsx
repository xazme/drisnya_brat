import type { FormEvent } from 'react'
import { useChangeResource, useCreateResource } from '../../api/mutations'
import type { ChangePatch } from '../../api/resources'
import type { BrandModelLookup, ModelGenerationLookup } from '../../api/types'
import { useFormState } from '../../../../lib/useForm'
import { focusFirstError, integer, isEmpty, max, min, required, validate } from '../../../../lib/validate'
import { Field, FieldRow } from '../../../../components/ui/Field'
import { Input } from '../../../../components/ui/Input'
import { Switch } from '../../../../components/ui/Switch'
import { FormDialog } from '../../../../components/ui/FormDialog'
import { formatYears } from '../../../../lib/format'

const THIS_YEAR = new Date().getFullYear()
const YEAR_MIN = 1900
const YEAR_MAX = THIS_YEAR + 1

const endAfterStart = (value: unknown, values: Record<string, unknown>): string | undefined =>
  !isEmpty(value) && !isEmpty(values.startYear) && Number(value) < Number(values.startYear)
    ? 'Год окончания раньше года начала'
    : undefined

const yearRules = [integer('Укажите год числом, например 2018'), min(YEAR_MIN), max(YEAR_MAX)]

interface Values extends Record<string, unknown> {
  name: string
  startYear: string
  endYear: string
  isRestyling: boolean
}

export interface GenerationFormProps {
  generation?: ModelGenerationLookup
  model?: BrandModelLookup
  onClose: () => void
}

export function GenerationForm({ generation, model, onClose }: GenerationFormProps) {
  const isEdit = Boolean(generation)
  const create = useCreateResource('model-generations', { silentError: true, onSuccess: onClose })
  const change = useChangeResource('model-generations', { silentError: true, onSuccess: onClose })
  const form = useFormState<Values>({
    name: generation?.name ?? '',
    startYear: generation?.startYear != null ? String(generation.startYear) : '',
    endYear: generation?.endYear != null ? String(generation.endYear) : '',
    isRestyling: generation?.isRestyling ?? false,
  })
  const error = create.error ?? change.error

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(form.values, {
      name: [required('Укажите название поколения')],
      startYear: yearRules,
      endYear: [...yearRules, endAfterStart],
    })
    if (Object.keys(nextErrors).length > 0) {
      form.setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }
    const name = form.values.name.trim()
    const startYear = isEmpty(form.values.startYear) ? null : Number(form.values.startYear)
    const endYear = isEmpty(form.values.endYear) ? null : Number(form.values.endYear)

    if (isEdit && generation) {
      const patch: ChangePatch<'model-generations'> = {}
      if (name !== generation.name) patch.name = name
      if (form.values.isRestyling !== generation.isRestyling) patch.isRestyling = form.values.isRestyling
      if (startYear !== (generation.startYear ?? null) || endYear !== (generation.endYear ?? null)) {
        // null — явный сброс незаполненного года
        patch.period = { startYear, endYear }
      }
      if (Object.keys(patch).length === 0) {
        onClose()
        return
      }
      change.mutate({ id: generation.id, label: generation.name, patch })
    } else if (model) {
      create.mutate({
        brandModelId: model.id,
        name,
        startYear: startYear ?? undefined,
        endYear: endYear ?? undefined,
        isRestyling: form.values.isRestyling,
      })
    }
  }

  const description = model
    ? `Модель: ${model.name}${isEdit ? ` · ${formatYears(generation?.startYear, generation?.endYear)}` : ''}`
    : undefined

  return (
    <FormDialog
      title={isEdit ? 'Изменить поколение' : 'Новое поколение'}
      description={description}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Сохранить' : 'Создать поколение'}
      isPending={create.isPending || change.isPending}
      error={error}
    >
      <Field label="Название" name="name" error={form.errors.name} required>
        <Input
          value={form.values.name}
          onChange={(event) => form.setField('name', event.target.value)}
          maxLength={200}
          autoComplete="off"
          spellCheck={false}
          data-autofocus
        />
      </Field>
      <FieldRow>
        <Field label="Год начала выпуска" name="startYear" error={form.errors.startYear} hint={`Например, ${THIS_YEAR - 5}`}>
          <Input
            type="number"
            inputMode="numeric"
            min={YEAR_MIN}
            max={YEAR_MAX}
            placeholder={`${THIS_YEAR - 5}…`}
            value={form.values.startYear}
            onChange={(event) => form.setField('startYear', event.target.value)}
          />
        </Field>
        <Field label="Год окончания" name="endYear" error={form.errors.endYear} hint="Пусто — выпускается сейчас">
          <Input
            type="number"
            inputMode="numeric"
            min={YEAR_MIN}
            max={YEAR_MAX}
            placeholder={`${THIS_YEAR}…`}
            value={form.values.endYear}
            onChange={(event) => form.setField('endYear', event.target.value)}
          />
        </Field>
      </FieldRow>
      <Switch
        label="Рестайлинг"
        checked={form.values.isRestyling}
        onChange={(event) => form.setField('isRestyling', event.target.checked)}
        name="isRestyling"
      />
    </FormDialog>
  )
}
