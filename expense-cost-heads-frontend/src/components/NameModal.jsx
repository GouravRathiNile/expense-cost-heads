import { useState } from 'react'
import toast from 'react-hot-toast'
import Button from './Button'
import Modal from './Modal'
import { TextBox } from './FormFields'

const sameName = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase()

/**
 * One-field name popup, used for add / rename of a master value (Consultants category + brand,
 * Expense Cost Heads category / head / item). Render it only while open: {open && <NameModal … />}.
 * Name must be unique (trimmed, case ignored). Mounted only while open, so state starts fresh each time.
 * what = the thing's name for texts ('Category', 'Brand', 'Expense head' …). names = existing names (for the duplicate check).
 * label: field label (default "<what> name"). onSave(name) does the API call; it returns nothing on success.
 */
export default function NameModal({ what, title, subtitle, label, placeholder, edit, names = [], onSave, onClose, onSaved }) {
  const [name, setName] = useState(edit || '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const save = async () => {
    const n = name.trim()
    if (!n) return setError(`${what} name is required`)
    if (names.some((x) => sameName(x, n) && !sameName(x, edit))) return setError(`This ${what.toLowerCase()} already exists`)
    if (edit && n === edit) return onClose()
    setSaving(true)
    try {
      await onSave(n)
      toast.success(`${what} ${edit ? 'updated' : 'added'}!`)
      onSaved(n)
    } catch (e) {
      toast.error(e?.message || 'Save failed!')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      onClose={saving ? undefined : onClose}
      size="sm"
      title={title}
      subtitle={subtitle}
      footer={
        <>
          <Button variant="outline" size="md" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button size="md" onClick={save} loading={saving}>
            Save {what}
          </Button>
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
        noValidate
      >
        <TextBox
          label={label || `${what} name`}
          required
          value={name}
          onChange={(v) => {
            setName(v)
            setError('')
          }}
          error={error}
          placeholder={placeholder}
          autoFocus
        />
      </form>
    </Modal>
  )
}
