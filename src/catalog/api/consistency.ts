import type { QueryClient } from '@tanstack/react-query'
import { sleep } from '../../lib/format'
import { catalogApi } from './client'
import { updateResourceCache } from './cache'
import type { LookupBase } from './types'

// Бэкенд работает на CQRS: после команды read-модель обновляется с задержкой.
// Поэтому после мутации кэш не сбрасываем сразу, а опрашиваем API в фоне,
// пока он не покажет изменение, и только затем инвалидируем кэш.

const RETRY_DELAYS = [300, 600, 1000, 1500, 2500]

export type ConsistencyCheck = () => Promise<boolean>

export async function awaitReadModel(check: ConsistencyCheck): Promise<boolean> {
  for (const delay of RETRY_DELAYS) {
    await sleep(delay)
    try {
      if (await check()) return true
    } catch {
      // read-модель ещё не готова — пробуем дальше
    }
  }
  return false
}

export interface ConsistencyConfig {
  // Дочерние ресурсы для инвалидации после мутации
  dependents: Record<string, readonly string[]>
  // Поле, по которому работает prefix-поиск (или null)
  searchFields: Record<string, string | null>
  // Фильтры-равенства, по которым созданный объект попадает в список
  filterKeys: readonly string[]
  // Как изменение отражается в lookup-объекте (поля для optimistic-сверки)
  lookupPatch: (resource: string, patch: Record<string, unknown>) => Record<string, unknown>
}

function itemsOf<T extends LookupBase>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[]
  const items = (data as { items?: T[] } | null)?.items
  return items ?? []
}

export function createConsistency(config: ConsistencyConfig) {
  interface ActiveList {
    key: readonly unknown[]
    params: Record<string, unknown>
  }

  // Списки ресурса, на которые кто-то подписан (то, что пользователь видит сейчас)
  function activeLists(queryClient: QueryClient, resource: string): ActiveList[] {
    return queryClient
      .getQueryCache()
      .findAll({ queryKey: [resource] })
      .filter((query) => {
        if (query.getObserversCount() === 0) return false
        const kind = query.queryKey[1]
        if (kind !== 'list' && kind !== 'infinite') return false
        const params = (query.queryKey[2] ?? {}) as Record<string, unknown>
        // Обычная страница с курсором — произвольный срез списка: новый/изменённый
        // объект не обязан быть на ней, поэтому сверяемся по карточке detail-запроса.
        // Для infinite-списка проверяем первую страницу (params без cursor)
        return kind !== 'list' || !params.cursor
      })
      .map((query) => ({ key: query.queryKey, params: (query.queryKey[2] ?? {}) as Record<string, unknown> }))
  }

  // Проверка: все видимые списки (а если их нет — карточка) отражают изменение.
  // `isConsistent(null)` означает «объекта нет в представлении» — это тоже согласовано
  function readModelReflects<T extends LookupBase = LookupBase>(
    queryClient: QueryClient,
    resource: string,
    id: string,
    isConsistent: (item: T | null) => boolean,
  ): ConsistencyCheck {
    const lists = activeLists(queryClient, resource)
    return async () => {
      if (lists.length === 0) {
        const details = await catalogApi.get<T>(resource, id).catch(() => null)
        return isConsistent(details)
      }
      for (const { params } of lists) {
        const data = await catalogApi.list(resource, params)
        const item = itemsOf<T>(data).find((entry) => entry.id === id) ?? null
        if (!isConsistent(item)) return false
      }
      return true
    }
  }

  // Проверяет, что read-модель уже отражает конкретный набор изменённых полей
  function readModelReflectsPatch(
    queryClient: QueryClient,
    resource: string,
    id: string,
    patch: Record<string, unknown>,
  ): ConsistencyCheck {
    const expected = config.lookupPatch(resource, patch)
    return readModelReflects(queryClient, resource, id, (item) => {
      if (!item) return true
      const actual = item as unknown as Record<string, unknown>
      return Object.entries(expected).every(([field, value]) => (actual[field] ?? null) === (value ?? null))
    })
  }

  function invalidateResource(queryClient: QueryClient, resource: string): void {
    for (const key of [resource, ...(config.dependents[resource] ?? [])]) {
      queryClient.invalidateQueries({ queryKey: [key] })
    }
  }

  // Оптимистично правит объект во всех закэшированных списках и карточках
  function patchCached<T extends LookupBase = LookupBase>(
    queryClient: QueryClient,
    resource: string,
    id: string,
    patch: Readonly<Record<string, unknown>>,
  ): void {
    updateResourceCache<T>(
      queryClient,
      resource,
      (item) => item.id === id,
      (item) => ({ ...item, ...patch }),
    )
  }

  // Попадает ли объект под фильтры списка (чтобы вставить созданный объект только в подходящие списки)
  function matchesParams<T extends LookupBase>(resource: string, params: Record<string, unknown>, item: T): boolean {
    if (params.includeDeleted !== true && item.isDeleted) return false
    const searchField = config.searchFields[resource]
    if (typeof params.prefix === 'string' && params.prefix && searchField) {
      const value = String((item as unknown as Record<string, unknown>)[searchField] ?? '').toLowerCase()
      if (!value.startsWith(params.prefix.toLowerCase())) return false
    }
    const entry = item as unknown as Record<string, unknown>
    for (const key of config.filterKeys) {
      if (params[key] !== undefined && params[key] !== entry[key]) return false
    }
    return true
  }

  // Вставляет только что созданный объект в видимые списки, где ему место
  function insertIntoLists<T extends LookupBase = LookupBase>(queryClient: QueryClient, resource: string, item: T): void {
    for (const query of queryClient.getQueryCache().findAll({ queryKey: [resource] })) {
      const kind = query.queryKey[1]
      if ((kind !== 'list' && kind !== 'infinite') || !query.state.data) continue
      const params = (query.queryKey[2] ?? {}) as Record<string, unknown>
      // Не вставляем новый объект в чужие страницы курсорной пагинации
      if (kind === 'list' && params.cursor) continue
      if (!matchesParams(resource, params, item)) continue
      queryClient.setQueryData(query.queryKey, (old: unknown) => {
        if (Array.isArray(old)) return [item, ...old.filter((entry: T) => entry.id !== item.id)]
        if (Array.isArray((old as { pages?: { items: T[] }[] } | null)?.pages)) {
          const infinite = old as { pages: { items: T[] }[]; pageParams: unknown[] }
          const [first, ...rest] = infinite.pages
          if (!first) return old
          return {
            ...infinite,
            pages: [
              { ...first, items: [item, ...first.items.filter((entry) => entry.id !== item.id)] },
              ...rest,
            ],
          }
        }
        const page = old as { items?: T[] } | null
        return page?.items
          ? { ...page, items: [item, ...page.items.filter((entry) => entry.id !== item.id)] }
          : old
      })
    }
  }

  return {
    readModelReflects,
    readModelReflectsPatch,
    invalidateResource,
    patchCached,
    insertIntoLists,
  }
}
