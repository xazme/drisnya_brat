import { useState } from 'react'
import { usePageTitle, useSearchParams } from '../../../core/router/routing'
import { usePartNames } from '../api/queries'
import type { PartNameLookup } from '../api/types'
import { PartNameForm } from '../components/forms/PartNameForm'
import { PartNamesTable } from '../components/tables/PartNamesTable'
import { useEntityActions } from '../components/useEntityActions'
import { Button } from '../../../components/ui/Button'
import { PageHeader } from '../../../components/ui/PageHeader'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Switch } from '../../../components/ui/Switch'
import { formatCount } from '../../../lib/format'

// Справочник названий запчастей: название и числовой префикс артикула
export default function PartNamesPage() {
  usePageTitle('Названия запчастей')
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const includeDeleted = params.get('deleted') === '1'
  const [dialog, setDialog] = useState<{ item?: PartNameLookup } | null>(null)

  const { data, isPending, isFetching, error, refetch } = usePartNames({
    prefix: q || undefined,
    includeDeleted,
  })
  const actions = useEntityActions('part-names', { onEdit: (item) => setDialog({ item }) })

  const subtitle = data
    ? `${formatCount(data.length, ['название', 'названия', 'названий'])}${q ? ` по запросу «${q}»` : ''}`
    : 'Справочник названий запчастей и числовых префиксов артикулов'

  return (
    <div className="page">
      <PageHeader
        title="Названия запчастей"
        subtitle={subtitle}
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
      <PartNamesTable
        items={data}
        isLoading={isPending}
        isFetching={isFetching}
        error={error}
        onRetry={refetch}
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
