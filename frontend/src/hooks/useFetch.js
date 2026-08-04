import { useCallback, useEffect, useState } from 'react'

/**
 * Pola standar konsumsi API: satu hook mengelola data, loading, dan error sekaligus.
 * fetcher menerima AbortSignal supaya request lama dibatalkan saat dependensi berubah
 * — ini yang mencegah hasil pencarian lama menimpa hasil yang baru.
 */
export function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    setLoading(true)
    setError(null)

    fetcher(controller.signal)
      .then((result) => {
        if (active) setData(result)
      })
      .catch((err) => {
        if (err.name === 'AbortError' || !active) return
        setError(err)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    // Cleanup: dijalankan sebelum efek berikutnya dan saat komponen unmount.
    return () => {
      active = false
      controller.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadKey])

  return { data, loading, error, reload }
}
