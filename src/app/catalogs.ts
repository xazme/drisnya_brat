import type { ReactNode } from 'react'

export interface NavItem {
  to: string
  label: string
  match: RegExp
}

export interface RouteDefinition {
  path: string
  element: ReactNode
}

// Каталог — самостоятельный домен со своими справочниками и маршрутами
// (автомобили, шины, диски). Боковое меню строится из этого реестра
export interface CatalogDefinition {
  id: string
  title: string
  nav: readonly NavItem[]
  routes: readonly RouteDefinition[]
}
