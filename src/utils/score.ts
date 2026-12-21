// Nilai build. Hubungan yang tertulis di data dipakai apa adanya; sisanya diperkirakan dari mekanik
// (fungsi dan tag wiki). Bobot di bawah adalah pilihan desain, bukan hasil uji pertandingan.
import type { Perk, RelType } from '../types'
import type { analyze } from './analyze'
import type { Gear } from './gear'
import { label } from './ui'

export type Kind = 'synergy' | 'flow' | 'complement' | 'conditional' | 'overlap' | 'conflict'
export interface Link { a: string; b: string; kind: Kind; why: string; written: boolean }
export const KIND: Record<Kind, [string, number, string]> = {
  synergy: ['Sinergi', 1, '#123a1c'], flow: ['Satu alur', .75, '#1d3a12'], complement: ['Melengkapi', .65, '#0e2f4a'],
  conditional: ['Bersyarat', .5, '#5c3307'], overlap: ['Tumpang tindih', .3, '#4a3d08'], conflict: ['Konflik', 0, '#6d0a10'],
}
const WRITTEN: Partial<Record<RelType, Kind>> = { SYNERGY: 'synergy', COMPLEMENT: 'complement', CONDITIONAL: 'conditional', CONFLICT: 'conflict' }
// Tag yang menandakan momen permainan; tag umum seperti aura atau speed tidak dihitung satu alur.
const MOMENT: Record<string, string> = {
  window: 'window', vault: 'vault', pallet: 'pallet', unspike: 'unspike', spike: 'spike', hook: 'hook', generator: 'generator',
  repair: 'repair', heal: 'heal', endgame: 'endgame', chase: 'chase', kick: 'kick', stun: 'stun', token: 'token', on_hit: 'kena hit',
}
const roles = (p: Perk) => [p.category, ...p.secondary]

function pair(a: Perk, b: Perk): Pick<Link, 'kind' | 'why'> {
  const moment = a.tags.find(t => MOMENT[t] && b.tags.includes(t))
  if (moment) return { kind: 'flow', why: `Keduanya bekerja di momen ${MOMENT[moment]}.` }
  if (a.category === b.category) return { kind: 'overlap', why: `Keduanya mengisi fungsi yang sama: ${label(a.category)}.` }
  return { kind: 'complement', why: `Mengisi fungsi berbeda: ${label(a.category)} dan ${label(b.category)}.` }
}

export function score(result: ReturnType<typeof analyze>, chosen: Perk[], gear?: Gear) {
  const links: Link[] = result.pairs.map(({ a, b, type, rule }) => {
    const kind = WRITTEN[type]
    return { a: a.name, b: b.name, written: !!kind, ...(kind ? { kind, why: rule!.explanation_indonesian } : pair(a, b)) }
  })
  if (gear) for (const p of chosen) {
    const known = gear.links.filter(l => l.perk === p.name)
    const hit = known.find(l => !l.good) ?? known[0]
    const same = gear.functions.find(f => roles(p).includes(f))
    links.push({ a: gear.name, b: p.name, written: !!hit,
      ...(hit ? { kind: hit.good ? 'synergy' as const : 'conflict' as const, why: hit.why }
        : same ? { kind: 'flow' as const, why: `Sama-sama memperkuat ${label(same)}.` }
        : { kind: 'complement' as const, why: `${gear.name} dan ${p.name} mengerjakan hal yang berbeda.` }) })
  }
  if (!links.length) return { links, total: undefined, coverage: 0, fit: 0, missing: [] as string[] }
  const covered = new Set([...chosen.flatMap(roles), ...(gear?.functions ?? [])].filter(r => result.core.includes(r)))
  const coverage = Math.round(covered.size / (result.core.length || 1) * 100)
  const fit = Math.round(links.reduce((s, l) => s + KIND[l.kind][1], 0) / links.length * 100)
  return { links, total: Math.round((coverage + fit) / 2), coverage, fit, missing: result.core.filter(r => !covered.has(r)) as string[] }
}

/** Dua penyumbang nilai untuk bar terpotong; masing-masing setengah dari total. */
export const scoreParts = ({ fit, coverage, total }: { fit: number; coverage: number; total?: number }) => {
  const first = total === undefined ? 0 : Math.round(fit / 2)
  return [
    { name: `Kecocokan ${total === undefined ? '' : fit}`.trim(), value: first, color: '#4fb3ec' },
    { name: `Cakupan fungsi ${total === undefined ? '' : coverage}`.trim(), value: total === undefined ? 0 : total - first, color: '#8b86f7' },
  ]
}

/** Satu kalimat kesimpulan: seberapa nyambung, lalu satu hal terpenting. */
export function summary({ total, links, missing }: { total?: number; links: Link[]; missing: string[] }) {
  if (total === undefined) return ''
  const head = total >= 60 ? 'Build ini kompak' : total >= 40 ? 'Build ini cukup nyambung' : 'Build ini kurang nyambung'
  const clash = links.find(l => l.kind === 'conflict')
  if (clash) return `${head}, tetapi ${clash.a} dan ${clash.b} saling bertabrakan.`
  if (missing.length) return `${head}, tetapi belum punya fungsi ${missing.slice(0, 2).map(label).join(' dan ')}.`
  return `${head} dan semua fungsi intinya terisi.`
}
