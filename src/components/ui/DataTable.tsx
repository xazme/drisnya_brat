import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { DASH } from '../../lib/format'
import { EmptyState } from './EmptyState'
import { ErrorBlock } from './Alert'

export interface TableRow {
  id: string
  isDeleted?: boolean
}

export interface DataColumn<T> {
  key: string
  header: ReactNode
  render?: (row: T) => ReactNode
  align?: 'right'
  width?: string
  actions?: boolean
  className?: string
}

export interface TableQueries {
  isLoading?: boolean
  isFetching?: boolean
  error?: Error | null
  onRetry?: () => void
}

export interface DataTableProps<T extends TableRow> extends TableQueries {
  columns: readonly DataColumn<T>[]
  rows: readonly T[] | undefined
  onRowClick?: (row: T) => void
  loadingRows?: number
  empty?: ReactNode
  compact?: boolean
  rowClassName?: (row: T) => string | undefined
  className?: string
  label?: string
}

function SkeletonCell({ index }: { index: number }) {
  return <span className="skeleton" style={{ display: 'block', width: `${42 + ((index * 37) % 44)}%` }} />
}

function SkeletonRows<T>({ columns, count }: { columns: readonly DataColumn<T>[]; count: number }) {
  return Array.from({ length: count }, (_, rowIndex) => (
    <tr key={`skeleton-${rowIndex}`} aria-hidden="true">
      {columns.map((column, colIndex) => (
        <td key={column.key}>
          <SkeletonCell index={rowIndex + colIndex} />
        </td>
      ))}
    </tr>
  ))
}

function FullRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="tbl__empty">
        {children}
      </td>
    </tr>
  )
}

export function DataTable<T extends TableRow>({
  columns,
  rows,
  onRowClick,
  isLoading,
  isFetching,
  error,
  onRetry,
  loadingRows = 6,
  empty,
  compact = false,
  rowClassName,
  className,
  label,
}: DataTableProps<T>) {
  const items = rows ?? []
  const clickable = typeof onRowClick === 'function'

  function renderBody(): ReactNode {
    if (isLoading) return <SkeletonRows columns={columns} count={loadingRows} />
    if (error) {
      return (
        <FullRow colSpan={columns.length}>
          <ErrorBlock error={error} onRetry={onRetry} />
        </FullRow>
      )
    }
    if (items.length === 0) {
      return <FullRow colSpan={columns.length}>{empty ?? <EmptyState />}</FullRow>
    }
    return items.map((row) => (
      <tr
        key={row.id}
        className={cx(clickable && 'is-clickable', row.isDeleted && 'is-deleted', rowClassName?.(row))}
        onClick={
          clickable
            ? (event) => {
                if ((event.target as Element).closest('a, button, input, select, label, textarea')) return
                onRowClick(row)
              }
            : undefined
        }
      >
        {columns.map((column) => (
          <td key={column.key} className={cx(column.align === 'right' && 'tbl__num', column.actions && 'tbl__actions', column.className)}>
            {column.render ? column.render(row) : ((row as Record<string, unknown>)[column.key] as ReactNode) ?? DASH}
          </td>
        ))}
      </tr>
    ))
  }

  return (
    <div className={cx('tbl-wrap', className)}>
      {isFetching && !isLoading ? <div className="tbl-progress" aria-hidden="true" /> : null}
      <table className={cx('tbl', compact && 'tbl--compact')} aria-label={label} aria-busy={isFetching || undefined}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cx(column.align === 'right' && 'tbl__num', column.className)}
                style={column.width ? { width: column.width } : undefined}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{renderBody()}</tbody>
      </table>
    </div>
  )
}
