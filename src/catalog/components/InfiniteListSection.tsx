import { useEffect, useEffectEvent, useRef } from 'react'
import type { ReactNode } from 'react'
import type { TableQueries } from '../../components/ui/DataTable'
import { Button, Spinner } from '../../components/ui/Button'
import { formatCount } from '../../lib/format'

export interface InfiniteListSectionProps<T extends { id: string }> {
  items: readonly T[] | undefined
  isPending?: boolean
  isFetching?: boolean
  error?: Error | null
  onRetry?: () => void
  hasNextPage: boolean
  isFetchingNextPage: boolean
  fetchNextPage: () => unknown
  isFetchNextPageError?: boolean
  labels: readonly [one: string, few: string, many: string]
  renderTable: (items: readonly T[] | undefined, queries: TableQueries) => ReactNode
}

// Бесконечный список: таблица + подгрузка следующей страницы при прокрутке до низа
export function InfiniteListSection<T extends { id: string }>({
  items,
  isPending,
  isFetching,
  error,
  onRetry,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  isFetchNextPageError = false,
  labels,
  renderTable,
}: InfiniteListSectionProps<T>) {
  const sentinelRef = useRef<HTMLDivElement>(null)
  const count = items?.length ?? 0
  const loadMore = () => {
    void Promise.resolve(fetchNextPage()).catch(() => undefined)
  }
  const loadMoreOnVisible = useEffectEvent(loadMore)

  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage || isFetchNextPageError) return
    const sentinel = sentinelRef.current
    if (!sentinel) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMoreOnVisible()
      },
      { rootMargin: '300px' },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError])

  const showFooter = count > 0 || hasNextPage || isFetchingNextPage || isFetchNextPageError

  return (
    <div className="list-panel">
      {renderTable(items, { isLoading: isPending, isFetching, error: count > 0 ? null : error, onRetry })}
      {showFooter ? (
        <div className="pager pager--bottom" ref={sentinelRef}>
          <div className="pager__info">{count > 0 ? `Показано ${formatCount(count, labels)}` : null}</div>
          <div className="pager__nav">
            {isFetchNextPageError ? (
              <>
                <span className="muted">Не удалось загрузить ещё</span>
                <Button size="sm" icon="refresh" onClick={loadMore}>
                  Повторить
                </Button>
              </>
            ) : isFetchingNextPage ? (
              <>
                <Spinner size={14} />
                <span>Загружаем ещё…</span>
              </>
            ) : hasNextPage ? (
              <Button size="sm" icon="chevron-down" onClick={loadMore}>
                Загрузить ещё
              </Button>
            ) : (
              <span className="faint">Все загружены</span>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
