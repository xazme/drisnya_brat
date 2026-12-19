import type { FormEvent } from 'react'
import { useChangeResource, useCreateResource } from '../../api/mutations'
import type { ChangePatch } from '../../api/resources'
import type { PartNameLookup } from '../../api/types'
import { useFormState } from '../../../../lib/useForm'
import { focusFirstError, isEmpty, required, validate } from '../../../../lib/validate'
import { Field, FieldRow } from '../../../../components/ui/Field'
import { Input } from '../../../../components/ui/Input'
import { FormDialog } from '../../../../components/ui/FormDialog'

const prefixRule = (value: unknown): string | undefined => {
  if (isEmpty(value)) return 'Укажите префикс артикула'
  const number = Number(value)
  if (!Number.isInteger(number) || number < 0) return 'Префикс — целое неотрицательное число'
  if (!Number.isSafeInteger(number)) return 'Слишком большое число'
  return undefined
}

interface Values extends Record<string, unknown> {
  name: string
  articlePrefix: string
}

export interface PartNameFormProps {
  partName?: PartNameLookup
  onClose: () => void
}

export function PartNameForm({ partName, onClose }: PartNameFormProps) {
  const isEdit = Boolean(partName)
  const create = useCreateResource('part-names', { silentError: true, onSuccess: onClose })
  const change = useChangeResource('part-names', { silentError: true, onSuccess: onClose })
  const form = useFormState<Values>({
    name: partName?.name ?? '',
    articlePrefix: partName ? String(partName.articlePrefix) : '',
  })
  const error = create.error ?? change.error

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(form.values, {
      name: [required('Укажите название запчасти')],
      articlePrefix: [prefixRule],
    })
    if (Object.keys(nextErrors).length > 0) {
      form.setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }
    const name = form.values.name.trim()
    const articlePrefix = Number(form.values.articlePrefix)

    if (isEdit && partName) {
      const patch: ChangePatch<'part-names'> = {}
      if (name !== partName.name) patch.name = name
      if (articlePrefix !== partName.articlePrefix) patch.articlePrefix = articlePrefix
      if (Object.keys(patch).length === 0) {
        onClose()
        return
      }
      change.mutate({ id: partName.id, label: partName.name, patch })
    } else {
      create.mutate({ name, articlePrefix })
    }
  }

  return (
    <FormDialog
      title={isEdit ? 'Изменить название запчасти' : 'Новое название запчасти'}
      description={isEdit ? `Текущее название: ${partName?.name}` : 'Название и числовой префикс артикула'}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Сохранить' : 'Создать название'}
      isPending={create.isPending || change.isPending}
      error={error}
    >
      <FieldRow>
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
        <Field
          label="Префикс артикула"
          name="articlePrefix"
          error={form.errors.articlePrefix}
          required
          hint="Целое число, например 1200"
        >
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            placeholder="1200…"
            value={form.values.articlePrefix}
            onChange={(event) => form.setField('articlePrefix', event.target.value)}
          />
        </Field>
      </FieldRow>
    </FormDialog>
  )
}
