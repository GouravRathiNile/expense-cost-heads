'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'
import { errorText } from '../lib/api'
import Button from './Button'
import Modal from './Modal'
import { TextBox } from './FormFields'
import { MAX_NAME_LENGTH, sameName } from '../lib/format'

interface Props {
  what: string
  title: string
  subtitle: string
  placeholder: string
  /** Current name when renaming. */
  edit?: string
  names: string[]
  onSave: (name: string) => Promise<unknown>
  onClose: () => void
  onSaved: () => void
}

/**
 * One-field name popup, used for add / rename of a master value. Render it only while open: {open && <NameModal … />}.
 * Name must be unique (trimmed, case ignored). Mounted only while open, so state starts fresh each time.
 * what = the thing's name for texts (e.g. 'Category'). names = existing names (for the duplicate check).
 * onSave(name) does the API call.
 */
export default function NameModal({ what, title, subtitle, placeholder, edit, names, onSave, onClose, onSaved }: Props) {
  const [name, setName] = useState(edit || '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const save = async () => {
    const n = name.trim()
    if (!n) return setError(`${what} name is required`)
    if (names.some((x) => sameName(x, n) && !sameName(x, edit || ''))) return setError(`This ${what.toLowerCase()} already exists`)
    if (edit && n === edit) return onClose()
    setSaving(true)
    try {
      await onSave(n)
      toast.success(`${what} ${edit ? 'updated' : 'added'}!`)
      onSaved()
    } catch (e) {
      toast.error(errorText(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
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
          label={`${what} name`}
          maxLength={MAX_NAME_LENGTH}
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
