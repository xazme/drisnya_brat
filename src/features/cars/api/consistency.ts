import type { QueryClient } from '@tanstack/react-query'
import { sleep } from '../../../lib/format'
import { api, DEPENDENTS, reflectsPatch, RESOURCES } from './resources'
import type { ChangePatch, ChangeableResource } from './resources'
import type { ListParamsFor, Lookup, ResourceKey } from './types'

// Бэкенд работает на CQRS: после команды read-модель обновляется с задержкой.
// Поэтому после мутации кэш не сбрасываем сразу (иначе список «мигнул» бы старым
// состоянием), а опрашиваем API в фоне, пока он не покажет изменение, и только
// затем инвалидируем кэш.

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

interface ActiveList<K extends ResourceKey> {
  key: readonly unknown[]
  params: ListParamsFor<K>
}

// Списки ресурса, на которые кто-то подписан (то, что пользователь видит сейчас)
function activeLists<K extends ResourceKey>(queryClient: QueryClient, resource: K): ActiveList<K>[] {
  return queryClient
    .getQueryCache()
    .findAll({ queryKey: [resource] })
    .filter((query) => query.getObserversCount() > 0 && query.queryKey[1] === 'list')
    .map((query) => ({ key: query.queryKey, params: query.queryKey[2] as ListParamsFor<K> }))
}

function itemsOf<K extends ResourceKey>(data: unknown): Lookup<K>[] {
  if (Array.isArray(data)) return data as Lookup<K>[]
  const items = (data as { items?: Lookup<K>[] } | null)?.items
  return items ?? []
}

// Проверка: все видимые списки (а если их нет — карточка) отражают изменение.
// `isConsistent(null)` означает «объекта нет в представлении» — это тоже согласовано
export function readModelReflects<K extends ResourceKey>(
  queryClient: QueryClient,
  resource: K,
  id: string,
  isConsistent: (item: Lookup<K> | null) => boolean,
): ConsistencyCheck {
  const lists = activeLists(queryClient, resource)
  return async () => {
    if (lists.length === 0) {
      const details = await api.get(resource, id).catch(() => null)
      return isConsistent(details as Lookup<K> | null)
    }
    for (const { params } of lists) {
      const data = await api.list(resource, params)
      const item = itemsOf<K>(data).find((entry) => entry.id === id) ?? null
      if (!isConsistent(item)) return false
    }
    return true
  }
}

export function readModelReflectsPatch<K extends ChangeableResource>(
  queryClient: QueryClient,
  resource: K,
  id: string,
  patch: ChangePatch<K>,
): ConsistencyCheck {
  const lists = activeLists(queryClient, resource)
  return async () => {
    if (lists.length === 0) {
      const details = await api.get(resource, id).catch(() => null)
      return details ? reflectsPatch(resource, patch, details) : true
    }
    for (const { params } of lists) {
      const data = await api.list(resource, params)
      const item = itemsOf<K>(data).find((entry) => entry.id === id)
      if (item && !reflectsPatch(resource, patch, item)) return false
    }
    return true
  }
}

export function invalidateResource(queryClient: QueryClient, resource: ResourceKey): void {
  for (const key of [resource, ...DEPENDENTS[resource]]) {
    queryClient.invalidateQueries({ queryKey: [key] })
  }
}

// Оптимистично правит объект во всех закэшированных списках и карточках
export function patchCached<K extends ResourceKey>(
  queryClient: QueryClient,
  resource: K,
  id: string,
  patch: Readonly<Record<string, unknown>>,
): void {
  const patchItem = (item: Lookup<K>): Lookup<K> => (item.id === id ? ({ ...item, ...patch } as Lookup<K>) : item)
  for (const query of queryClient.getQueryCache().findAll({ queryKey: [resource] })) {
    const data = query.state.data as unknown
    if (!data) continue
    if (Array.isArray(data)) {
      queryClient.setQueryData(query.queryKey, (data as Lookup<K>[]).map(patchItem))
    } else if (Array.isArray((data as { items?: unknown }).items)) {
      queryClient.setQueryData(query.queryKey, { ...(data as object), items: itemsOf<K>(data).map(patchItem) })
    } else if ((data as Lookup<K>).id === id) {
      queryClient.setQueryData(query.queryKey, patchItem(data as Lookup<K>))
    }
  }
}

// Попадает ли объект под фильтры списка (чтобы вставить созданный объект только в подходящие списки)
function matchesParams<K extends ResourceKey>(resource: K, params: ListParamsFor<K>, item: Lookup<K>): boolean {
  const p = params as Record<string, unknown>
  const it = item as unknown as Record<string, unknown>
  if (p.includeDeleted !== true && item.isDeleted) return false
  const searchField = RESOURCES[resource].searchField
  if (typeof p.prefix === 'string' && p.prefix && searchField) {
    const value = String(it[searchField] ?? '').toLowerCase()
    if (!value.startsWith(p.prefix.toLowerCase())) return false
  }
  for (const key of ['carBrandId', 'brandModelId', 'modelGenerationId', 'generationBodyId', 'engineId', 'gearboxId', 'wheelDrive']) {
    if (p[key] !== undefined && p[key] !== it[key]) return false
  }
  return true
}

// Вставляет только что созданный объект в видимые списки, где ему место
export function insertIntoLists<K extends ResourceKey>(queryClient: QueryClient, resource: K, item: Lookup<K>): void {
  for (const query of queryClient.getQueryCache().findAll({ queryKey: [resource] })) {
    if (query.queryKey[1] !== 'list' || !query.state.data) continue
    const params = query.queryKey[2] as ListParamsFor<K>
    if (!matchesParams(resource, params, item)) continue
    queryClient.setQueryData(query.queryKey, (old: unknown) => {
      if (Array.isArray(old)) return [item, ...old.filter((entry) => entry.id !== item.id)]
      const page = old as { items?: Lookup<K>[] } | null
      return page?.items ? { ...page, items: [item, ...page.items.filter((entry) => entry.id !== item.id)] } : old
    })
  }
}
