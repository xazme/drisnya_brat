import type { FormEvent } from 'react'
import { useChangeResource, useCreateResource } from '../../api/mutations'
import type { OemLookup } from '../../api/types'
import { useFormState } from '../../../../lib/useForm'
import { focusFirstError, required, validate } from '../../../../lib/validate'
import { Field } from '../../../../components/ui/Field'
import { Input } from '../../../../components/ui/Input'
import { FormDialog } from '../../../../components/ui/FormDialog'

interface Values extends Record<string, unknown> {
  oem: string
}

export interface OemFormProps {
  oem?: OemLookup
  onClose: () => void
}

export function OemForm({ oem, onClose }: OemFormProps) {
  const isEdit = Boolean(oem)
  const create = useCreateResource('oems', { silentError: true, onSuccess: onClose })
  const change = useChangeResource('oems', { silentError: true, onSuccess: onClose })
  const form = useFormState<Values>({ oem: oem?.oem ?? '' })
  const error = create.error ?? change.error

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(form.values, { oem: [required('Укажите OEM-номер')] })
    if (Object.keys(nextErrors).length > 0) {
      form.setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }
    const number = form.values.oem.trim()
    if (isEdit && oem) {
      if (number === oem.oem) onClose()
      else change.mutate({ id: oem.id, label: oem.oem, patch: { number } })
    } else {
      create.mutate({ oem: number })
    }
  }

  return (
    <FormDialog
      title={isEdit ? 'Изменить OEM-номер' : 'Новый OEM-номер'}
      description={
        isEdit && oem
          ? `Текущее значение: ${oem.oem}${oem.oemNormalized ? ` · нормализованное ${oem.oemNormalized}` : ''}`
          : 'Номер в исходном написании; нормализованный вид вычисляется на сервере'
      }
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Сохранить' : 'Создать OEM-номер'}
      isPending={create.isPending || change.isPending}
      error={error}
      size="sm"
    >
      <Field label="OEM-номер" name="oem" error={form.errors.oem} required hint="Например, 04465-33470">
        <Input
          value={form.values.oem}
          onChange={(event) => form.setField('oem', event.target.value)}
          maxLength={200}
          autoComplete="off"
          spellCheck={false}
          data-autofocus
        />
      </Field>
    </FormDialog>
  )
}
