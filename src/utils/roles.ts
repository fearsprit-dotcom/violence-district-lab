// Peran Survivor dalam tim. Kecocokan perk dibaca dari kategori dan tag wiki; item dari deskripsinya.
import type { Perk, Rule } from '../types'
import { pairKey } from './analyze'

export interface Role { id: string; name: string; task: string; cats: string[]; tags: string[]; items: string[] }
export const ROLES: Role[] = [
  { id: 'repair', name: 'Tukang repair', task: 'Menyelesaikan generator.', cats: ['repair'], tags: ['repair', 'generator'], items: ['shadow-clone'] },
  { id: 'rescue', name: 'Penyelamat', task: 'Unspike dan melindungi teman.', cats: ['rescue', 'anti_tunnel'], tags: ['unspike'], items: ['flashlight'] },
  { id: 'healer', name: 'Healer', task: 'Memulihkan teman yang terluka.', cats: ['healing'], tags: ['heal'], items: ['bandage'] },
  { id: 'scout', name: 'Pengintai', task: 'Memberi tahu posisi Killer.', cats: ['information'], tags: ['aura', 'early_warning'], items: ['motion-tracker', 'waxbound-candle'] },
  { id: 'runner', name: 'Pelari', task: 'Mengulur waktu saat dikejar.', cats: ['escape_speed', 'vault'], tags: ['vault', 'window', 'pallet'], items: ['parrying-dagger', 'adrenaline-shot'] },
  { id: 'stealth', name: 'Siluman', task: 'Bergerak tanpa ketahuan.', cats: ['stealth'], tags: ['stealth', 'anti_aura'], items: ['gate', 'shadow-clone'] },
]
export const fit = (p: Perk, r: Role) =>
  (r.cats.includes(p.category) ? 4 : 0) + (p.secondary.some(c => r.cats.includes(c)) ? 2 : 0) + (p.tags.some(t => r.tags.includes(t)) ? 1 : 0)

const any = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
/** 3 perk + 1 item untuk sebuah peran: pilih yang paling cocok, hindari konflik, acak di antara yang setara. */
export function roleBuild(role: Role, perks: Perk[], index: Map<string, Rule>) {
  const list: Perk[] = []
  while (list.length < 3) {
    const rest = perks.filter(p => p.side === 'Survivor' && fit(p, role) && !list.includes(p))
      .map(p => {
        const types = list.map(x => index.get(pairKey(x.id, p.id))?.relationship_type)
        return { p, v: types.includes('CONFLICT') ? -1 : fit(p, role) + (types.includes('SYNERGY') ? 2 : types.includes('COMPLEMENT') ? 1 : 0) }
      }).filter(x => x.v > 0)
    if (!rest.length) break
    const best = Math.max(...rest.map(x => x.v))
    list.push(any(rest.filter(x => x.v >= best - 1)).p)
  }
  return { perks: list, gear: any(role.items) }
}
/** Peran yang paling menonjol dari sebuah build. */
export function roleOf(perks: Perk[]) {
  const points = ROLES.map(r => ({ r, v: perks.reduce((s, p) => s + fit(p, r), 0) })).sort((a, b) => b.v - a.v)
  return points[0]?.v >= 4 ? points[0].r : undefined
}
