import { useMemo } from 'react'
import { useBrands } from '../api/queries'

// Lookup-ответы агрегатов не содержат названия марки — берём его из справочника марок
export function useBrandNames() {
  const { data: brands } = useBrands({ includeDeleted: true })
  return useMemo(() => new Map((brands ?? []).map((brand) => [brand.id, brand])), [brands])
}
