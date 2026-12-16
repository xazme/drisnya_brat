import type { ReactNode } from 'react'
import { Breadcrumbs } from './Breadcrumbs'
import type { Crumb } from './Breadcrumbs'

export interface PageHeaderProps {
  title: ReactNode
  subtitle?: ReactNode
  crumbs?: readonly Crumb[]
  actions?: ReactNode
}

export function PageHeader({ title, subtitle, crumbs, actions }: PageHeaderProps) {
  return (
    <header className="page-header">
      <div className="page-header__main">
        {crumbs ? <Breadcrumbs items={crumbs} /> : null}
        <h1>{title}</h1>
        {subtitle ? <div className="page-header__sub">{subtitle}</div> : null}
      </div>
      {actions ? <div className="page-header__actions">{actions}</div> : null}
    </header>
  )
}
