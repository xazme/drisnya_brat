import { Badge } from '../../../components/ui/Badge'
import { RESOURCES } from '../api/resources'
import type { ResourceKey } from '../api/types'

const STATUS: Record<'m' | 'f' | 'n', { active: string; deleted: string }> = {
  m: { active: 'Активен', deleted: 'Удалён' },
  f: { active: 'Активна', deleted: 'Удалена' },
  n: { active: 'Активно', deleted: 'Удалено' },
}

export function StatusBadge({ resource, isDeleted }: { resource: ResourceKey; isDeleted: boolean }) {
  const labels = STATUS[RESOURCES[resource].g]
  return (
    <Badge tone={isDeleted ? 'warn' : 'success'} dot>
      {isDeleted ? labels.deleted : labels.active}
    </Badge>
  )
}
