// Variabel ke-4 sebuah build: senjata/item (Survivor) atau Killer yang dipakai.
import type { Interaction, Item, Killer, Side } from '../types'

export interface Link { perk: string; good: boolean; why: string; level: string }
export interface Gear { id: string; name: string; image: string | null; desc: string; functions: string[]; links: Link[] }

// Fungsi item dibaca dari deskripsi wiki; item tanpa fungsi yang jelas pada grafik dibiarkan kosong.
const ITEM_FUNCTIONS: Record<string, string[]> = {
  Bandage: ['healing'], 'Motion Tracker': ['information'], 'WaxBound Candle': ['information'],
  'Adrenaline Shot': ['escape_speed'], Gate: ['escape_speed'],
}
// Satu-satunya hubungan item–perk yang tertulis di deskripsi perk: pemicu "parry, stun, atau blind".
const ITEM_LINKS: Record<string, string> = {
  'Parrying Dagger': 'Parry/stun dari dagger memicu Debut Showcase.',
  'Twist of Fate': 'Stun dari pistol memicu Debut Showcase.',
  Flashlight: 'Blind dari senter memicu Debut Showcase.',
  'Riot Shield': 'Stun dari charge shield memicu Debut Showcase.',
}
const TAG: Record<string, string> = {
  stealth: 'stealth', chase: 'chase_speed', mobility: 'chase_speed', info: 'information', anti_heal: 'anti_heal',
  slow: 'chase_control', global_slow: 'chase_control', zoning: 'chase_control', trap: 'chase_control', pull: 'chase_control', tether: 'chase_control', grab: 'chase_control',
}
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')

export const items = (list: Item[]): Gear[] => list.map(i => ({
  id: slug(i.name), name: i.name, image: i.image, desc: i.description_indonesian, functions: ITEM_FUNCTIONS[i.name] ?? [],
  links: ITEM_LINKS[i.name] ? [{ perk: 'Debut Showcase', good: true, why: ITEM_LINKS[i.name], level: 'dari deskripsi wiki' }] : [],
}))

export const killers = (list: Killer[], inter: (Interaction & { mechanic_tags?: string[] })[], names: Map<string, string>): Gear[] => list.map(k => {
  const own = inter.filter(x => x.killer === k.name)
  return {
    id: slug(k.name), name: k.name, image: k.image, desc: k.description_indonesian,
    functions: [...new Set(own.flatMap(x => x.mechanic_tags ?? []).map(t => TAG[t]).filter(Boolean))],
    links: own.filter(x => x.evidence_level !== 'UNVERIFIED').flatMap(x => ([[x.perks_may_enhance, true], [x.perks_may_hinder, false]] as const)
      .flatMap(([ids, good]) => ids.map(id => ({ perk: names.get(id) ?? id, good, why: `${x.ability}: ${x.reason}`, level: x.evidence_level === 'STRONG THEORY' ? 'teori kuat' : 'teori' })))),
  }
})

export const gearName = (side: Side) => side === 'Survivor' ? 'Senjata / item' : 'Killer'
