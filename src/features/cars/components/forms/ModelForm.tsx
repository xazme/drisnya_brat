import type { FormEvent } from 'react'
import { useChangeResource, useCreateResource } from '../../api/mutations'
import type { BrandModelLookup, CarBrandLookup } from '../../api/types'
import { useFormState } from '../../../../lib/useForm'
import { focusFirstError, required, validate } from '../../../../lib/validate'
import { Field } from '../../../../components/ui/Field'
import { Input } from '../../../../components/ui/Input'
import { FormDialog } from '../../../../components/ui/FormDialog'

export interface ModelFormProps {
  model?: BrandModelLookup
  brand?: CarBrandLookup
  onClose: () => void
}

interface Values extends Record<string, unknown> {
  name: string
}

export function ModelForm({ model, brand, onClose }: ModelFormProps) {
  const isEdit = Boolean(model)
  const create = useCreateResource('brand-models', { silentError: true, onSuccess: onClose })
  const change = useChangeResource('brand-models', { silentError: true, onSuccess: onClose })
  const form = useFormState<Values>({ name: model?.name ?? '' })
  const error = create.error ?? change.error

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(form.values, { name: [required('Укажите название модели')] })
    if (Object.keys(nextErrors).length > 0) {
      form.setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }
    const name = form.values.name.trim()
    if (isEdit && model) {
      if (name === model.name) onClose()
      else change.mutate({ id: model.id, label: model.name, patch: { name } })
    } else if (brand) {
      create.mutate({ carBrandId: brand.id, name })
    }
  }

  return (
    <FormDialog
      title={isEdit ? 'Переименовать модель' : 'Новая модель'}
      description={brand ? `Марка: ${brand.name}` : undefined}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Сохранить' : 'Создать модель'}
      isPending={create.isPending || change.isPending}
      error={error}
      size="sm"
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
    </FormDialog>
  )
}
