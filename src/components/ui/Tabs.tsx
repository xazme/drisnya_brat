import { Link } from '../../core/router/Router'
import { cx } from '../../lib/cx'

export interface TabItem {
  to: string
  label: string
  count?: number
  active?: boolean
}

// Вкладки-ссылки: состояние хранится в URL, работают Cmd/Ctrl-клик и «назад»
export function Tabs({ items, label, className }: { items: readonly TabItem[]; label: string; className?: string }) {
  return (
    <nav className={cx('tabs', className)} aria-label={label}>
      {items.map((item) => (
        <Link key={item.to} to={item.to} className="tab" aria-current={item.active ? 'page' : undefined}>
          {item.label}
          {item.count !== undefined ? <span className="tab__count">{item.count}</span> : null}
        </Link>
      ))}
    </nav>
  )
}
