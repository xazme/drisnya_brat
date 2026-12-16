import { cx } from '../../../lib/cx'
import { DASH } from '../../../lib/format'
import { enumLabel } from '../api/types'
import type { EnumKind } from '../api/types'

export interface EnumTextProps {
  kind: EnumKind
  value: string | null | undefined
  className?: string
}

// Русская подпись enum-значения; исходный код — в подсказке
export function EnumText({ kind, value, className }: EnumTextProps) {
  if (!value) return <>{DASH}</>
  return (
    <span className={cx(className)} title={value} translate="no">
      {enumLabel(kind, value)}
    </span>
  )
}
