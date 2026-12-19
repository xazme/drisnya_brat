import { catalogApi } from '../../../catalog/api/client'
import { applyChangeOps, lookupPatchFromOps, pastTense as sharedPastTense } from '../../../catalog/api/resources'
import type { ChangeOp, ChangeOps as SharedChangeOps, Gender, ResourceMetaBase } from '../../../catalog/api/resources'
import type {
  CreateBody,
  Details,
  IdResponse,
  ListParamsFor,
  ListResult,
  Lookup,
  ResourceKey,
} from './types'


export type { Gender }

export interface ResourceMeta<K extends ResourceKey> extends ResourceMetaBase {
  title: (item: Lookup<K> | undefined) => string | undefined
}

export const RESOURCES: { [K in ResourceKey]: ResourceMeta<K> } = {
  'part-names': {
    one: 'Название запчасти',
    many: 'Названия запчастей',
    forms: ['название запчасти', 'названия запчастей', 'названий запчастей'],
    g: 'n',
    title: (item) => item?.name,
    searchField: 'name',
  },
  oems: {
    one: 'OEM-номер',
    many: 'OEM-номера',
    forms: ['OEM-номер', 'OEM-номера', 'OEM-номеров'],
    g: 'm',
    title: (item) => item?.oem,
    searchField: 'oemNormalized',
  },
  'vehicle-parts': {
    one: 'Запчасть',
    many: 'Запчасти',
    forms: ['запчасть', 'запчасти', 'запчастей'],
    g: 'f',
    title: (item) => item?.partName,
    searchField: null,
  },
  'vehicle-part-oems': {
    one: 'Связь с OEM-номером',
    many: 'Связи с OEM-номерами',
    forms: ['связь', 'связи', 'связей'],
    g: 'f',
    title: () => undefined,
    searchField: null,
  },
  'vehicle-part-compatibilities': {
    one: 'Совместимость',
    many: 'Совместимости',
    forms: ['совместимость', 'совместимости', 'совместимостей'],
    g: 'f',
    title: () => undefined,
    searchField: null,
  },
}

export function pastTense<K extends ResourceKey>(resource: K, forms: Record<Gender, string>): string {
  return sharedPastTense(RESOURCES[resource].g, forms)
}

export function itemTitle<K extends ResourceKey>(resource: K, item: Lookup<K> | undefined): string {
  const title = RESOURCES[resource].title(item)
  return title ? ` «${title}»` : ''
}

// Дочерние сущности, чьи списки могут измениться после мутации родителя
// (например, при каскадном мягком удалении). «Запчасти» денормализуют названия и OEM.
export const DEPENDENTS: { [K in ResourceKey]: readonly ResourceKey[] } = {
  'part-names': ['vehicle-parts'],
  oems: ['vehicle-parts'],
  'vehicle-parts': [],
  'vehicle-part-oems': ['vehicle-parts'],
  'vehicle-part-compatibilities': ['vehicle-parts'],
}

export const api = {
  list: <K extends ResourceKey>(resource: K, params: ListParamsFor<K>): Promise<ListResult<K>> =>
    catalogApi.list<ListResult<K>>(resource, params),
  get: <K extends ResourceKey>(resource: K, id: string): Promise<Details<K>> =>
    catalogApi.get<Details<K>>(resource, id),
  create: <K extends ResourceKey>(resource: K, body: CreateBody<K>): Promise<IdResponse> =>
    catalogApi.create(resource, body),
  remove: (resource: ResourceKey, id: string): Promise<void> => catalogApi.remove(resource, id),
  recover: (resource: ResourceKey, id: string): Promise<void> => catalogApi.recover(resource, id),
  change: (resource: ChangeableResource, id: string, operation: string, body: object): Promise<void> =>
    catalogApi.change(resource, id, operation, body),
}

// --- Изменяемые поля сущностей → PATCH-операции API ---

export interface ChangeShapes {
  'part-names': {
    name: string
    articlePrefix: number
  }
  oems: {
    number: string
  }
}

export type ChangeableResource = keyof ChangeShapes
export type ChangePatch<K extends ChangeableResource> = Partial<ChangeShapes[K]>

type ChangeOps = SharedChangeOps<ChangeShapes>

const CHANGES: ChangeOps = {
  'part-names': {
    name: { operation: 'name', body: (v) => ({ newName: v }), lookup: (v) => ({ name: v }) },
    articlePrefix: { operation: 'article-prefix', body: (v) => ({ articlePrefix: v }), lookup: (v) => ({ articlePrefix: v }) },
  },
  oems: {
    number: { operation: 'number', body: (v) => ({ newOem: v }), lookup: (v) => ({ oem: v }) },
  },
}

export function applyChanges<K extends ChangeableResource>(resource: K, id: string, patch: ChangePatch<K>): Promise<void[]> {
  return applyChangeOps(
    resource,
    id,
    patch as Record<string, unknown>,
    CHANGES[resource] as Record<string, ChangeOp<unknown>>,
  )
}

export function lookupPatch<K extends ChangeableResource>(resource: K, patch: ChangePatch<K>): Record<string, unknown> {
  return lookupPatchFromOps(
    patch as Record<string, unknown>,
    CHANGES[resource] as Record<string, ChangeOp<unknown>>,
  )
}
