import type { ReactNode } from 'react'
import type { CursorPage } from '../api/types'
import type { TableQueries } from '../../components/ui/DataTable'
import { Pager } from '../../components/ui/Pager'
import { formatCount } from '../../lib/format'
import type { CursorPager } from '../../lib/useCursorStack'

export interface CursorListSectionProps<T extends { id: string }> {
  pager: CursorPager
  data: CursorPage<T> | undefined
  isPending?: boolean
  isFetching?: boolean
  isPlaceholderData?: boolean
  error?: Error | null
  onRetry?: () => void
  labels: readonly [one: string, few: string, many: string]
  size?: number
  onSizeChange?: (size: string) => void
  renderTable: (items: readonly T[] | undefined, queries: TableQueries) => ReactNode
}

// Таблица курсорного списка + пагинация сверху и снизу: выбор открытых страниц и переходы
export function CursorListSection<T extends { id: string }>({
  pager,
  data,
  isPending,
  isFetching,
  isPlaceholderData,
  error,
  onRetry,
  labels,
  size,
  onSizeChange,
  renderTable,
}: CursorListSectionProps<T>) {
  const hasNext = Boolean(data?.hasNext && data.nextCursor)
  const summary = data
    ? data.items.length > 0
      ? `${formatCount(data.items.length, labels)} на странице`
      : 'На этой странице ничего нет'
    : undefined
  const pagerProps = {
    page: pager.page,
    maxPage: pager.maxPage,
    canPrev: pager.canPrev,
    canNext: hasNext,
    isPending: isPlaceholderData,
    onPrev: pager.goPrev,
    onNext: () => pager.goNext(data?.nextCursor),
    onPageChange: pager.goToPage,
    summary,
    size,
    onSizeChange,
  }

  return (
    <div className="list-panel">
      <Pager className="pager--top" {...pagerProps} />
      {renderTable(data?.items, { isLoading: isPending, isFetching, error, onRetry })}
    </div>
  )
}
