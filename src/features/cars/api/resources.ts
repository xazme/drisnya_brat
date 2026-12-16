import { apiDelete, apiGet, apiPatch, apiPost } from '../../../api/client'
import { enumLabel } from './types'
import type {
  BodyType,
  CreateBody,
  FuelInjectionSystem,
  FuelType,
  GearboxType,
  IdResponse,
  ListParamsFor,
  ListResult,
  Lookup,
  Details,
  ResourceKey,
  WheelDrive,
  WheelPosition,
} from './types'
// Все пути — из openapi.yaml (Productization Management API)
export const API_BASE = '/api/v1/management/productization'

export type Gender = 'm' | 'f' | 'n'

export interface ResourceMeta<K extends ResourceKey> {
  one: string
  many: string
  forms: readonly [one: string, few: string, many: string]
  // род названия — для согласования сообщений («удалён / удалена»)
  g: Gender
  title: (item: Lookup<K> | undefined) => string | undefined
  // поле, по которому работает prefix-поиск
  searchField: 'name' | 'code' | null
}

export const RESOURCES: { [K in ResourceKey]: ResourceMeta<K> } = {
  'car-brands': {
    one: 'Марка',
    many: 'Марки',
    forms: ['марка', 'марки', 'марок'],
    g: 'f',
    title: (item) => item?.name,
    searchField: 'name',
  },
  'brand-models': {
    one: 'Модель',
    many: 'Модели',
    forms: ['модель', 'модели', 'моделей'],
    g: 'f',
    title: (item) => item?.name,
    searchField: 'name',
  },
  'model-generations': {
    one: 'Поколение',
    many: 'Поколения',
    forms: ['поколение', 'поколения', 'поколений'],
    g: 'n',
    title: (item) => item?.name,
    searchField: 'name',
  },
  'generation-bodies': {
    one: 'Кузов',
    many: 'Кузова',
    forms: ['кузов', 'кузова', 'кузовов'],
    g: 'm',
    title: (item) => item?.code,
    searchField: 'code',
  },
  'vehicle-specs': {
    one: 'Спецификация',
    many: 'Спецификации',
    forms: ['спецификация', 'спецификации', 'спецификаций'],
    g: 'f',
    title: (item) => (item ? enumLabel('wheelPosition', item.wheelPosition) : undefined),
    searchField: null,
  },
  engines: {
    one: 'Двигатель',
    many: 'Двигатели',
    forms: ['двигатель', 'двигателя', 'двигателей'],
    g: 'm',
    title: (item) => item?.code,
    searchField: 'code',
  },
  gearboxes: {
    one: 'Коробка передач',
    many: 'Коробки передач',
    forms: ['коробка', 'коробки', 'коробок'],
    g: 'f',
    title: (item) => item?.code,
    searchField: 'code',
  },
  'power-trains': {
    one: 'Силовой агрегат',
    many: 'Силовые агрегаты',
    forms: ['силовой агрегат', 'силовых агрегата', 'силовых агрегатов'],
    g: 'm',
    title: () => undefined,
    searchField: null,
  },
  vehicles: {
    one: 'Автомобиль',
    many: 'Автомобили',
    forms: ['автомобиль', 'автомобиля', 'автомобилей'],
    g: 'm',
    title: (item) =>
      [item?.carBrandName, item?.brandModelName, item?.modelGenerationName].filter(Boolean).join(' ') || undefined,
    searchField: null,
  },
}

export function pastTense<K extends ResourceKey>(resource: K, forms: Record<Gender, string>): string {
  return forms[RESOURCES[resource].g]
}

export function itemTitle<K extends ResourceKey>(resource: K, item: Lookup<K> | undefined): string {
  const title = RESOURCES[resource].title(item)
  return title ? ` «${title}»` : ''
}

// Дочерние сущности, чьи списки могут измениться после мутации родителя
// (например, при каскадном мягком удалении). «Автомобили» денормализуют почти всё,
// поэтому присутствуют в каждой цепочке.
export const DEPENDENTS: { [K in ResourceKey]: readonly ResourceKey[] } = {
  'car-brands': ['brand-models', 'engines', 'gearboxes', 'model-generations', 'generation-bodies', 'vehicle-specs', 'power-trains', 'vehicles'],
  'brand-models': ['model-generations', 'generation-bodies', 'vehicle-specs', 'vehicles'],
  'model-generations': ['generation-bodies', 'vehicle-specs', 'vehicles'],
  'generation-bodies': ['vehicle-specs', 'vehicles'],
  'vehicle-specs': ['vehicles'],
  engines: ['power-trains', 'vehicles'],
  gearboxes: ['power-trains', 'vehicles'],
  'power-trains': ['vehicles'],
  vehicles: [],
}

export const api = {
  list: <K extends ResourceKey>(resource: K, params: ListParamsFor<K>): Promise<ListResult<K>> =>
    apiGet<ListResult<K>>(`${API_BASE}/${resource}`, params),
  get: <K extends ResourceKey>(resource: K, id: string): Promise<Details<K>> =>
    apiGet<Details<K>>(`${API_BASE}/${resource}/${id}`),
  create: <K extends ResourceKey>(resource: K, body: CreateBody<K>): Promise<IdResponse> =>
    apiPost<IdResponse>(`${API_BASE}/${resource}`, body),
  remove: (resource: ResourceKey, id: string): Promise<void> => apiDelete(`${API_BASE}/${resource}/${id}`),
  recover: (resource: ResourceKey, id: string): Promise<void> =>
    apiPatch<void>(`${API_BASE}/${resource}/${id}/recover`),
  change: (resource: ChangeableResource, id: string, operation: string, body: object): Promise<void> =>
    apiPatch<void>(`${API_BASE}/${resource}/${id}/${operation}`, body),
}

// --- Изменяемые поля сущностей → PATCH-операции API ---

export interface ChangeShapes {
  'car-brands': { name: string }
  'brand-models': { name: string }
  'model-generations': {
    name: string
    period: { startYear: number | null; endYear: number | null }
    isRestyling: boolean
  }
  'generation-bodies': { code: string; bodyType: BodyType }
  'vehicle-specs': { wheelPosition: WheelPosition }
  engines: { code: string; capacity: number; fuelType: FuelType; fuelInjectionSystem: FuelInjectionSystem }
  gearboxes: { code: string; type: GearboxType; stages: number }
  'power-trains': { wheelDrive: WheelDrive }
}

export type ChangeableResource = keyof ChangeShapes
export type ChangePatch<K extends ChangeableResource> = Partial<ChangeShapes[K]>

interface ChangeOp<V> {
  // суффикс PATCH-эндпоинта
  operation: string
  // тело запроса
  body: (value: V) => object
  // как изменение отражается в lookup-объекте (для optimistic-обновления и сверки)
  lookup: (value: V) => Record<string, unknown>
}

type ChangeOps = {
  [K in ChangeableResource]: { [F in keyof ChangeShapes[K]]: ChangeOp<ChangeShapes[K][F]> }
}

const CHANGES: ChangeOps = {
  'car-brands': {
    name: { operation: 'name', body: (v) => ({ newName: v }), lookup: (v) => ({ name: v }) },
  },
  'brand-models': {
    name: { operation: 'name', body: (v) => ({ newName: v }), lookup: (v) => ({ name: v }) },
  },
  'model-generations': {
    name: { operation: 'name', body: (v) => ({ newName: v }), lookup: (v) => ({ name: v }) },
    period: {
      operation: 'production-period',
      body: (v) => ({ startYear: v.startYear, endYear: v.endYear }),
      lookup: (v) => ({ startYear: v.startYear ?? undefined, endYear: v.endYear ?? undefined }),
    },
    isRestyling: { operation: 'restyling', body: (v) => ({ isRestyling: v }), lookup: (v) => ({ isRestyling: v }) },
  },
  'generation-bodies': {
    code: { operation: 'code', body: (v) => ({ newCode: v }), lookup: (v) => ({ code: v }) },
    bodyType: { operation: 'body-type', body: (v) => ({ bodyType: v }), lookup: (v) => ({ bodyType: v }) },
  },
  'vehicle-specs': {
    wheelPosition: { operation: 'wheel-position', body: (v) => ({ wheelPosition: v }), lookup: (v) => ({ wheelPosition: v }) },
  },
  engines: {
    code: { operation: 'code', body: (v) => ({ newCode: v }), lookup: (v) => ({ code: v }) },
    capacity: { operation: 'capacity', body: (v) => ({ capacity: v }), lookup: (v) => ({ capacity: v }) },
    fuelType: { operation: 'fuel-type', body: (v) => ({ fuelType: v }), lookup: (v) => ({ fuelType: v }) },
    fuelInjectionSystem: {
      operation: 'fuel-injection-system',
      body: (v) => ({ fuelInjectionSystem: v }),
      lookup: (v) => ({ fuelInjectionSystem: v }),
    },
  },
  gearboxes: {
    code: { operation: 'code', body: (v) => ({ newCode: v }), lookup: (v) => ({ code: v }) },
    type: { operation: 'type', body: (v) => ({ type: v }), lookup: (v) => ({ type: v }) },
    stages: { operation: 'stages', body: (v) => ({ stages: v }), lookup: (v) => ({ stages: v }) },
  },
  'power-trains': {
    wheelDrive: { operation: 'wheel-drive', body: (v) => ({ wheelDrive: v }), lookup: (v) => ({ wheelDrive: v }) },
  },
}

export function applyChanges<K extends ChangeableResource>(resource: K, id: string, patch: ChangePatch<K>): Promise<void[]> {
  const ops = CHANGES[resource] as Record<string, ChangeOp<unknown>>
  return Promise.all(
    Object.entries(patch).map(([field, value]) => {
      const op = ops[field]
      return api.change(resource, id, op.operation, op.body(value))
    }),
  )
}

// Сводка optimistic-обновления lookup-объекта по всем полям patch
export function lookupPatch<K extends ChangeableResource>(resource: K, patch: ChangePatch<K>): Record<string, unknown> {
  const ops = CHANGES[resource] as Record<string, ChangeOp<unknown>>
  return Object.entries(patch).reduce<Record<string, unknown>>((acc, [field, value]) => {
    return { ...acc, ...ops[field].lookup(value) }
  }, {})
}

// Проверяет, что read-модель уже отражает patch (в lookup-объекте или карточке)
export function reflectsPatch<K extends ChangeableResource>(resource: K, patch: ChangePatch<K>, item: Lookup<K>): boolean {
  const expected = lookupPatch(resource, patch)
  return Object.entries(expected).every(([field, value]) => {
    const actual = (item as unknown as Record<string, unknown>)[field] ?? null
    return actual === (value ?? null)
  })
}
