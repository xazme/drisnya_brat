import type { FormEvent } from 'react'
import { useChangeResource, useCreateResource } from '../../api/mutations'
import type { ChangePatch } from '../../api/resources'
import { enumLabel, enumOptions } from '../../api/types'
import type { BodyType, GenerationBodyLookup, ModelGenerationLookup } from '../../api/types'
import { useFormState } from '../../../../lib/useForm'
import { focusFirstError, required, validate } from '../../../../lib/validate'
import { Field, FieldRow } from '../../../../components/ui/Field'
import { Input } from '../../../../components/ui/Input'
import { Select } from '../../../../components/ui/Select'
import { FormDialog } from '../../../../components/ui/FormDialog'

interface Values extends Record<string, unknown> {
  code: string
  bodyType: BodyType | ''
}

export interface BodyFormProps {
  body?: GenerationBodyLookup
  generation?: ModelGenerationLookup
  onClose: () => void
}

export function BodyForm({ body, generation, onClose }: BodyFormProps) {
  const isEdit = Boolean(body)
  const create = useCreateResource('generation-bodies', { silentError: true, onSuccess: onClose })
  const change = useChangeResource('generation-bodies', { silentError: true, onSuccess: onClose })
  const form = useFormState<Values>({ code: body?.code ?? '', bodyType: body?.bodyType ?? '' })
  const error = create.error ?? change.error

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(form.values, {
      code: [required('Укажите код кузова, например XV70')],
      bodyType: [required('Выберите тип кузова')],
    })
    if (Object.keys(nextErrors).length > 0) {
      form.setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }
    const code = form.values.code.trim()
    const bodyType = form.values.bodyType as BodyType

    if (isEdit && body) {
      const patch: ChangePatch<'generation-bodies'> = {}
      if (code !== body.code) patch.code = code
      if (bodyType !== body.bodyType) patch.bodyType = bodyType
      if (Object.keys(patch).length === 0) {
        onClose()
        return
      }
      change.mutate({ id: body.id, label: body.code, patch })
    } else if (generation) {
      create.mutate({ modelGenerationId: generation.id, code, bodyType })
    }
  }

  const description = isEdit
    ? [generation ? `Поколение: ${generation.name}` : null, body ? enumLabel('bodyType', body.bodyType) : null]
        .filter(Boolean)
        .join(' · ') || undefined
    : generation
      ? `Поколение: ${generation.name}`
      : undefined

  return (
    <FormDialog
      title={isEdit ? 'Изменить кузов' : 'Новый кузов'}
      description={description}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Сохранить' : 'Создать кузов'}
      isPending={create.isPending || change.isPending}
      error={error}
    >
      <FieldRow>
        <Field label="Код кузова" name="code" error={form.errors.code} required hint="Например, XV70 или E70">
          <Input
            value={form.values.code}
            onChange={(event) => form.setField('code', event.target.value)}
            maxLength={100}
            autoComplete="off"
            spellCheck={false}
            data-autofocus
          />
        </Field>
        <Field label="Тип кузова" name="bodyType" error={form.errors.bodyType} required>
          <Select
            options={enumOptions('bodyType')}
            placeholder="Выберите тип…"
            value={form.values.bodyType}
            onChange={(event) => form.setField('bodyType', event.target.value as BodyType | '')}
          />
        </Field>
      </FieldRow>
    </FormDialog>
  )
}
