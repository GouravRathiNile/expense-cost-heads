import { useCallback, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { errorText } from './api'

/** Loads data when the component mounts; refresh() loads it again. A failure shows a toast and keeps the old data. Pass a stable fetcher. */
export function useFetch<T>(fetcher: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const latest = useRef(0) // only the newest call may set state

  const refresh = useCallback(async () => {
    const call = ++latest.current
    setLoading(true)
    try {
      const result = await fetcher()
      if (call === latest.current) setData(result)
    } catch (err) {
      if (call === latest.current) toast.error(errorText(err))
    } finally {
      if (call === latest.current) setLoading(false)
    }
  }, [fetcher])

  useEffect(() => {
    void refresh()
    return () => {
      latest.current++
    }
  }, [refresh])

  return { data, loading, refresh }
}
