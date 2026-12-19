import { Link } from '../../../core/router/Router'
import { paths } from '../paths'
import type { BrandTab } from '../paths'
import type { useBrandNames } from './useBrandNames'

export function BrandLink({
  brandId,
  brandById,
  tab,
}: {
  brandId: string | undefined
  brandById: ReturnType<typeof useBrandNames>
  tab: BrandTab
}) {
  const brand = brandId ? brandById.get(brandId) : undefined
  return brand ? <Link to={paths.brand(brand.id, tab)}>{brand.name}</Link> : <>—</>
}
