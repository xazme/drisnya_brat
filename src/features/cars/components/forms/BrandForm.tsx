import type { FormEvent } from 'react'
import { useChangeResource, useCreateResource } from '../../api/mutations'
import type { CarBrandDetails, CarBrandLookup } from '../../api/types'
import { useFormState } from '../../../../lib/useForm'
import { focusFirstError, required, validate } from '../../../../lib/validate'
import { Field } from '../../../../components/ui/Field'
import { Input } from '../../../../components/ui/Input'
import { FormDialog } from '../../../../components/ui/FormDialog'

export interface BrandFormProps {
  //Lookup или Details — для переименования достаточно lookup-полей
  brand?: CarBrandLookup | CarBrandDetails
  onClose: () => void
}

interface Values extends Record<string, unknown> {
  name: string
}

export function BrandForm({ brand, onClose }: BrandFormProps) {
  const isEdit = Boolean(brand)
  const create = useCreateResource('car-brands', { silentError: true, onSuccess: onClose })
  const change = useChangeResource('car-brands', { silentError: true, onSuccess: onClose })
  const form = useFormState<Values>({ name: brand?.name ?? '' })
  const error = create.error ?? change.error

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(form.values, { name: [required('Укажите название марки')] })
    if (Object.keys(nextErrors).length > 0) {
      form.setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }
    const name = form.values.name.trim()
    if (isEdit && brand) {
      if (name === brand.name) onClose()
      else change.mutate({ id: brand.id, label: brand.name, patch: { name } })
    } else {
      create.mutate({ name })
    }
  }

  return (
    <FormDialog
      title={isEdit ? 'Переименовать марку' : 'Новая марка'}
      description={isEdit ? `Текущее название: ${brand?.name}` : undefined}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Сохранить' : 'Создать марку'}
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
