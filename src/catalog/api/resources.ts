import { catalogApi } from './client'

export type Gender = 'm' | 'f' | 'n'

export type SearchField = 'name' | 'code' | 'oemNormalized' | null

export interface ResourceMetaBase {
  one: string
  many: string
  forms: readonly [one: string, few: string, many: string]
  // род названия — для согласования сообщений («удалён / удалена»)
  g: Gender
  // поле, по которому работает prefix-поиск
  searchField: SearchField
}

// PATCH-операция для одного изменяемого поля сущности
export interface ChangeOp<V> {
  // суффикс PATCH-эндпоинта
  operation: string
  // тело запроса
  body: (value: V) => object
  // как изменение отражается в lookup-объекте (для optimistic-обновления и сверки)
  lookup: (value: V) => Record<string, unknown>
}

export type ChangeOps<Shapes> = {
  [K in keyof Shapes]: { [F in keyof Shapes[K]]: ChangeOp<Shapes[K][F]> }
}

// Выполняет все PATCH-запросы для изменённых полей сущности
export function applyChangeOps(
  resource: string,
  id: string,
  patch: Record<string, unknown>,
  ops: Record<string, ChangeOp<unknown>>,
): Promise<void[]> {
  return Promise.all(
    Object.entries(patch).map(([field, value]) => {
      const op = ops[field]
      return catalogApi.change(resource, id, op.operation, op.body(value))
    }),
  )
}

// Сводка optimistic-обновления lookup-объекта по всем полям patch
export function lookupPatchFromOps(
  patch: Record<string, unknown>,
  ops: Record<string, ChangeOp<unknown>>,
): Record<string, unknown> {
  return Object.entries(patch).reduce<Record<string, unknown>>(
    (acc, [field, value]) => ({ ...acc, ...ops[field].lookup(value) }),
    {},
  )
}

export function pastTense(gender: Gender, forms: Record<Gender, string>): string {
  return forms[gender]
}
