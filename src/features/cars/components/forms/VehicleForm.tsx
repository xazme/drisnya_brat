import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useCreateResource } from '../../api/mutations'
import type { CreateResourceOptions } from '../../api/mutations'
import { useBrands, useEngines, useGearboxes, usePowerTrains, useVehicleSpecs } from '../../api/queries'
import type { IdResponse, PowerTrainLookup, VehicleSpecLookup } from '../../api/types'
import { useFormState } from '../../../../lib/useForm'
import { BodySelect, BrandSelect, GenerationSelect, ModelSelect } from '../../../../domain/vehicle/components/hierarchySelects'
import { enumLabel, enumOptions } from '../../../../domain/vehicle/enums'
import type { MarketSpec, WheelDrive, WheelPosition } from '../../../../domain/vehicle/enums'
import { EngineSelect, GearboxSelect } from '../powertrainSelects'
import { Button, Spinner } from '../../../../components/ui/Button'
import { Combobox } from '../../../../components/ui/Combobox'
import { Field, FieldRow } from '../../../../components/ui/Field'
import { FormDialog } from '../../../../components/ui/FormDialog'
import { Icon } from '../../../../components/ui/Icon'
import { cx } from '../../../../lib/cx'
import { EngineForm } from './EngineForm'
import { GearboxForm } from './GearboxForm'

interface Values extends Record<string, unknown> {
  carBrandId: string
  brandModelId: string
  modelGenerationId: string
  generationBodyId: string
  wheelPosition: WheelPosition | ''
  marketSpec: MarketSpec | ''
  vehicleSpecId: string
  ptBrandId: string
  engineId: string
  gearboxId: string
  ptWheelDrive: WheelDrive | ''
  powerTrainId: string
}

const EMPTY_SPEC_DETAILS = {
  wheelPosition: '' as WheelPosition | '',
  marketSpec: '' as MarketSpec | '',
  vehicleSpecId: '',
}
const EMPTY_SPEC = {
  brandModelId: '',
  modelGenerationId: '',
  generationBodyId: '',
  ...EMPTY_SPEC_DETAILS,
}
const EMPTY_TRAIN = {
  engineId: '',
  gearboxId: '',
  ptWheelDrive: '' as WheelDrive | '',
  powerTrainId: '',
}

export interface VehicleFormProps {
  defaults?: { carBrandId?: string; engineId?: string; gearboxId?: string }
  successAction?: CreateResourceOptions<'vehicles'>['successAction']
  onClose: () => void
  onCreated: (created: IdResponse) => void
}

type NestedForm = 'engine' | 'gearbox' | null

// Конструктор автомобиля: слева параметры, справа — подходящие варианты из базы.
// Можно выбрать существующую спецификацию/агрегат или быстро создать отсутствующий
export function VehicleForm({ defaults, successAction, onClose, onCreated }: VehicleFormProps) {
  const create = useCreateResource('vehicles', { silentError: true, onSuccess: onCreated, successAction })
  const form = useFormState<Values>({
    carBrandId: defaults?.carBrandId ?? '',
    ...EMPTY_SPEC,
    ptBrandId: defaults?.carBrandId ?? '',
    ...EMPTY_TRAIN,
    engineId: defaults?.engineId ?? '',
    gearboxId: defaults?.gearboxId ?? '',
  })
  const { values, setField, setFields, errors, setErrors } = form
  const [nestedForm, setNestedForm] = useState<NestedForm>(null)

  const specsQuery = useVehicleSpecs({ generationBodyId: values.generationBodyId || undefined })
  const specs = useMemo(
    () => (specsQuery.data ?? []).filter((spec) => !spec.isDeleted),
    [specsQuery.data],
  )
  const trainsQuery = usePowerTrains({
    engineId: values.engineId || undefined,
    gearboxId: values.gearboxId || undefined,
    includeDeleted: false,
  })
  const { data: engines } = useEngines({ includeDeleted: true })
  const { data: gearboxes } = useGearboxes({ includeDeleted: true })
  const { data: brands } = useBrands({ includeDeleted: true })

  const engineById = useMemo(() => new Map((engines ?? []).map((engine) => [engine.id, engine])), [engines])
  const gearboxById = useMemo(
    () => new Map((gearboxes ?? []).map((gearbox) => [gearbox.id, gearbox])),
    [gearboxes],
  )
  const selectedPtBrand = (brands ?? []).find((brand) => brand.id === values.ptBrandId)

  const hasBody = Boolean(values.generationBodyId)
  const noSpecs = hasBody && !specsQuery.isPending && !specsQuery.error && specs.length === 0
  const matchingSpecs = useMemo(
    () =>
      specs.filter(
        (spec) =>
          (!values.wheelPosition || spec.wheelPosition === values.wheelPosition) &&
          (!values.marketSpec || spec.marketSpec === values.marketSpec),
      ),
    [specs, values.wheelPosition, values.marketSpec],
  )
  const exactSpec = useMemo(
    () =>
      values.wheelPosition && values.marketSpec
        ? specs.find(
            (spec) =>
              spec.wheelPosition === values.wheelPosition && spec.marketSpec === values.marketSpec,
          )
        : undefined,
    [specs, values.wheelPosition, values.marketSpec],
  )
  const canCreateSpec = Boolean(
    values.generationBodyId && values.wheelPosition && values.marketSpec && !exactSpec,
  )

  const hasTrainParams = Boolean(
    values.ptBrandId || values.engineId || values.gearboxId || values.ptWheelDrive,
  )
  const matchingTrains = useMemo(
    () =>
      (trainsQuery.data ?? []).filter((train) => {
        if (train.isDeleted) return false
        if (values.ptBrandId && engineById.get(train.engineId)?.carBrandId !== values.ptBrandId) {
          return false
        }
        if (values.engineId && train.engineId !== values.engineId) return false
        if (values.gearboxId && train.gearboxId !== values.gearboxId) return false
        if (values.ptWheelDrive && train.wheelDrive !== values.ptWheelDrive) return false
        return true
      }),
    [
      trainsQuery.data,
      engineById,
      values.ptBrandId,
      values.engineId,
      values.gearboxId,
      values.ptWheelDrive,
    ],
  )
  const exactTrain = useMemo(
    () =>
      values.engineId && values.gearboxId && values.ptWheelDrive
        ? (trainsQuery.data ?? []).find(
            (train) =>
              !train.isDeleted &&
              train.engineId === values.engineId &&
              train.gearboxId === values.gearboxId &&
              train.wheelDrive === values.ptWheelDrive,
          )
        : undefined,
    [trainsQuery.data, values.engineId, values.gearboxId, values.ptWheelDrive],
  )
  const canCreateTrain = Boolean(
    values.engineId && values.gearboxId && values.ptWheelDrive && !exactTrain,
  )

  const createSpec = useCreateResource('vehicle-specs', {
    silentError: true,
    onSuccess: (created) => {
      setField('vehicleSpecId', created.id)
      clearError('vehicleSpecId')
    },
  })
  const createTrain = useCreateResource('power-trains', {
    silentError: true,
    onSuccess: (created) => {
      setField('powerTrainId', created.id)
      clearError('powerTrainId')
    },
  })

  function clearError(key: 'vehicleSpecId' | 'powerTrainId') {
    if (!errors[key]) return
    const next = { ...errors }
    delete next[key]
    setErrors(next)
  }

  function handleSelectSpec(spec: VehicleSpecLookup) {
    setFields({
      vehicleSpecId: spec.id,
      wheelPosition: spec.wheelPosition,
      marketSpec: spec.marketSpec,
    })
    clearError('vehicleSpecId')
  }

  function handleCreateSpec() {
    if (!values.generationBodyId || !values.wheelPosition || !values.marketSpec) return
    createSpec.mutate({
      generationBodyId: values.generationBodyId,
      wheelPosition: values.wheelPosition,
      marketSpec: values.marketSpec,
    })
  }

  function handleSelectTrain(train: PowerTrainLookup) {
    const engine = engineById.get(train.engineId)
    setFields({
      powerTrainId: train.id,
      engineId: train.engineId,
      gearboxId: train.gearboxId,
      ptWheelDrive: train.wheelDrive,
      ptBrandId: engine?.carBrandId ?? values.ptBrandId,
    })
    clearError('powerTrainId')
  }

  function handleCreateTrain() {
    if (!values.engineId || !values.gearboxId || !values.ptWheelDrive) return
    createTrain.mutate({
      engineId: values.engineId,
      gearboxId: values.gearboxId,
      wheelDrive: values.ptWheelDrive,
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!values.vehicleSpecId) nextErrors.vehicleSpecId = 'Выберите спецификацию в списке справа'
    if (!values.powerTrainId) nextErrors.powerTrainId = 'Выберите силовой агрегат в списке справа'
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    create.mutate({ vehicleSpecId: values.vehicleSpecId, powerTrainId: values.powerTrainId })
  }

  const specEmptyText = !hasBody
    ? 'Сначала выберите кузов слева'
    : noSpecs
      ? 'У выбранного кузова нет спецификаций'
      : values.wheelPosition || values.marketSpec
        ? 'Нет подходящих спецификаций — измените параметры или создайте новую'
        : 'Спецификаций пока нет'

  return (
    <>
      <FormDialog
        title="Новый автомобиль"
        description="Слева задайте параметры, справа выберите подходящий вариант из базы или создайте отсутствующий"
        onClose={onClose}
        onSubmit={handleSubmit}
        submitLabel="Создать автомобиль"
        isPending={create.isPending}
        error={create.error}
        size="xl"
      >
        <div className="vehicle-builder">
          <div className="vehicle-builder__params">
            <fieldset className="form-group">
              <legend>Автомобиль</legend>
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
                      setFields({
                        brandModelId: event.target.value,
                        modelGenerationId: '',
                        generationBodyId: '',
                        ...EMPTY_SPEC_DETAILS,
                      })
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
                      setFields({
                        modelGenerationId: event.target.value,
                        generationBodyId: '',
                        ...EMPTY_SPEC_DETAILS,
                      })
                    }
                  />
                </Field>
                <Field label="Кузов" name="generationBodyId">
                  <BodySelect
                    modelGenerationId={values.modelGenerationId}
                    value={values.generationBodyId}
                    onChange={(event) =>
                      setFields({ generationBodyId: event.target.value, ...EMPTY_SPEC_DETAILS })
                    }
                  />
                </Field>
              </FieldRow>
              <FieldRow>
                <Field label="Руль" name="wheelPosition">
                  <Combobox
                    options={enumOptions('wheelPosition')}
                    placeholder={hasBody ? 'Выберите руль…' : 'Сначала выберите кузов'}
                    value={values.wheelPosition}
                    disabled={!hasBody}
                    onChange={(event) =>
                      setFields({
                        wheelPosition: event.target.value as WheelPosition | '',
                        vehicleSpecId: '',
                      })
                    }
                  />
                </Field>
                <Field label="Рынок" name="marketSpec">
                  <Combobox
                    options={enumOptions('marketSpec')}
                    placeholder={hasBody ? 'Выберите рынок…' : 'Сначала выберите кузов'}
                    value={values.marketSpec}
                    disabled={!hasBody}
                    onChange={(event) =>
                      setFields({
                        marketSpec: event.target.value as MarketSpec | '',
                        vehicleSpecId: '',
                      })
                    }
                  />
                </Field>
              </FieldRow>
            </fieldset>

            <fieldset className="form-group">
              <legend>Силовой агрегат</legend>
              <FieldRow>
                <Field label="Марка" name="ptBrandId" hint="По умолчанию — марка автомобиля">
                  <BrandSelect
                    value={values.ptBrandId}
                    onChange={(event) =>
                      setFields({ ptBrandId: event.target.value, ...EMPTY_TRAIN })
                    }
                  />
                </Field>
                <Field label="Двигатель" name="engineId">
                  <EngineSelect
                    carBrandId={values.ptBrandId || undefined}
                    value={values.engineId}
                    onChange={(event) =>
                      setFields({ engineId: event.target.value, powerTrainId: '' })
                    }
                  />
                </Field>
              </FieldRow>
              <FieldRow>
                <Field label="Коробка передач" name="gearboxId">
                  <GearboxSelect
                    carBrandId={values.ptBrandId || undefined}
                    value={values.gearboxId}
                    onChange={(event) =>
                      setFields({ gearboxId: event.target.value, powerTrainId: '' })
                    }
                  />
                </Field>
                <Field label="Привод" name="ptWheelDrive">
                  <Combobox
                    options={enumOptions('wheelDrive')}
                    placeholder="Любой"
                    value={values.ptWheelDrive}
                    onChange={(event) =>
                      setFields({
                        ptWheelDrive: event.target.value as WheelDrive | '',
                        powerTrainId: '',
                      })
                    }
                  />
                </Field>
              </FieldRow>
            </fieldset>
          </div>

          <aside className="vehicle-builder__variants">
            <section className="vehicle-builder__section">
              <div className="vehicle-builder__head">
                <h3 className="vehicle-builder__title">Спецификация</h3>
                {specsQuery.isPending && hasBody ? <Spinner size={14} /> : null}
              </div>
              {specsQuery.error ? (
                <div className="field__error" role="alert">
                  {specsQuery.error.message}
                </div>
              ) : matchingSpecs.length > 0 ? (
                <div className="variant-list">
                  {matchingSpecs.map((spec) => {
                    const active = values.vehicleSpecId === spec.id
                    return (
                      <button
                        key={spec.id}
                        type="button"
                        className={cx('variant-card', active && 'is-selected')}
                        aria-pressed={active}
                        onClick={() => handleSelectSpec(spec)}
                      >
                        <span className="variant-card__main">
                          <span className="variant-card__title">
                            {enumLabel('wheelPosition', spec.wheelPosition)}
                          </span>
                          <span className="variant-card__sub">
                            {enumLabel('marketSpec', spec.marketSpec)}
                          </span>
                        </span>
                        {active ? <Icon name="check-circle" size={16} /> : null}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="vehicle-builder__empty">{specEmptyText}</div>
              )}
              {canCreateSpec && values.wheelPosition && values.marketSpec ? (
                <button
                  type="button"
                  className="variant-card variant-card--create"
                  disabled={createSpec.isPending}
                  onClick={handleCreateSpec}
                >
                  <Icon name="plus" size={15} />
                  <span className="variant-card__main">
                    <span className="variant-card__title">Создать спецификацию</span>
                    <span className="variant-card__sub">
                      {enumLabel('wheelPosition', values.wheelPosition)} ·{' '}
                      {enumLabel('marketSpec', values.marketSpec)}
                    </span>
                  </span>
                </button>
              ) : null}
              {createSpec.error ? (
                <div className="field__error" role="alert">
                  {createSpec.error.message}
                </div>
              ) : null}
              {errors.vehicleSpecId ? (
                <div className="field__error" role="alert">
                  {errors.vehicleSpecId}
                </div>
              ) : null}
            </section>

            <section className="vehicle-builder__section">
              <div className="vehicle-builder__head">
                <h3 className="vehicle-builder__title">Силовой агрегат</h3>
                <span className="inline">
                  <Button
                    variant="ghost"
                    size="sm"
                    icon="plus"
                    disabled={!values.ptBrandId}
                    title="Создать двигатель"
                    onClick={() => setNestedForm('engine')}
                  >
                    Двигатель
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon="plus"
                    disabled={!values.ptBrandId}
                    title="Создать КПП"
                    onClick={() => setNestedForm('gearbox')}
                  >
                    КПП
                  </Button>
                </span>
              </div>
              {trainsQuery.error ? (
                <div className="field__error" role="alert">
                  {trainsQuery.error.message}
                </div>
              ) : !hasTrainParams ? (
                <div className="vehicle-builder__empty">
                  Выберите марку, двигатель и КПП слева — покажем существующие агрегаты
                </div>
              ) : trainsQuery.isPending ? (
                <div className="vehicle-builder__empty">
                  <Spinner size={14} />
                </div>
              ) : matchingTrains.length > 0 ? (
                <div className="variant-list">
                  {matchingTrains.map((train) => {
                    const active = values.powerTrainId === train.id
                    const engine = engineById.get(train.engineId)
                    const gearbox = gearboxById.get(train.gearboxId)
                    return (
                      <button
                        key={train.id}
                        type="button"
                        className={cx('variant-card', active && 'is-selected')}
                        aria-pressed={active}
                        onClick={() => handleSelectTrain(train)}
                      >
                        <span className="variant-card__main">
                          <span className="variant-card__title mono">
                            {engine?.code ?? '—'} + {gearbox?.code ?? '—'}
                          </span>
                          <span className="variant-card__sub">
                            {enumLabel('wheelDrive', train.wheelDrive)}
                          </span>
                        </span>
                        {active ? <Icon name="check-circle" size={16} /> : null}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="vehicle-builder__empty">
                  {canCreateTrain
                    ? 'Такого агрегата ещё нет — можно создать его ниже'
                    : 'Подходящих агрегатов нет'}
                </div>
              )}
              {canCreateTrain && values.engineId && values.gearboxId && values.ptWheelDrive ? (
                <button
                  type="button"
                  className="variant-card variant-card--create"
                  disabled={createTrain.isPending}
                  onClick={handleCreateTrain}
                >
                  <Icon name="plus" size={15} />
                  <span className="variant-card__main">
                    <span className="variant-card__title">Создать силовой агрегат</span>
                    <span className="variant-card__sub">
                      {engineById.get(values.engineId)?.code ?? '—'} +{' '}
                      {gearboxById.get(values.gearboxId)?.code ?? '—'} ·{' '}
                      {enumLabel('wheelDrive', values.ptWheelDrive)}
                    </span>
                  </span>
                </button>
              ) : null}
              {createTrain.error ? (
                <div className="field__error" role="alert">
                  {createTrain.error.message}
                </div>
              ) : null}
              {errors.powerTrainId ? (
                <div className="field__error" role="alert">
                  {errors.powerTrainId}
                </div>
              ) : null}
            </section>
          </aside>
        </div>
      </FormDialog>

      {nestedForm === 'engine' ? (
        <EngineForm
          brand={selectedPtBrand}
          onClose={() => setNestedForm(null)}
          onCreated={(created, body) =>
            setFields({ ptBrandId: body.carBrandId, engineId: created.id, powerTrainId: '' })
          }
        />
      ) : null}
      {nestedForm === 'gearbox' ? (
        <GearboxForm
          brand={selectedPtBrand}
          onClose={() => setNestedForm(null)}
          onCreated={(created, body) =>
            setFields({ ptBrandId: body.carBrandId, gearboxId: created.id, powerTrainId: '' })
          }
        />
      ) : null}
    </>
  )
}
