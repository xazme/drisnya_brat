import { useState } from 'react'
import type { ReactNode } from 'react'
import { usePageTitle, useSearchParams } from '../../../core/router/routing'
import { cursorPagesItems } from '../../../catalog/api/queries'
import { InfiniteListSection } from '../../../catalog/components/InfiniteListSection'
import { useOemsInfinite } from '../api/queries'
import type { ListParamsFor, OemLookup } from '../api/types'
import { OemForm } from '../components/forms/OemForm'
import { OemsTable } from '../components/tables/OemsTable'
import { useEntityActions } from '../components/useEntityActions'
import type { EntityActionsApi } from '../components/useEntityActions'
import { Button } from '../../../components/ui/Button'
import { PageHeader } from '../../../components/ui/PageHeader'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Switch } from '../../../components/ui/Switch'

// Справочник OEM-номеров; prefix-поиск на бэкенде идёт по нормализованному номеру
export default function OemsPage() {
  usePageTitle('OEM-номера')
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const includeDeleted = params.get('deleted') === '1'
  const [dialog, setDialog] = useState<{ item?: OemLookup } | null>(null)

  const query: Omit<ListParamsFor<'oems'>, 'cursor'> = {
    prefix: q || undefined,
    includeDeleted,
  }
  const actions = useEntityActions('oems', { onEdit: (item) => setDialog({ item }) })

  return (
    <div className="page">
      <PageHeader
        title="OEM-номера"
        subtitle="Справочник OEM-номеров: исходное написание и нормализованное значение"
        actions={
          <Button variant="primary" icon="plus" onClick={() => setDialog({})}>
            Добавить OEM-номер
          </Button>
        }
      />
      <div className="toolbar">
        <SearchInput
          value={q}
          onChange={(value) => setParams({ q: value })}
          placeholder="Начало номера, например 04465…"
          label="Поиск по OEM-номеру"
        />
        <Switch
          label="Показывать удалённые"
          checked={includeDeleted}
          onChange={(event) => setParams({ deleted: event.target.checked ? '1' : '' })}
        />
      </div>
      <OemsSection
        key={JSON.stringify(query)}
        query={query}
        actions={actions}
        onCreate={
          <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({})}>
            Добавить OEM-номер
          </Button>
        }
      />
      {dialog ? <OemForm oem={dialog.item} onClose={() => setDialog(null)} /> : null}
    </div>
  )
}

interface OemsSectionProps {
  query: Omit<ListParamsFor<'oems'>, 'cursor'>
  actions: EntityActionsApi<OemLookup>
  onCreate: ReactNode
}

function OemsSection({ query, actions, onCreate }: OemsSectionProps) {
  const oems = useOemsInfinite(query)
  const items = cursorPagesItems(oems.data)

  return (
    <InfiniteListSection
      items={items}
      isPending={oems.isPending}
      isFetching={oems.isFetching}
      error={oems.error}
      onRetry={oems.refetch}
      hasNextPage={Boolean(oems.hasNextPage)}
      isFetchingNextPage={oems.isFetchingNextPage}
      fetchNextPage={oems.fetchNextPage}
      isFetchNextPageError={oems.isFetchNextPageError}
      labels={['OEM-номер', 'OEM-номера', 'OEM-номеров']}
      renderTable={(rows, queries) => (
        <OemsTable items={rows} {...queries} actions={actions} onCreate={onCreate} />
      )}
    />
  )
}
