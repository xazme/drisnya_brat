import type { SelectProps } from '../../components/ui/Select'

// scope: 'active' — только действующие (для форм), 'all' — включая удалённые (для фильтров)
export type LookupScope = 'active' | 'all'

export const SCOPE_PARAMS: Record<LookupScope, { includeDeleted: boolean }> = {
  active: { includeDeleted: false },
  all: { includeDeleted: true },
}

export interface LookupSelectProps extends Omit<SelectProps, 'options'> {
  scope?: LookupScope
}

export const byLabel =
  <L,>(labelOf: (item: L) => string) =>
  (a: L, b: L): number =>
    labelOf(a).localeCompare(labelOf(b), 'ru', { numeric: true })
