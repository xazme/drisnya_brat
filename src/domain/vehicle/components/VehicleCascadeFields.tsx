import type { LookupScope } from '../../../catalog/components/selectHelpers'
import { Field, FieldRow } from '../../../components/ui/Field'
import { BodySelect, BrandSelect, GenerationSelect, ModelSelect } from './hierarchySelects'

export interface VehicleCascadeValue {
  carBrandId: string
  brandModelId: string
  modelGenerationId: string
  generationBodyId: string
}

export interface VehicleCascadeFieldsProps {
  value: VehicleCascadeValue
  onChange: (patch: VehicleCascadeValue) => void
  scope?: LookupScope
  // 'rows' — пары полей для форм, 'flat' — отдельные поля для сетки фильтров
  layout?: 'rows' | 'flat'
}

// Каскадные селекты иерархии: смена родителя сбрасывает выбранных потомков
export function VehicleCascadeFields({ value, onChange, scope = 'active', layout = 'rows' }: VehicleCascadeFieldsProps) {
  const brand = (
    <Field label="Марка" name="carBrandId">
      <BrandSelect
        scope={scope}
        value={value.carBrandId}
        onChange={(event) =>
          onChange({
            carBrandId: event.target.value,
            brandModelId: '',
            modelGenerationId: '',
            generationBodyId: '',
          })
        }
      />
    </Field>
  )
  const model = (
    <Field label="Модель" name="brandModelId">
      <ModelSelect
        scope={scope}
        carBrandId={value.carBrandId || undefined}
        value={value.brandModelId}
        onChange={(event) =>
          onChange({
            carBrandId: value.carBrandId,
            brandModelId: event.target.value,
            modelGenerationId: '',
            generationBodyId: '',
          })
        }
      />
    </Field>
  )
  const generation = (
    <Field label="Поколение" name="modelGenerationId">
      <GenerationSelect
        scope={scope}
        brandModelId={value.brandModelId || undefined}
        value={value.modelGenerationId}
        onChange={(event) =>
          onChange({
            carBrandId: value.carBrandId,
            brandModelId: value.brandModelId,
            modelGenerationId: event.target.value,
            generationBodyId: '',
          })
        }
      />
    </Field>
  )
  const body = (
    <Field label="Кузов" name="generationBodyId">
      <BodySelect
        scope={scope}
        modelGenerationId={value.modelGenerationId || undefined}
        value={value.generationBodyId}
        onChange={(event) =>
          onChange({
            carBrandId: value.carBrandId,
            brandModelId: value.brandModelId,
            modelGenerationId: value.modelGenerationId,
            generationBodyId: event.target.value,
          })
        }
      />
    </Field>
  )

  if (layout === 'flat') {
    return (
      <>
        {brand}
        {model}
        {generation}
        {body}
      </>
    )
  }
  return (
    <>
      <FieldRow>
        {brand}
        {model}
      </FieldRow>
      <FieldRow>
        {generation}
        {body}
      </FieldRow>
    </>
  )
}
