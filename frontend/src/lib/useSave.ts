import { type FormEvent, useEffect, useRef, useState } from 'react'
import { errorText } from './api'
import { useUnsavedGuard } from './unsaved'

interface Options {
  dirty: boolean
  /** Number of fields with an error. */
  invalid: number
  save: () => Promise<unknown>
  onSaved: () => void
}

/**
 * Saving a form: blocks a form with errors (focuses the first wrong field), shows server errors in `message`,
 * and warns before unsaved changes are lost. `tried` is true after the first Save, when empty fields may turn red.
 */
export function useSave({ dirty, invalid, save, onSaved }: Options) {
  const form = useRef<HTMLFormElement>(null)
  const [tries, setTries] = useState(0)
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')
  useUnsavedGuard(dirty)

  useEffect(() => {
    if (tries) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [tries])

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setTries((n) => n + 1)
    setServerError('')
    if (invalid || saving) return
    setSaving(true)
    try {
      await save()
      onSaved()
    } catch (err) {
      setServerError(errorText(err)) // the form stays open with the changes
      setSaving(false)
    }
  }

  const tried = tries > 0
  const message = tried && invalid ? `Please fix ${invalid} highlighted field${invalid === 1 ? '' : 's'} before saving.` : serverError
  return { form, onSubmit, saving, tried, message }
}
