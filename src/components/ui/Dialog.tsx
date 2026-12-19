import { useEffect, useRef } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { IconButton } from './Button'

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl'

export interface DialogProps {
  onClose: () => void
  label: string
  size?: DialogSize
  className?: string
  children: ReactNode
}

// Модальный диалог на нативном <dialog>: топ-слой, ловушка фокуса и Esc из коробки.
// Содержимое лежит в dialog__inner без отступов, поэтому клик по подложке всегда
// попадает в сам <dialog>
export function Dialog({ onClose, label, size = 'md', className, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const onCloseRef = useRef(onClose)
  const backdropDown = useRef(false)

  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.showModal()
    // Нативный диалог фокусирует первый доступный элемент (кнопку закрытия) —
    // вместо этого фокусируем первое поле формы
    const initial =
      el.querySelector<HTMLElement>('[data-autofocus]') ??
      el.querySelector<HTMLElement>('.dialog__body input:not([type="hidden"]), .dialog__body select, .dialog__body textarea')
    initial?.focus()
    const handleCancel = (event: Event) => {
      event.preventDefault()
      onCloseRef.current()
    }
    // Клик по подложке: и нажатие, и отпускание должны попасть в сам <dialog>
    const handlePointerDown = (event: PointerEvent) => {
      backdropDown.current = event.target === el
    }
    const handleClick = (event: MouseEvent) => {
      if (event.target === el && backdropDown.current) onCloseRef.current()
      backdropDown.current = false
    }
    el.addEventListener('cancel', handleCancel)
    el.addEventListener('pointerdown', handlePointerDown)
    el.addEventListener('click', handleClick)
    return () => {
      el.removeEventListener('cancel', handleCancel)
      el.removeEventListener('pointerdown', handlePointerDown)
      el.removeEventListener('click', handleClick)
      el.close()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className={cx('dialog', size !== 'md' && `dialog--${size}`, className)}
      aria-label={label}
    >
      <div className="dialog__inner">{children}</div>
    </dialog>
  )
}

export interface DialogHeaderProps {
  title: ReactNode
  description?: ReactNode
  onClose?: () => void
  actions?: ReactNode
}

export function DialogHeader({ title, description, onClose, actions }: DialogHeaderProps) {
  return (
    <div className="dialog__header">
      <div className="grow">
        <h2 className="dialog__title">{title}</h2>
        {description ? <div className="dialog__desc">{description}</div> : null}
      </div>
      {actions}
      {onClose ? <IconButton icon="close" label="Закрыть" onClick={onClose} /> : null}
    </div>
  )
}

export function DialogBody(props: ComponentPropsWithRef<'div'>) {
  const { className, ...rest } = props
  return <div className={cx('dialog__body', className)} {...rest} />
}

export function DialogFooter(props: ComponentPropsWithRef<'div'>) {
  const { className, ...rest } = props
  return <div className={cx('dialog__footer', className)} {...rest} />
}
