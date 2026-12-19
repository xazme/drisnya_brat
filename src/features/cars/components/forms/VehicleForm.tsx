import type { FormEvent } from 'react'
import { useCreateResource } from '../../api/mutations'
import type { CreateResourceOptions } from '../../api/mutations'
import type { IdResponse } from '../../api/types'
import { useFormState } from '../../../../lib/useForm'
import { focusFirstError, required, validate } from '../../../../lib/validate'
import { BodySelect, BrandSelect, GenerationSelect, ModelSelect } from '../../../../domain/vehicle/components/hierarchySelects'
import { EngineSelect, GearboxSelect, PowerTrainSelect, SpecSelect } from '../powertrainSelects'
import { Field, FieldRow } from '../../../../components/ui/Field'
import { FormDialog } from '../../../../components/ui/FormDialog'

interface Values extends Record<string, unknown> {
  carBrandId: string
  brandModelId: string
  modelGenerationId: string
  generationBodyId: string
  vehicleSpecId: string
  ptBrandId: string
  engineId: string
  gearboxId: string
  powerTrainId: string
}

const EMPTY_SPEC = { brandModelId: '', modelGenerationId: '', generationBodyId: '', vehicleSpecId: '' }
const EMPTY_TRAIN = { engineId: '', gearboxId: '', powerTrainId: '' }

export interface VehicleFormProps {
  defaults?: { carBrandId?: string; engineId?: string; gearboxId?: string }
  successAction?: CreateResourceOptions<'vehicles'>['successAction']
  onClose: () => void
  onCreated: (created: IdResponse) => void
}

// Автомобиль = спецификация (кузов + руль) + силовой агрегат.
// Обе цепочки выбираются каскадом; смена родителя сбрасывает детей
export function VehicleForm({ defaults, successAction, onClose, onCreated }: VehicleFormProps) {
  const create = useCreateResource('vehicles', { silentError: true, onSuccess: onCreated, successAction })
  const form = useFormState<Values>({
    carBrandId: defaults?.carBrandId ?? '',
    ...EMPTY_SPEC,
    ptBrandId: defaults?.carBrandId ?? '',
    engineId: defaults?.engineId ?? '',
    gearboxId: defaults?.gearboxId ?? '',
    powerTrainId: '',
  })
  const { values, setField, setFields, errors, setErrors } = form

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(values, {
      vehicleSpecId: [required('Выберите спецификацию')],
      powerTrainId: [required('Выберите силовой агрегат')],
    })
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }
    create.mutate({ vehicleSpecId: values.vehicleSpecId, powerTrainId: values.powerTrainId })
  }

  return (
    <FormDialog
      title="Новый автомобиль"
      description="Сначала выберите спецификацию (марка → модель → поколение → кузов → руль), затем силовой агрегат"
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel="Создать автомобиль"
      isPending={create.isPending}
      error={create.error}
      size="lg"
    >
      <fieldset className="form-group">
        <legend>Спецификация</legend>
        <FieldRow>
          <Field label="Марка" name="carBrandId">
            <BrandSelect
              value={values.carBrandId}
              onChange={(event) =>
                setFields({
                  carBrandId: event.target.value,
                  ...EMPTY_SPEC,
                  ptBrandId: event.target.value,
                  ...EMPTY_TRAIN,
                })
              }
            />
          </Field>
          <Field label="Модель" name="brandModelId">
            <ModelSelect
              carBrandId={values.carBrandId}
              value={values.brandModelId}
              onChange={(event) =>
                setFields({ brandModelId: event.target.value, modelGenerationId: '', generationBodyId: '', vehicleSpecId: '' })
              }
            />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field label="Поколение" name="modelGenerationId">
            <GenerationSelect
              brandModelId={values.brandModelId}
              value={values.modelGenerationId}
              onChange={(event) =>
                setFields({ modelGenerationId: event.target.value, generationBodyId: '', vehicleSpecId: '' })
              }
            />
          </Field>
          <Field label="Кузов" name="generationBodyId">
            <BodySelect
              modelGenerationId={values.modelGenerationId}
              value={values.generationBodyId}
              onChange={(event) => setFields({ generationBodyId: event.target.value, vehicleSpecId: '' })}
            />
          </Field>
        </FieldRow>
        <Field label="Спецификация (положение руля)" name="vehicleSpecId" error={errors.vehicleSpecId} required>
          <SpecSelect
            generationBodyId={values.generationBodyId}
            value={values.vehicleSpecId}
            onChange={(event) => setField('vehicleSpecId', event.target.value)}
          />
        </Field>
      </fieldset>
      <fieldset className="form-group">
        <legend>Силовой агрегат</legend>
        <FieldRow>
          <Field label="Марка" name="ptBrandId" hint="По умолчанию — марка спецификации">
            <BrandSelect
              value={values.ptBrandId}
              onChange={(event) => setFields({ ptBrandId: event.target.value, ...EMPTY_TRAIN })}
            />
          </Field>
          <Field label="Двигатель" name="engineId">
            <EngineSelect
              carBrandId={values.ptBrandId || undefined}
              value={values.engineId}
              onChange={(event) => setFields({ engineId: event.target.value, powerTrainId: '' })}
            />
          </Field>
          <Field label="Коробка передач" name="gearboxId">
            <GearboxSelect
              carBrandId={values.ptBrandId || undefined}
              value={values.gearboxId}
              onChange={(event) => setFields({ gearboxId: event.target.value, powerTrainId: '' })}
            />
          </Field>
        </FieldRow>
        <Field
          label="Силовой агрегат"
          name="powerTrainId"
          error={errors.powerTrainId}
          required
          hint="Если нужного агрегата нет — сначала создайте его на странице «Силовые агрегаты»"
        >
          <PowerTrainSelect
            carBrandId={values.ptBrandId || undefined}
            engineId={values.engineId || undefined}
            gearboxId={values.gearboxId || undefined}
            value={values.powerTrainId}
            onChange={(event) => setField('powerTrainId', event.target.value)}
          />
        </Field>
      </fieldset>
    </FormDialog>
  )
}
