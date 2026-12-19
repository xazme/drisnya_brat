import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { Link } from '../../../../core/router/Router'
import { DataTable } from '../../../../components/ui/DataTable'
import type { DataColumn } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { EntityActions } from '../../../../catalog/components/EntityActions'
import { EnumText } from '../../../../domain/vehicle/components/EnumText'
import { StatusBadge } from '../StatusBadge'
import type { EntityActionsApi } from '../useEntityActions'
import { useEngines, useGearboxes } from '../../api/queries'
import type { PowerTrainLookup } from '../../api/types'
import { paths } from '../../paths'
import { DASH, formatCapacity } from '../../../../lib/format'
import { BrandLink } from '../BrandLink'
import { useBrandNames } from '../useBrandNames'
import type { TableQueries } from '../../../../components/ui/DataTable'

// Силовой агрегат = двигатель + КПП + привод. Названия агрегатов подтягиваются
// из справочников (в lookup-ответе только id)
export interface PowerTrainsTableProps extends TableQueries {
  items: readonly PowerTrainLookup[] | undefined
  actions: EntityActionsApi<PowerTrainLookup>
  showBrand?: boolean
  onCreate?: ReactNode
}

export function PowerTrainsTable({ items, actions, showBrand = false, onCreate, ...queries }: PowerTrainsTableProps) {
  const { data: engines } = useEngines({ includeDeleted: true })
  const { data: gearboxes } = useGearboxes({ includeDeleted: true })
  const brandById = useBrandNames()

  const engineById = useMemo(() => new Map((engines ?? []).map((engine) => [engine.id, engine])), [engines])
  const gearboxById = useMemo(() => new Map((gearboxes ?? []).map((gearbox) => [gearbox.id, gearbox])), [gearboxes])

  const columns: DataColumn<PowerTrainLookup>[] = []
  if (showBrand) {
    columns.push({
      key: 'brand',
      header: 'Марка',
      render: (train) => (
        <BrandLink brandId={engineById.get(train.engineId)?.carBrandId ?? ''} brandById={brandById} tab="engines" />
      ),
    })
  }
  columns.push(
    {
      key: 'engine',
      header: 'Двигатель',
      render: (train) => {
        const engine = engineById.get(train.engineId)
        if (!engine) return DASH
        return (
          <span className="cell-stack">
            <Link to={paths.engines({ carBrandId: engine.carBrandId, q: engine.code })} className="cell-title mono">
              {engine.code}
            </Link>
            <span className="cell-sub">
              {formatCapacity(engine.capacity)} · <EnumText kind="fuelType" value={engine.fuelType} />
            </span>
          </span>
        )
      },
    },
    {
      key: 'gearbox',
      header: 'КПП',
      render: (train) => {
        const gearbox = gearboxById.get(train.gearboxId)
        if (!gearbox) return DASH
        return (
          <span className="cell-stack">
            <Link to={paths.gearboxes({ carBrandId: gearbox.carBrandId, q: gearbox.code })} className="cell-title mono">
              {gearbox.code}
            </Link>
            <span className="cell-sub">
              <EnumText kind="gearboxType" value={gearbox.type} /> · {gearbox.stages}&nbsp;ст.
            </span>
          </span>
        )
      },
    },
    {
      key: 'wheelDrive',
      header: 'Привод',
      render: (train) => <EnumText kind="wheelDrive" value={train.wheelDrive} />,
    },
    {
      key: 'isDeleted',
      header: 'Статус',
      width: '140px',
      render: (train) => <StatusBadge resource="power-trains" isDeleted={train.isDeleted} />,
    },
    {
      key: 'actions',
      header: '',
      actions: true,
      render: (train) => <EntityActions item={train} actions={actions} />,
    },
  )

  return (
    <DataTable
      label="Силовые агрегаты"
      columns={columns}
      rows={items}
      empty={
        <EmptyState
          icon="zap"
          title="Силовых агрегатов пока нет"
          description="Соберите агрегат из двигателя и коробки передач — он выбирается при создании автомобиля."
          action={onCreate}
        />
      }
      {...queries}
    />
  )
}
