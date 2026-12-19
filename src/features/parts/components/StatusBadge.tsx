import { StatusBadge as StatusBadgeBase } from '../../../catalog/components/StatusBadge'
import { RESOURCES } from '../api/resources'
import type { ResourceKey } from '../api/types'

export function StatusBadge({ resource, isDeleted }: { resource: ResourceKey; isDeleted: boolean }) {
  return <StatusBadgeBase gender={RESOURCES[resource].g} isDeleted={isDeleted} />
}
