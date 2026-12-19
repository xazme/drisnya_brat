import { useMemo, useState } from 'react'
import { usePageTitle, useSearchParams } from '../../../core/router/routing'
import { useEngines, usePowerTrains } from '../api/queries'
import type { PowerTrainLookup } from '../api/types'
import { PowerTrainForm } from '../components/forms/PowerTrainForm'
import { BrandSelect } from '../../../domain/vehicle/components/hierarchySelects'
import { EngineSelect, GearboxSelect } from '../components/powertrainSelects'
import { PowerTrainsTable } from '../components/tables/PowerTrainsTable'
import { Button } from '../../../components/ui/Button'
import { Field } from '../../../components/ui/Field'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Switch } from '../../../components/ui/Switch'
import { useEntityActions } from '../components/useEntityActions'

// Силовые агрегаты: двигатель + КПП + привод. Фильтр по марке работает
// на клиенте (lookup-ответ не содержит марку — берём её из двигателя)
export default function PowerTrainsPage() {
  usePageTitle('Силовые агрегаты')
  const [params, setParams] = useSearchParams()
  const carBrandId = params.get('carBrandId') ?? ''
  const engineId = params.get('engineId') ?? ''
  const gearboxId = params.get('gearboxId') ?? ''
  const includeDeleted = params.get('deleted') === '1'
  const [dialog, setDialog] = useState<{ item?: PowerTrainLookup } | null>(null)
  const hasFilters = Boolean(carBrandId || engineId || gearboxId || includeDeleted)

  const { data: engines } = useEngines({ includeDeleted: true })
  const trains = usePowerTrains({ engineId: engineId || undefined, gearboxId: gearboxId || undefined, includeDeleted })
  const actions = useEntityActions('power-trains', { onEdit: (item) => setDialog({ item }) })

  const engineById = useMemo(() => new Map((engines ?? []).map((engine) => [engine.id, engine])), [engines])
  const items = useMemo(() => {
    const list = trains.data ?? []
    if (!carBrandId) return list
    return list.filter((train) => engineById.get(train.engineId)?.carBrandId === carBrandId)
  }, [trains.data, carBrandId, engineById])

  const openCreate = () => setDialog({})

  return (
    <div className="page">
      <PageHeader
        title="Силовые агрегаты"
        subtitle="Двигатель + коробка передач + привод. Агрегат выбирается при создании автомобиля"
        actions={
          <Button variant="primary" icon="plus" onClick={openCreate}>
            Добавить агрегат
          </Button>
        }
      />
      <div className="filters">
        <Field label="Марка">
          <BrandSelect scope="all" value={carBrandId} onChange={(event) => setParams({ carBrandId: event.target.value })} />
        </Field>
        <Field label="Двигатель">
          <EngineSelect
            scope="all"
            carBrandId={carBrandId || undefined}
            value={engineId}
            onChange={(event) => setParams({ engineId: event.target.value })}
          />
        </Field>
        <Field label="Коробка передач">
          <GearboxSelect
            scope="all"
            carBrandId={carBrandId || undefined}
            value={gearboxId}
            onChange={(event) => setParams({ gearboxId: event.target.value })}
          />
        </Field>
        <Field label="Удалённые">
          <Switch
            label="Показывать удалённые"
            checked={includeDeleted}
            onChange={(event) => setParams({ deleted: event.target.checked ? '1' : '' })}
          />
        </Field>
        <Field label="Фильтры">
          <Button
            block
            icon="close"
            disabled={!hasFilters}
            onClick={() => setParams({ carBrandId: '', engineId: '', gearboxId: '', deleted: '' })}
          >
            Сбросить
          </Button>
        </Field>
      </div>
      <PowerTrainsTable
        showBrand={!carBrandId}
        items={items}
        isLoading={trains.isPending}
        isFetching={trains.isFetching}
        error={trains.error}
        onRetry={trains.refetch}
        actions={actions}
        onCreate={
          <Button variant="primary" size="sm" icon="plus" onClick={openCreate}>
            Добавить агрегат
          </Button>
        }
      />
      {dialog ? (
        <PowerTrainForm
          train={dialog.item}
          defaults={{ carBrandId, engineId, gearboxId }}
          onClose={() => setDialog(null)}
        />
      ) : null}
    </div>
  )
}
