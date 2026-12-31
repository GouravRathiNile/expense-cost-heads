'use client'

import { useState } from 'react'
import { LuTrash2 } from 'react-icons/lu'
import { errorText } from '../lib/api'
import Button from './Button'

interface Props {
  question: string
  onDelete: () => Promise<void>
  onCancel: () => void
}

/** "Delete …?" with Delete and Cancel, shown in place of the button that asked. */
export default function InlineConfirm({ question, onDelete, onCancel }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const remove = async () => {
    setBusy(true)
    setError('')
    try {
      await onDelete()
    } catch (e) {
      setError(errorText(e))
      setBusy(false)
    }
  }
  return (
    <div role="group" aria-label={question} className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-medium text-bad">{question}</span>
      <Button variant="danger" size="sm" icon={LuTrash2} loading={busy} onClick={remove}>
        Delete
      </Button>
      <Button variant="ghost" size="sm" autoFocus disabled={busy} onClick={onCancel}>
        Cancel
      </Button>
      {error && (
        <p role="alert" className="w-full text-xs text-bad">
          {error}
        </p>
      )}
    </div>
  )
}
