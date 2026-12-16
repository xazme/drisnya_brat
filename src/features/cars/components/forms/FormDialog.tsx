import type { FormEvent, ReactNode } from 'react'
import { Dialog, DialogBody, DialogFooter, DialogHeader } from '../../../../components/ui/Dialog'
import type { DialogSize } from '../../../../components/ui/Dialog'
import { Alert } from '../../../../components/ui/Alert'
import { Button } from '../../../../components/ui/Button'

export interface FormDialogProps {
  title: string
  description?: ReactNode
  onClose: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  submitLabel?: string
  isPending?: boolean
  error?: Error | null
  canSubmit?: boolean
  size?: DialogSize
  children: ReactNode
}

export function FormDialog({
  title,
  description,
  onClose,
  onSubmit,
  submitLabel = 'Сохранить',
  isPending = false,
  error,
  canSubmit = true,
  size,
  children,
}: FormDialogProps) {
  return (
    <Dialog onClose={onClose} label={title} size={size}>
      <form className="dialog__form" noValidate onSubmit={onSubmit}>
        <DialogHeader title={title} description={description} onClose={onClose} />
        <DialogBody>
          <div className="form">
            {error ? <Alert tone="danger" title="Не удалось сохранить" description={error.message} /> : null}
            {children}
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={onClose} disabled={isPending}>
            Отмена
          </Button>
          <Button type="submit" variant="primary" loading={isPending} disabled={!canSubmit}>
            {submitLabel}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  )
}
