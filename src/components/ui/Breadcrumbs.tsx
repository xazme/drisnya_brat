import { Link } from '../../core/router/Router'
import { cx } from '../../lib/cx'
import { Icon } from './Icon'

export interface Crumb {
  label: string
  to?: string
  loading?: boolean
}

// items: [{ label, to? }] — последний элемент считается текущей страницей
export function Breadcrumbs({ items, className }: { items: readonly Crumb[]; className?: string }) {
  if (items.length === 0) return null
  return (
    <nav className={cx('crumbs', className)} aria-label="Хлебные крошки">
      {items.map((item, index) => {
        const isLast = index === items.length - 1
        return (
          <span key={item.to ?? item.label} className="inline">
            {item.loading ? (
              <span className="skeleton crumbs__skel" aria-hidden="true" />
            ) : isLast || !item.to ? (
              <span className="crumbs__current" aria-current={isLast ? 'page' : undefined}>
                {item.label}
              </span>
            ) : (
              <Link className="crumbs__item" to={item.to}>
                {item.label}
              </Link>
            )}
            {isLast ? null : (
              <span className="crumbs__sep" aria-hidden="true">
                <Icon name="chevron-right" size={14} />
              </span>
            )}
          </span>
        )
      })}
    </nav>
  )
}
