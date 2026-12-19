import { Badge } from '../../components/ui/Badge'
import type { Gender } from '../api/resources'

const STATUS: Record<Gender, { active: string; deleted: string }> = {
  m: { active: 'Активен', deleted: 'Удалён' },
  f: { active: 'Активна', deleted: 'Удалена' },
  n: { active: 'Активно', deleted: 'Удалено' },
}

export function StatusBadge({ gender, isDeleted }: { gender: Gender; isDeleted: boolean }) {
  const labels = STATUS[gender]
  return (
    <Badge tone={isDeleted ? 'danger' : 'success'} dot>
      {isDeleted ? labels.deleted : labels.active}
    </Badge>
  )
}
