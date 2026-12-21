import type { Perk, Rule } from '../types'
import { pairKey } from './analyze'

const any = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
/** Isi slot kosong hanya berdasarkan data aturan: hindari konflik, utamakan yang cocok. */
export function fill(chosen: Perk[], pool: Perk[], index: Map<string, Rule>) {
  const type = (a: Perk, b: Perk) => index.get(pairKey(a.id, b.id))?.relationship_type
  const good = (a: Perk, b: Perk) => ['SYNERGY', 'COMPLEMENT'].includes(type(a, b) ?? '')
  const list = [...chosen]
  if (!list.length) list.push(any(pool.filter(p => pool.some(q => p !== q && good(p, q)))) ?? any(pool))
  while (list.length < 3) {
    const rest = pool.filter(p => !list.some(x => x.id === p.id) && !list.some(x => type(x, p) === 'CONFLICT'))
    const match = rest.filter(p => list.some(x => good(x, p)))
    const next = any(match.length ? match : rest)
    if (!next) break
    list.push(next)
  }
  return list
}
