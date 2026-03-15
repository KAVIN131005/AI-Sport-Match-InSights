import { useState, useEffect, useCallback } from 'react'

export function useApi(apiFunc, params = null, autoFetch = true) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const execute = useCallback(async (...args) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiFunc(...args)
      setData(response.data)
      return response.data
    } catch (err) {
      const message = err.response?.data?.detail || err.message || 'An error occurred'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [apiFunc])

  useEffect(() => {
    if (autoFetch) {
      if (params) {
        execute(...(Array.isArray(params) ? params : [params]))
      } else {
        execute()
      }
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return { data, loading, error, execute, setData }
}

export default useApi
