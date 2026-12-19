import { createContext, use } from 'react'
import type { ReactNode } from 'react'

export type ToastTone = 'success' | 'error' | 'info'

export interface ToastAction {
  label: string
  onClick: () => void
}

export interface ToastInput {
  tone?: ToastTone
  title: ReactNode
  description?: ReactNode
  action?: ToastAction
  // 0 — не скрывать автоматически
  duration?: number
}

export interface ToastItem extends ToastInput {
  id: number
  tone: ToastTone
}

export interface ToastApi {
  notify: (toast: ToastInput) => number
  dismiss: (id: number) => void
  success: (title: ReactNode, options?: Omit<ToastInput, 'tone' | 'title'>) => number
  error: (title: ReactNode, description?: ReactNode, options?: Omit<ToastInput, 'tone' | 'title' | 'description'>) => number
  info: (title: ReactNode, options?: Omit<ToastInput, 'tone' | 'title'>) => number
}

export const ToastContext = createContext<ToastApi | null>(null)

export function useToast(): ToastApi {
  const toast = use(ToastContext)
  if (!toast) throw new Error('useToast должен использоваться внутри ToastProvider')
  return toast
}
