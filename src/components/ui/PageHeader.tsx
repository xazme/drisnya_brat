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
      {crumbs ? <Breadcrumbs items={crumbs} /> : null}
      <div className="page-header__row">
        <div className="page-header__main">
          <h1>{title}</h1>
          {subtitle ? <div className="page-header__sub">{subtitle}</div> : null}
        </div>
        {actions ? <div className="page-header__actions">{actions}</div> : null}
      </div>
    </header>
  )
}
