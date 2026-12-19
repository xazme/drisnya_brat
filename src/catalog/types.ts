import type { ReactNode } from 'react'
import type { RouteDefinition } from '../core/router/Router'
import type { IconName } from '../components/ui/Icon'

export type { RouteDefinition }

export interface NavItem {
  to: string
  label: string
  match: RegExp
  icon?: IconName
}

// Каталог — самостоятельный домен со своими справочниками и маршрутами
// (автомобили, шины, диски). Боковое меню строится из этого реестра
export interface CatalogDefinition {
  id: string
  title: string
  nav: readonly NavItem[]
  routes: readonly RouteDefinition[]
}

// Секция-расширение карточки автомобиля: другой каталог (запчасти, шины…)
// регистрирует её в app/routes.tsx, не создавая импорт из cars в свою фичу
export interface VehicleDetailSection {
  id: string
  render: (vehicleId: string) => ReactNode
}
