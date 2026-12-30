'use client'

import { LuCircleAlert } from 'react-icons/lu'
import Button from './Button'
import Modal from './Modal'

interface Props {
  title: string
  message: string
  confirmText: string
  loading: boolean
  onClose: () => void
  onConfirm: () => void
}

/** "Are you sure?" dialog for something that cannot be undone. Render it only while open. Esc / overlay / Cancel close it. */
export default function ConfirmDialog({ title, message, confirmText, loading, onClose, onConfirm }: Props) {
  return (
    <Modal onClose={loading ? undefined : onClose} size="sm" showClose={false}>
      <div className="pt-6">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-errorSoft text-error">
          <LuCircleAlert size={22} strokeWidth={2.25} />
        </span>
        <h2 className="mt-4 text-lg font-extrabold tracking-tight text-textStrong">{title}</h2>
        <p className="mt-1 text-sm text-subtle">{message}</p>
        <div className="mt-6 flex justify-end gap-2.5">
          <Button variant="secondary" size="md" onClick={onClose} disabled={loading} className="min-w-[88px]">
            Cancel
          </Button>
          <Button variant="danger" size="md" onClick={onConfirm} loading={loading} className="min-w-[88px]">
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
