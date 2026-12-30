import { LuCircleAlert, LuCircleCheck, LuCircleHelp, LuUndo2 } from 'react-icons/lu'
import Modal from './Modal'
import Button from './Button'

// tone → confirm button variant + icon tile colours
const TONES = {
  primary: { btn: 'primary', icon: LuCircleHelp, tile: 'bg-primarySoft text-primary' },
  error: { btn: 'danger', icon: LuCircleAlert, tile: 'bg-errorSoft text-error' },
  success: { btn: 'success', icon: LuCircleCheck, tile: 'bg-successSoft text-success' },
  warning: { btn: 'warning', icon: LuUndo2, tile: 'bg-warningSoft text-warning' },
}

/**
 * Yes/no dialog: icon tile, title, one-line message, optional body (children, e.g. a reason field),
 * Cancel + Confirm on the right. No ✕ – Esc / overlay / Cancel close it.
 * tone: primary | error | success | warning (danger = tone "error"). icon overrides the tone icon.
 */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  danger = false,
  tone,
  icon,
  loading = false,
  confirmDisabled = false,
  children,
}) {
  const t = TONES[tone || (danger ? 'error' : 'primary')] || TONES.primary
  const Icon = icon || t.icon
  return (
    <Modal open={open} onClose={loading ? undefined : onClose} size="sm" showClose={false}>
      <div className="pt-6">
        <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${t.tile}`}>
          <Icon size={22} strokeWidth={2.25} />
        </span>
        <h2 className="mt-4 text-lg font-extrabold tracking-tight text-textStrong">{title}</h2>
        {message && <p className="mt-1 text-sm text-subtle">{message}</p>}
        {children && <div className="mt-5">{children}</div>}
        <div className="mt-6 flex justify-end gap-2.5">
          <Button variant="secondary" size="md" onClick={onClose} disabled={loading} className="min-w-[88px]">
            {cancelText}
          </Button>
          <Button variant={t.btn} size="md" onClick={onConfirm} loading={loading} disabled={confirmDisabled} className="min-w-[88px]">
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
