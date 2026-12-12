import { useEffect, useState } from 'react'
import { load, save } from '../data/storage'

export function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => {
    const stored = load(key, null)
    if (stored !== null) return stored
    return typeof initialValue === 'function' ? initialValue() : initialValue
  })

  useEffect(() => {
    save(key, value)
  }, [key, value])

  return [value, setValue]
}
