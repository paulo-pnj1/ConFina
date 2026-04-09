import { useState, useEffect } from 'react'

/**
 * Debounces a value by the specified delay (ms).
 * Useful for search inputs to avoid firing API calls on every keystroke.
 *
 * @example
 * const debouncedSearch = useDebounce(searchTerm, 400)
 * // debouncedSearch only updates 400ms after the user stops typing
 */
export function useDebounce<T>(value: T, delay = 400): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
