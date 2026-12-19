import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

export function DetailList({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={cx('dl', className)}>{children}</dl>
}

export function DetailRow({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </>
  )
}
