import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Select'
import { Switch } from '../../components/ui/Switch'
import { PAGE_SIZES } from './constants'

export interface FilterActionsProps {
  includeDeleted: boolean
  onIncludeDeletedChange: (checked: boolean) => void
  hasFilters: boolean
  onReset: () => void
  size?: number
  onSizeChange?: (size: string) => void
}

// Нижняя строка панели фильтров: удалённые, сброс и размер страницы
export function FilterActions({
  includeDeleted,
  onIncludeDeletedChange,
  hasFilters,
  onReset,
  size = 50,
  onSizeChange,
}: FilterActionsProps) {
  return (
    <div className="filters__actions">
      <Switch
        label="Показывать удалённые"
        checked={includeDeleted}
        onChange={(event) => onIncludeDeletedChange(event.target.checked)}
      />
      <div className="inline">
        {/* Кнопка всегда на месте (заблокирована без фильтров), чтобы селект размера не прыгал */}
        <Button variant="ghost" size="sm" icon="close" disabled={!hasFilters} onClick={onReset}>
          Сбросить фильтры
        </Button>
        {onSizeChange ? (
          <Select
            className="filters__size"
            aria-label="Записей на страницу"
            options={PAGE_SIZES.map((value) => ({ value: String(value), label: `${value} на страницу` }))}
            value={String(size)}
            onChange={(event) => onSizeChange(event.target.value)}
          />
        ) : null}
      </div>
    </div>
  )
}
