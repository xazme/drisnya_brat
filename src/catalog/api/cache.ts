import type { QueryClient } from '@tanstack/react-query'
import type { LookupBase } from './types'

// Единый обход кэша TanStack Query для всех форм ответов каталогов:
// массив, страница курсорной пагинации, infinite-список ({ pages }) или один объект

export function findInResourceCache<T extends LookupBase>(
  queryClient: QueryClient,
  resource: string,
  id: string,
): T | undefined {
  for (const query of queryClient.getQueryCache().findAll({ queryKey: [resource] })) {
    const data = query.state.data as unknown
    if (!data) continue
    if (Array.isArray(data)) {
      const found = (data as T[]).find((item) => item.id === id)
      if (found) return found
    } else if (Array.isArray((data as { items?: T[] }).items)) {
      const found = (data as { items: T[] }).items.find((item) => item.id === id)
      if (found) return found
    } else if (Array.isArray((data as { pages?: { items: T[] }[] }).pages)) {
      for (const page of (data as { pages: { items: T[] }[] }).pages) {
        const found = page.items.find((item) => item.id === id)
        if (found) return found
      }
    } else if ((data as T).id === id) {
      return data as T
    }
  }
  return undefined
}

export function updateResourceCache<T extends LookupBase>(
  queryClient: QueryClient,
  resource: string,
  match: (item: T) => boolean,
  update: (item: T) => T,
): void {
  for (const query of queryClient.getQueryCache().findAll({ queryKey: [resource] })) {
    const data = query.state.data as unknown
    if (!data) continue
    if (Array.isArray(data)) {
      queryClient.setQueryData(
        query.queryKey,
        (data as T[]).map((item) => (match(item) ? update(item) : item)),
      )
    } else if (Array.isArray((data as { items?: unknown }).items)) {
      const page = data as { items: T[] }
      queryClient.setQueryData(query.queryKey, {
        ...page,
        items: page.items.map((item) => (match(item) ? update(item) : item)),
      })
    } else if (Array.isArray((data as { pages?: { items: T[] }[] }).pages)) {
      const infinite = data as { pages: { items: T[] }[] }
      queryClient.setQueryData(query.queryKey, {
        ...infinite,
        pages: infinite.pages.map((page) => ({
          ...page,
          items: page.items.map((item) => (match(item) ? update(item) : item)),
        })),
      })
    } else if (match(data as T)) {
      queryClient.setQueryData(query.queryKey, update(data as T))
    }
  }
}
