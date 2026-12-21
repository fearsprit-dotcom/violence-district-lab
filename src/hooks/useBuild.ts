import { useSearchParams } from 'react-router-dom'
import type { Perk } from '../types'
/** Build disimpan di URL (#/lab?p=a,b,c) sehingga bisa dibagikan. */
export function useBuild(perks: Perk[] = []) {
  const [params, setParams] = useSearchParams()
  const slots: (Perk | null)[] = [null, null, null]
  ;(params.get('p') ?? '').split(',').slice(0, 3).forEach((id, i) => {
    const p = perks.find(x => x.id === id)
    if (p && !slots.some(s => s && (s.id === p.id)) && !slots.some(s => s && s.side !== p.side)) slots[i] = p
  })
  const set = (i: number, p: Perk | null) => {
    const next = slots.map((s, j) => (j === i ? p : s))
    const ids = next.map(s => s?.id ?? '')
    setParams(ids.some(Boolean) ? { p: ids.join(',') } : {}, { replace: true })
  }
  const setAll = (list: Perk[]) => setParams(list.length ? { p: [0, 1, 2].map(i => list[i]?.id ?? '').join(',') } : {}, { replace: true })
  const chosen = slots.filter((s): s is Perk => !!s)
  return { slots, chosen, set, setAll, clear: () => setParams({}, { replace: true }), query: params.toString() }
}
