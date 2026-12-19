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
  renderTable: (items: readonly T[] | undefined, queries: TableQueries) => ReactNode
}

// Таблица курсорного списка + пагинация с общим подсчётом и состояниями загрузки
export function CursorListSection<T extends { id: string }>({
  pager,
  data,
  isPending,
  isFetching,
  isPlaceholderData,
  error,
  onRetry,
  labels,
  renderTable,
}: CursorListSectionProps<T>) {
  const hasNext = Boolean(data?.hasNext && data.nextCursor)
  const summary = data
    ? data.items.length > 0
      ? `${formatCount(data.items.length, labels)} на странице`
      : 'На этой странице ничего нет'
    : undefined

  return (
    <>
      {renderTable(data?.items, { isLoading: isPending, isFetching, error, onRetry })}
      <Pager
        page={pager.page}
        canPrev={pager.canPrev}
        canNext={hasNext}
        isPending={isPlaceholderData}
        onPrev={pager.goPrev}
        onNext={() => pager.goNext(data?.nextCursor)}
        summary={summary}
      />
    </>
  )
}
