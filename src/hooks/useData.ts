import { useEffect, useState } from 'react'
import { load } from '../services/data'
export function useData<T>(name: string) {
  const [state, set] = useState<{ data?: T; error?: string }>({})
  useEffect(() => { load<T>(name).then(data => set({ data })).catch(e => set({ error: String(e.message ?? e) })) }, [name])
  return state
}
