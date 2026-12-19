import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ToastContext } from '../../core/toast/toastContext'
import type { ToastApi, ToastItem, ToastTone } from '../../core/toast/toastContext'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { Button, IconButton } from './Button'

const TONE_ICONS: Record<ToastTone, IconName> = {
  success: 'check-circle',
  error: 'alert-circle',
  info: 'info',
}

function ToastViewport({ toasts, onDismiss }: { toasts: readonly ToastItem[]; onDismiss: (id: number) => void }) {
  return (
    <div className="toast-region" role="region" aria-label="Уведомления" aria-live="polite" aria-relevant="additions">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast--${toast.tone}`}>
          <span className="toast__icon">
            <Icon name={TONE_ICONS[toast.tone]} size={18} />
          </span>
          <div className="toast__content">
            <div className="toast__title">{toast.title}</div>
            {toast.description ? <div className="toast__desc">{toast.description}</div> : null}
          </div>
          {toast.action ? (
            <Button
              variant="ghost"
              size="sm"
              className="toast__action"
              onClick={() => {
                toast.action?.onClick()
                onDismiss(toast.id)
              }}
            >
              {toast.action.label}
            </Button>
          ) : null}
          <IconButton icon="close" label="Закрыть уведомление" size={16} onClick={() => onDismiss(toast.id)} />
        </div>
      ))}
    </div>
  )
}

let nextToastId = 1

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>())

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.current.delete(id)
    }
    setToasts((list) => list.filter((toast) => toast.id !== id))
  }, [])

  const notify = useCallback(
    (toast: Omit<ToastItem, 'id' | 'tone'> & { tone?: ToastTone }) => {
      const id = nextToastId++
      const duration = toast.duration ?? (toast.action ? 8000 : 4500)
      setToasts((list) => [...list.slice(-3), { tone: 'info', ...toast, id }])
      if (duration > 0) {
        timers.current.set(id, setTimeout(() => dismiss(id), duration))
      }
      return id
    },
    [dismiss],
  )

  useEffect(() => {
    const pending = timers.current
    return () => {
      for (const timer of pending.values()) clearTimeout(timer)
      pending.clear()
    }
  }, [])

  const api = useMemo<ToastApi>(
    () => ({
      notify,
      dismiss,
      success: (title, options = {}) => notify({ tone: 'success', title, ...options }),
      error: (title, description, options = {}) => notify({ tone: 'error', title, description, ...options }),
      info: (title, options = {}) => notify({ tone: 'info', title, ...options }),
    }),
    [notify, dismiss],
  )

  return (
    <ToastContext value={api}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext>
  )
}
