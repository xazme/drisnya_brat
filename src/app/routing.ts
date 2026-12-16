import { createContext, use, useCallback, useEffect, useMemo } from 'react'

export type TransitionKind = 'nav-forward' | 'nav-back' | 'nav-lateral'

export interface RouteParams {
  readonly [key: string]: string
}

export interface NavigateOptions {
  replace?: boolean
}

export type NavigateFunction = (to: string, options?: NavigateOptions) => void

export interface RouterValue {
  pathname: string
  search: string
  navigate: NavigateFunction
}

export type SearchParamsUpdate =
  | Record<string, string | number | boolean | null | undefined>
  | ((next: URLSearchParams) => void)

export type SetSearchParams = (update: SearchParamsUpdate, options?: NavigateOptions) => void

export const RouterContext = createContext<RouterValue | null>(null)
export const RouteParamsContext = createContext<RouteParams>({})

function depth(pathname: string): number {
  return pathname.split('/').filter(Boolean).length
}

// Направление перехода по иерархии страниц — задаёт тип анимации (view transition)
export function navType(from: string, to: string): TransitionKind {
  const diff = depth(to) - depth(from)
  if (diff > 0) return 'nav-forward'
  if (diff < 0) return 'nav-back'
  return 'nav-lateral'
}

export function matchPath(pattern: string, pathname: string): RouteParams | null {
  const patternParts = pattern.split('/').filter(Boolean)
  const pathParts = pathname.split('/').filter(Boolean)
  if (patternParts.length !== pathParts.length) return null
  const params: Record<string, string> = {}
  for (let i = 0; i < patternParts.length; i++) {
    const part = patternParts[i]
    if (part.startsWith(':')) params[part.slice(1)] = decodeURIComponent(pathParts[i])
    else if (part !== pathParts[i]) return null
  }
  return params
}

export function useRouter(): RouterValue {
  const router = use(RouterContext)
  if (!router) throw new Error('useRouter должен использоваться внутри RouterProvider')
  return router
}

export function useParams(): RouteParams {
  return use(RouteParamsContext)
}

export function useSearchParams(): [URLSearchParams, SetSearchParams] {
  const { search, pathname, navigate } = useRouter()
  const params = useMemo(() => new URLSearchParams(search), [search])
  const setParams = useCallback<SetSearchParams>(
    (update, { replace = true } = {}) => {
      const next = new URLSearchParams(search)
      if (typeof update === 'function') {
        update(next)
      } else {
        for (const [key, value] of Object.entries(update)) {
          if (value === undefined || value === null || value === '' || value === false) next.delete(key)
          else next.set(key, String(value))
        }
      }
      const query = next.toString()
      navigate(query ? `${pathname}?${query}` : pathname, { replace })
    },
    [search, pathname, navigate],
  )
  return [params, setParams]
}

const APP_TITLE = 'Продуктизация — каталоги'

export function usePageTitle(title: string | undefined): void {
  useEffect(() => {
    document.title = title ? `${title} — Продуктизация` : APP_TITLE
  }, [title])
}
