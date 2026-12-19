import { useState } from 'react'
import { usePageTitle, useSearchParams } from '../../../core/router/routing'
import { useOems } from '../api/queries'
import type { OemLookup } from '../api/types'
import { OemForm } from '../components/forms/OemForm'
import { OemsTable } from '../components/tables/OemsTable'
import { useEntityActions } from '../components/useEntityActions'
import { Button } from '../../../components/ui/Button'
import { PageHeader } from '../../../components/ui/PageHeader'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Switch } from '../../../components/ui/Switch'
import { formatCount } from '../../../lib/format'

// Справочник OEM-номеров; prefix-поиск на бэкенде идёт по нормализованному номеру
export default function OemsPage() {
  usePageTitle('OEM-номера')
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const includeDeleted = params.get('deleted') === '1'
  const [dialog, setDialog] = useState<{ item?: OemLookup } | null>(null)

  const { data, isPending, isFetching, error, refetch } = useOems({
    prefix: q || undefined,
    includeDeleted,
  })
  const actions = useEntityActions('oems', { onEdit: (item) => setDialog({ item }) })

  const subtitle = data
    ? `${formatCount(data.length, ['OEM-номер', 'OEM-номера', 'OEM-номеров'])}${q ? ` по префиксу «${q}»` : ''}`
    : 'Справочник OEM-номеров: исходное написание и нормализованное значение'

  return (
    <div className="page">
      <PageHeader
        title="OEM-номера"
        subtitle={subtitle}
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
      <OemsTable
        items={data}
        isLoading={isPending}
        isFetching={isFetching}
        error={error}
        onRetry={refetch}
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
