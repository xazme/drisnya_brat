import type { FormEvent } from 'react'
import { useCreatePartCompatibility } from '../../api/partLinkCreate'
import type { VehiclePartDetails, VehiclePartLookup } from '../../api/types'
import { useVehicles } from '../../../../domain/vehicle/queries'
import { VehicleCascadeFields } from '../../../../domain/vehicle/components/VehicleCascadeFields'
import { useFormState } from '../../../../lib/useForm'
import { focusFirstError, required, validate } from '../../../../lib/validate'
import { Field } from '../../../../components/ui/Field'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { VehicleSelect } from '../selects'
import { vehicleFilterParams } from '../vehicleFilters'
import { FormDialog } from '../../../../components/ui/FormDialog'

interface Values extends Record<string, unknown> {
  carBrandId: string
  brandModelId: string
  modelGenerationId: string
  generationBodyId: string
  q: string
  vehicleId: string
}

export interface PartCompatibilityFormProps {
  part: VehiclePartLookup | VehiclePartDetails
  onClose: () => void
}

export function PartCompatibilityForm({ part, onClose }: PartCompatibilityFormProps) {
  const create = useCreatePartCompatibility(part.id, { onSuccess: onClose })
  const form = useFormState<Values>({
    carBrandId: '',
    brandModelId: '',
    modelGenerationId: '',
    generationBodyId: '',
    q: '',
    vehicleId: '',
  })
  const { values, setField, setFields, errors, setErrors } = form
  const vehicles = useVehicles(
    vehicleFilterParams({
      carBrandId: values.carBrandId,
      brandModelId: values.brandModelId,
      modelGenerationId: values.modelGenerationId,
      generationBodyId: values.generationBodyId,
      q: values.q,
    }),
  )

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(values, { vehicleId: [required('Выберите автомобиль')] })
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }
    const vehicle = vehicles.data?.items.find((item) => item.id === values.vehicleId)
    create.mutate({ vehicleId: values.vehicleId, vehicle })
  }

  const filters = {
    carBrandId: values.carBrandId,
    brandModelId: values.brandModelId,
    modelGenerationId: values.modelGenerationId,
    generationBodyId: values.generationBodyId,
    q: values.q,
  }

  return (
    <FormDialog
      title="Добавить совместимый автомобиль"
      description={`Запчасть: ${part.partName}. Уточните автомобиль фильтрами или поиском`}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel="Добавить"
      isPending={create.isPending}
      error={create.error}
      size="lg"
    >
      <VehicleCascadeFields
        value={{
          carBrandId: values.carBrandId,
          brandModelId: values.brandModelId,
          modelGenerationId: values.modelGenerationId,
          generationBodyId: values.generationBodyId,
        }}
        onChange={(patch) => setFields({ ...patch, vehicleId: '' })}
      />
      <Field label="Поиск по автомобилям" name="q" hint="Например, Camry или 2AR-FE">
        <SearchInput
          className="search--block"
          value={values.q}
          onChange={(value) => setFields({ q: value, vehicleId: '' })}
          placeholder="Марка, модель, поколение, код двигателя…"
          debounce={300}
        />
      </Field>
      <Field
        label="Автомобиль"
        name="vehicleId"
        error={errors.vehicleId}
        required
        hint={vehicles.data?.hasNext ? 'Показаны первые 100 автомобилей — уточните фильтры или поиск' : undefined}
      >
        <VehicleSelect
          filters={filters}
          value={values.vehicleId}
          onChange={(event) => setField('vehicleId', event.target.value)}
          data-autofocus
        />
      </Field>
    </FormDialog>
  )
}
