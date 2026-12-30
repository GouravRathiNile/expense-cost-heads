import { useCallback, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'

/**
 * Small data-loading helper for list screens.
 *   const { data, loading, refresh } = useFetch(() => getList(filters), [filters])
 * Shows an error toast on failure. `refresh()` re-runs the fetcher.
 */
export default function useFetch(fetcher, deps = [], { initialData = null, errorText } = {}) {
  const [data, setData] = useState(initialData)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const callId = useRef(0)
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  const run = useCallback(async () => {
    const id = ++callId.current
    setLoading(true)
    setError(null)
    try {
      const result = await fetcherRef.current()
      if (id === callId.current) setData(result)
    } catch (err) {
      if (id === callId.current) {
        setError(err)
        toast.error(errorText || err?.message || 'Failed to load data')
      }
    } finally {
      if (id === callId.current) setLoading(false)
    }
  }, [errorText])

  useEffect(() => {
    run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, setData, loading, error, refresh: run }
}
