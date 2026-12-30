'use client'

import { useSearchParams } from 'next/navigation'
import { useMemo } from 'react'
import { api } from '../lib/api'
import { buildHeadsPdf } from '../lib/expenseHeadsPdf'
import { useFetch } from '../lib/useFetch'
import { useObjectUrl } from '../lib/useObjectUrl'
import PdfViewer from './PdfViewer'

/** Expense Cost Heads PDF, made in the browser from the current data. ?category=<id> limits it to one category. */
export default function ExpenseCostHeadsPdf() {
  const id = useSearchParams().get('category')
  const { data, loading } = useFetch(api.listCategories)
  const selected = data?.find((c) => String(c.id) === id)
  const label = selected?.name ?? 'All categories'

  const blob = useMemo(() => {
    if (!data) return null
    return buildHeadsPdf({ cats: selected ? [selected] : data, label })
  }, [data, selected, label])
  const url = useObjectUrl(blob)

  const slug = selected ? `_${selected.name.replace(/[^A-Za-z0-9]+/g, '_')}` : ''
  return (
    <PdfViewer
      title={`Expense Cost Heads · ${label}`}
      url={url}
      fileName={`Expense_Cost_Heads${slug}.pdf`}
      loading={loading || (!!blob && !url)}
      backTo={`/expense-cost-head${selected ? `?category=${selected.id}` : ''}`}
    />
  )
}
