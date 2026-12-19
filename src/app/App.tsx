import { useLayoutEffect, useState } from 'react'
import { Link, RouteOutlet } from '../core/router/Router'
import { useRouter } from '../core/router/routing'
import { CATALOGS, HOME_PATH, routes } from './routes'
import NotFoundPage from '../pages/NotFoundPage'
import { IconButton } from '../components/ui/Button'
import { ThemeSwitch } from '../components/ui/ThemeSwitch'
import { cx } from '../lib/cx'

// Плоский список пунктов меню с номерами: раздел каталога → пункты с индексом [01], [02]…
const navItems: Array<
  | { section: true; label: string }
  | { section: false; label: string; to: string; match: RegExp; index: string }
> = []
let navCounter = 0
for (const catalog of CATALOGS) {
  navItems.push({ section: true, label: catalog.title })
  for (const item of catalog.nav) {
    navCounter += 1
    navItems.push({
      section: false,
      label: item.label,
      to: item.to,
      match: item.match,
      index: String(navCounter).padStart(2, '0'),
    })
  }
}

export default function App() {
  const { pathname } = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)

  // Новая страница всегда открывается с начала. Layout-effect: выполняется до того,
  // как view transition сделает снимок новой страницы — она уже будет прокручена наверх
  useLayoutEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Перейти к содержимому
      </a>
      {menuOpen ? (
        <button type="button" className="sidebar-overlay" aria-label="Закрыть меню" onClick={() => setMenuOpen(false)} />
      ) : null}
      <aside className={cx('sidebar', menuOpen && 'is-open')} aria-label="Разделы">
        <div className="sidebar__brand">
          <svg className="sidebar__logo" viewBox="0 0 32 32" aria-hidden="true" fill="none">
            <rect x="3" y="3" width="26" height="26" rx="5" stroke="currentColor" strokeWidth="2.5" />
            <rect x="11" y="11" width="10" height="10" rx="1.5" fill="currentColor" opacity=".55" />
          </svg>
          <Link to="/" className="sidebar__brand-text">
            Продуктизация
            <small>Каталоги</small>
          </Link>
          <IconButton icon="close" label="Закрыть меню" className="sidebar__close" onClick={() => setMenuOpen(false)} />
        </div>
        {/* Разделы меню — по одному на каталог; заполняются из реестра CATALOGS.
            Нумерация [01]… сквозная по всем каталогам, чтобы адреса разделов читались как индекс */}
        <nav className="sidebar__nav" aria-label="Основная навигация">
          {navItems.map((item) =>
            item.section ? (
              <div key={`section-${item.label}`} className="sidebar__section">
                {item.label}
              </div>
            ) : (
              <Link
                key={item.to}
                to={item.to}
                className="nav-link"
                aria-current={item.match.test(pathname) ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <span className="nav-link__index" aria-hidden="true">
                  [{item.index}]
                </span>
                {item.label}
              </Link>
            ),
          )}
        </nav>
        <div className="sidebar__footer">Productization API · v1</div>
      </aside>
      <div className="main">
        <header className="topbar">
          <div className="topbar__left">
            <IconButton icon="menu" label="Открыть меню" className="menu-btn" onClick={() => setMenuOpen(true)} />
          </div>
          <div className="topbar__right">
            <ThemeSwitch />
          </div>
        </header>
        <main className="content" id="main">
          <RouteOutlet
            routes={routes}
            notFound={<NotFoundPage homeTo={HOME_PATH} homeLabel="Перейти к маркам автомобилей" />}
          />
        </main>
      </div>
    </div>
  )
}
