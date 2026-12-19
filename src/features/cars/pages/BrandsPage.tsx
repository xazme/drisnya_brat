import { useState } from 'react'
import { Link } from '../../../core/router/Router'
import { usePageTitle, useRouter, useSearchParams } from '../../../core/router/routing'
import { useBrands } from '../api/queries'
import type { CarBrandLookup } from '../api/types'
import { useEntityActions } from '../components/useEntityActions'
import { BrandForm } from '../components/forms/BrandForm'
import { StatusBadge } from '../components/StatusBadge'
import { EntityActions } from '../../../catalog/components/EntityActions'
import { Button } from '../../../components/ui/Button'
import { DataTable } from '../../../components/ui/DataTable'
import type { DataColumn } from '../../../components/ui/DataTable'
import { EmptyState } from '../../../components/ui/EmptyState'
import { PageHeader } from '../../../components/ui/PageHeader'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Switch } from '../../../components/ui/Switch'
import { formatCount } from '../../../lib/format'
import { paths } from '../paths'

export default function BrandsPage() {
  usePageTitle('Марки автомобилей')
  const { navigate } = useRouter()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const includeDeleted = params.get('deleted') === '1'
  const [dialog, setDialog] = useState<{ item?: CarBrandLookup } | null>(null)

  const { data, isPending, isFetching, error, refetch } = useBrands({ prefix: q || undefined, includeDeleted })
  const actions = useEntityActions('car-brands', { onEdit: (item) => setDialog({ item }) })

  const subtitle = data
    ? `${formatCount(data.length, ['марка', 'марки', 'марок'])}${q ? ` по запросу «${q}»` : ''}`
    : undefined

  const columns: DataColumn<CarBrandLookup>[] = [
    {
      key: 'name',
      header: 'Марка',
      render: (brand) => (
        <Link to={paths.brand(brand.id)} className="cell-title">
          {brand.name}
        </Link>
      ),
    },
    {
      key: 'isDeleted',
      header: 'Статус',
      width: '140px',
      render: (brand) => <StatusBadge resource="car-brands" isDeleted={brand.isDeleted} />,
    },
    {
      key: 'actions',
      header: '',
      actions: true,
      render: (brand) => <EntityActions item={brand} actions={actions} />,
    },
  ]

  return (
    <div className="page">
      <PageHeader
        title="Марки автомобилей"
        subtitle={subtitle}
        actions={
          <Button variant="primary" icon="plus" onClick={() => setDialog({})}>
            Добавить марку
          </Button>
        }
      />
      <div className="toolbar">
        <SearchInput value={q} onChange={(value) => setParams({ q: value })} placeholder="Начните вводить название, например Toyota…" />
        <Switch
          label="Показывать удалённые"
          checked={includeDeleted}
          onChange={(event) => setParams({ deleted: event.target.checked ? '1' : '' })}
        />
      </div>
      <DataTable
        label="Марки автомобилей"
        columns={columns}
        rows={data}
        isLoading={isPending}
        isFetching={isFetching}
        error={error}
        onRetry={refetch}
        onRowClick={(brand) => navigate(paths.brand(brand.id))}
        empty={
          <EmptyState
            icon="tag"
            title={q ? 'Ничего не найдено' : 'Марок пока нет'}
            description={
              q
                ? 'Попробуйте другой запрос или сбросьте фильтры.'
                : 'Добавьте первую марку — с неё начинается весь каталог: модели, поколения, кузова и автомобили.'
            }
            action={
              q ? (
                <Button variant="secondary" size="sm" onClick={() => setParams({ q: '', deleted: '' })}>
                  Сбросить фильтры
                </Button>
              ) : (
                <Button variant="primary" size="sm" icon="plus" onClick={() => setDialog({})}>
                  Добавить марку
                </Button>
              )
            }
          />
        }
      />
      {dialog ? <BrandForm brand={dialog.item} onClose={() => setDialog(null)} /> : null}
    </div>
  )
}
