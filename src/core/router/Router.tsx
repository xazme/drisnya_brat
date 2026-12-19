import { addTransitionType, startTransition, useEffect, useMemo, useRef, useState, ViewTransition } from 'react'
import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react'
import { matchPath, navType, RouterContext, RouteParamsContext, useRouter } from './routing'
import type { RouteParams } from './routing'

export interface RouteDefinition {
  path: string
  element: ReactNode
}

function readLocation() {
  return { pathname: window.location.pathname, search: window.location.search }
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState(readLocation)
  // Путь предыдущей страницы — чтобы popstate знал направление перехода
  const lastPathname = useRef(window.location.pathname)

  useEffect(() => {
    const onPopState = () => {
      const next = readLocation()
      const type = navType(lastPathname.current, next.pathname)
      lastPathname.current = next.pathname
      startTransition(() => {
        addTransitionType(type)
        setLocation(next)
      })
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigate = useMemo(() => {
    return (to: string, { replace = false } = {}) => {
      const url = new URL(to, window.location.origin)
      const next = { pathname: url.pathname, search: url.search }
      const pathChanged = next.pathname !== window.location.pathname
      if (!pathChanged && next.search === window.location.search) return

      const type = navType(window.location.pathname, next.pathname)
      if (replace) window.history.replaceState(null, '', url)
      else window.history.pushState(null, '', url)
      lastPathname.current = next.pathname

      if (pathChanged) {
        startTransition(() => {
          addTransitionType(type)
          setLocation(next)
        })
      } else {
        setLocation(next)
      }
    }
  }, [])

  const value = useMemo(() => ({ ...location, navigate }), [location, navigate])
  return <RouterContext value={value}>{children}</RouterContext>
}

export function Navigate({ to, replace = true }: { to: string; replace?: boolean }) {
  const { navigate } = useRouter()
  useEffect(() => {
    navigate(to, { replace })
  }, [navigate, to, replace])
  return null
}

export interface LinkProps extends ComponentPropsWithRef<'a'> {
  to: string
  replace?: boolean
}

// Перенаправляет на тот же путь с другим префиксом (для старых адресов без каталога)
export function PrefixRedirect({ prefix }: { prefix: string }) {
  const { pathname, search, navigate } = useRouter()
  useEffect(() => {
    navigate(`${prefix}${pathname}${search}`, { replace: true })
  }, [pathname, search, navigate, prefix])
  return null
}

// Обычная <a>: Cmd/Ctrl-клик и «открыть в новой вкладке» работают как ожидается
export function Link({ to, replace = false, onClick, children, ...props }: LinkProps) {
  const { navigate } = useRouter()
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    if (event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(to, { replace })
  }
  return (
    <a href={to} onClick={handleClick} {...props}>
      {children}
    </a>
  )
}

const ENTER = { 'nav-forward': 'nav-forward', 'nav-back': 'nav-back', default: 'fade-in' } as const
const EXIT = { 'nav-forward': 'nav-forward', 'nav-back': 'nav-back', default: 'fade-out' } as const

export interface RouteOutletProps {
  routes: readonly RouteDefinition[]
  notFound: ReactNode
}

export function RouteOutlet({ routes, notFound }: RouteOutletProps) {
  const { pathname } = useRouter()
  // Сопоставление пути с таблицей маршрутов дёшево — мемоизация не нужна
  let match: { route: RouteDefinition; params: RouteParams } | null = null
  for (const route of routes) {
    const params = matchPath(route.path, pathname)
    if (params) {
      match = { route, params }
      break
    }
  }

  return (
    <RouteParamsContext value={match?.params ?? {}}>
      <ViewTransition key={pathname} enter={ENTER} exit={EXIT} default="none">
        {match ? match.route.element : notFound}
      </ViewTransition>
    </RouteParamsContext>
  )
}
