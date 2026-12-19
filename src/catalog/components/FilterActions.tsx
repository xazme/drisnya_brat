import { Button } from '../../components/ui/Button'
import { Switch } from '../../components/ui/Switch'

export interface FilterActionsProps {
  includeDeleted: boolean
  onIncludeDeletedChange: (checked: boolean) => void
  hasFilters: boolean
  onReset: () => void
}

// Строка под фильтрами: переключатель удалённых и сброс активных фильтров
export function FilterActions({
  includeDeleted,
  onIncludeDeletedChange,
  hasFilters,
  onReset,
}: FilterActionsProps) {
  return (
    <div className="filters__actions">
      <Switch
        label="Показывать удалённые"
        checked={includeDeleted}
        onChange={(event) => onIncludeDeletedChange(event.target.checked)}
      />
      {hasFilters ? (
        <Button variant="ghost" size="sm" icon="close" onClick={onReset}>
          Сбросить фильтры
        </Button>
      ) : null}
    </div>
  )
}
