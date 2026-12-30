import { useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { PdfViewer } from '../../../components'
import useFetch from '../../../hooks/useFetch'
import { getHeads } from '../../../services/Modules/ExpenseCostHead/expenseCostHead'
import { toPdfUrl } from '../../../utils/simplePdf'
import { buildHeadsPdf } from './expenseHeadsPdf'

const MESSAGES = { downloaded: 'PDF Downloaded Successfully', downloadFailed: 'PDF download failed. Please try again.' }

/**
 * Expense Cost Heads PDF – made here in the browser (expenseHeadsPdf.js) from the current data,
 * same category as the page. state: { category } ('' = all categories).
 */
export default function ExpenseCostHeadsPdf() {
  const { state } = useLocation()
  const category = state?.category || ''
  const { data, loading } = useFetch(() => getHeads(), [], { initialData: null })

  const url = useMemo(() => {
    if (!data) return null
    try {
      const cats = category ? data.filter((c) => c.category === category) : data
      const blob = buildHeadsPdf({ cats, label: category || 'All categories' })
      return toPdfUrl(blob)
    } catch {
      toast.error('PDF could not be made!')
      return null
    }
  }, [data, category])

  const slug = category ? `_${category.replace(/[^A-Za-z0-9]+/g, '_')}` : ''
  return <PdfViewer title={`Expense Cost Heads · ${category || 'All categories'}`} url={url} fileName={`Expense_Cost_Heads${slug}.pdf`} loading={loading} messages={MESSAGES} />
}
