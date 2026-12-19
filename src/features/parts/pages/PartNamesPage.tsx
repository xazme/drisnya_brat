import { useState } from 'react'
import type { ReactNode } from 'react'
import { usePageTitle, useSearchParams } from '../../../core/router/routing'
import { cursorPagesItems } from '../../../catalog/api/queries'
import { InfiniteListSection } from '../../../catalog/components/InfiniteListSection'
import { usePartNamesInfinite } from '../api/queries'
import type { ListParamsFor, PartNameLookup } from '../api/types'
import { PartNameForm } from '../components/forms/PartNameForm'
import { PartNamesTable } from '../components/tables/PartNamesTable'
import { useEntityActions } from '../components/useEntityActions'
import type { EntityActionsApi } from '../components/useEntityActions'
import { Button } from '../../../components/ui/Button'
import { PageHeader } from '../../../components/ui/PageHeader'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Switch } from '../../../components/ui/Switch'

// Справочник названий запчастей: название и числовой префикс артикула
export default function PartNamesPage() {
  usePageTitle('Названия запчастей')
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const includeDeleted = params.get('deleted') === '1'
  const [dialog, setDialog] = useState<{ item?: PartNameLookup } | null>(null)

  const query: Omit<ListParamsFor<'part-names'>, 'cursor'> = {
    prefix: q || undefined,
    includeDeleted,
  }
  const actions = useEntityActions('part-names', { onEdit: (item) => setDialog({ item }) })

  return (
    <div className="page">
      <PageHeader
        title="Названия запчастей"
        subtitle="Справочник названий запчастей"
        actions={
          <Button variant="primary" icon="plus" onClick={() => setDialog({})}>
            Добавить название
          </Button>
        }
      />
      <div className="toolbar">
        <SearchInput
          value={q}
          onChange={(value) => setParams({ q: value })}
          placeholder="Начало названия, например Колодки…"
          label="Поиск по названию запчасти"
        />
        <Switch
          label="Показывать удалённые"
          checked={includeDeleted}
          onChange={(event) => setParams({ deleted: event.target.checked ? '1' : '' })}
        />
      </div>
      <PartNamesSection
        key={JSON.stringify(query)}
        query={query}
        actions={actions}
        onCreate={
          <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({})}>
            Добавить название
          </Button>
        }
      />
      {dialog ? <PartNameForm partName={dialog.item} onClose={() => setDialog(null)} /> : null}
    </div>
  )
}

interface PartNamesSectionProps {
  query: Omit<ListParamsFor<'part-names'>, 'cursor'>
  actions: EntityActionsApi<PartNameLookup>
  onCreate: ReactNode
}

function PartNamesSection({ query, actions, onCreate }: PartNamesSectionProps) {
  const partNames = usePartNamesInfinite(query)
  const items = cursorPagesItems(partNames.data)

  return (
    <InfiniteListSection
      items={items}
      isPending={partNames.isPending}
      isFetching={partNames.isFetching}
      error={partNames.error}
      onRetry={partNames.refetch}
      hasNextPage={Boolean(partNames.hasNextPage)}
      isFetchingNextPage={partNames.isFetchingNextPage}
      fetchNextPage={partNames.fetchNextPage}
      isFetchNextPageError={partNames.isFetchNextPageError}
      labels={['название', 'названия', 'названий']}
      renderTable={(rows, queries) => (
        <PartNamesTable items={rows} {...queries} actions={actions} onCreate={onCreate} />
      )}
    />
  )
}
