import type { ReactNode } from 'react'
import { Link } from '../../../../core/router/Router'
import { Badge } from '../../../../components/ui/Badge'
import { DataTable } from '../../../../components/ui/DataTable'
import type { DataColumn } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { EntityActions } from '../../../../catalog/components/EntityActions'
import { StatusBadge } from '../StatusBadge'
import type { EntityActionsApi } from '../useEntityActions'
import type { VehiclePartLookup } from '../../api/types'
import { DASH, formatCount } from '../../../../lib/format'
import { paths } from '../../paths'
import type { TableQueries } from '../../../../components/ui/DataTable'

export interface VehiclePartsTableProps extends TableQueries {
  items: readonly VehiclePartLookup[] | undefined
  actions?: EntityActionsApi<VehiclePartLookup>
  onOpen?: (item: VehiclePartLookup) => void
  onCreate?: ReactNode
  compact?: boolean
  empty?: ReactNode
}

function PartOemsCell({ part }: { part: VehiclePartLookup }) {
  if (part.oems.length === 0) return <>{DASH}</>
  const visible = part.oems.slice(0, 2)
  const rest = part.oems.length - visible.length
  return (
    <span className="inline" title={part.oems.map((link) => link.oem).join(', ')}>
      {visible.map((link) => (
        <Badge key={link.vehiclePartOemId} tone={link.isDeleted ? 'outline' : 'neutral'} className="mono">
          {link.oem}
        </Badge>
      ))}
      {rest > 0 ? <span className="faint">+{rest}</span> : null}
    </span>
  )
}

export function VehiclePartsTable({
  items,
  actions,
  onOpen,
  onCreate,
  compact = false,
  empty,
  ...queries
}: VehiclePartsTableProps) {
  const columns: DataColumn<VehiclePartLookup>[] = [
    {
      key: 'partName',
      header: 'Запчасть',
      render: (part) => (
        <span className="cell-stack">
          <Link to={paths.part(part.id)} className="cell-title">
            {part.partName}
          </Link>
          <span className="cell-sub">
            Префикс артикула: <span className="mono">{part.articlePrefix}</span>
          </span>
        </span>
      ),
    },
    {
      key: 'oems',
      header: 'OEM-номера',
      render: (part) => <PartOemsCell part={part} />,
    },
  ]
  if (!compact) {
    columns.push({
      key: 'compatibilities',
      header: 'Совместимые автомобили',
      render: (part) =>
        part.compatibilities.length === 0 ? (
          DASH
        ) : (
          <span className="num">
            {formatCount(part.compatibilities.length, ['автомобиль', 'автомобиля', 'автомобилей'])}
          </span>
        ),
    })
  }
  columns.push({
    key: 'isDeleted',
    header: 'Статус',
    width: '140px',
    render: (part) => <StatusBadge resource="vehicle-parts" isDeleted={part.isDeleted} />,
  })
  if (actions) {
    columns.push({
      key: 'actions',
      header: '',
      actions: true,
      render: (part) => <EntityActions item={part} actions={actions} />,
    })
  }

  return (
    <DataTable
      label="Запчасти"
      columns={columns}
      rows={items}
      onRowClick={onOpen}
      compact={compact}
      empty={
        empty ?? (
          <EmptyState
            icon="box"
            title="Запчастей не найдено"
            description="Измените фильтры или создайте запчасть — затем привяжите к ней OEM-номера и совместимые автомобили."
            action={onCreate}
          />
        )
      }
      {...queries}
    />
  )
}
