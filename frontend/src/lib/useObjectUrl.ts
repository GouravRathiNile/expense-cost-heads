import { useEffect, useState } from 'react'

/** Object URL for a blob; null until it is ready. It is freed when the blob changes or the component unmounts. */
export function useObjectUrl(blob: Blob | null) {
  const [url, setUrl] = useState<string | null>(null)

  // Made in an effect, not in render: React may run render code twice, which would free a URL still in use.
  useEffect(() => {
    if (!blob) return
    const next = URL.createObjectURL(blob)
    setUrl(next)
    return () => {
      URL.revokeObjectURL(next)
      setUrl(null)
    }
  }, [blob])

  return url
}
