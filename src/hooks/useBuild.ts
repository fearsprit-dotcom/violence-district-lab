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
  // ?g= adalah senjata/item atau Killer; dipertahankan saat perk berubah.
  const gear = params.get('g') ?? ''
  const write = (p: string, g: string) => setParams({ ...(p.replace(/,/g, '') && { p }), ...(g && { g }) }, { replace: true })
  const set = (i: number, p: Perk | null) => {
    const next = slots.map((s, j) => (j === i ? p : s))
    write(next.map(s => s?.id ?? '').join(','), gear)
  }
  const setAll = (list: Perk[], g = gear) => write([0, 1, 2].map(i => list[i]?.id ?? '').join(','), g)
  const setGear = (g: string) => write(slots.map(s => s?.id ?? '').join(','), g)
  const chosen = slots.filter((s): s is Perk => !!s)
  return { slots, chosen, gear, set, setAll, setGear, clear: () => setParams({}, { replace: true }), query: params.toString() }
}
