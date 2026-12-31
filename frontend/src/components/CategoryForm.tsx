'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'
import { LuSave } from 'react-icons/lu'
import { api } from '../lib/api'
import { MAX_NAME_LENGTH, sameName } from '../lib/format'
import { useSave } from '../lib/useSave'
import type { ExpenseCategory } from '../types/api'
import Button from './Button'
import FormCard from './FormCard'
import FormDrawer from './FormDrawer'
import TextBox from './TextBox'

interface Props {
  /** The category to rename; null adds a new one. */
  category: ExpenseCategory | null
  all: ExpenseCategory[]
  onSaved: () => void
  onClose: () => void
}

/** Add or rename a category, in the side panel. */
export default function CategoryForm({ category, all, onSaved, onClose }: Props) {
  const [name, setName] = useState(category?.name ?? '')
  const trimmed = name.trim()
  const duplicate = all.some((c) => c.id !== category?.id && sameName(c.name, name))
  const dirty = trimmed !== (category?.name ?? '')

  const { form, onSubmit, saving, tried, message } = useSave({
    dirty,
    invalid: !trimmed || duplicate ? 1 : 0,
    save: () => (category ? api.renameCategory(category.id, { name: trimmed }) : api.createCategory({ name: trimmed })),
    onSaved: () => {
      toast.success(category ? `Renamed to ${trimmed}` : `${trimmed} added`)
      onSaved()
    },
  })
  const error = duplicate ? 'This category already exists' : tried && !trimmed ? 'Category name is required' : ''

  return (
    <FormDrawer
      title={category ? 'Edit category' : 'New category'}
      subtitle={category ? 'Its expense heads and items stay as they are.' : 'Add expense heads to it after saving.'}
      form={form}
      onSubmit={onSubmit}
      message={message}
      saving={saving}
      dirty={dirty}
      onClose={onClose}
      footer={(close) => (
        <>
          <Button type="submit" variant="primary" icon={LuSave} loading={saving} disabled={!!category && !dirty}>
            Save category
          </Button>
          <Button variant="ghost" onClick={close} disabled={saving}>
            Cancel
          </Button>
        </>
      )}
    >
      <FormCard title="Category">
        <TextBox label="Category name" required value={name} onChange={setName} error={error} maxLength={MAX_NAME_LENGTH} placeholder="e.g. Rooms" hint="Each category name can be used once." disabled={saving} />
      </FormCard>
    </FormDrawer>
  )
}
