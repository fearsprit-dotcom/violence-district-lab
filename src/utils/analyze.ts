// Port dari scripts/engine_reference.py (fungsi analyze). Kesamaan hasil diuji di scripts/parity.
import type { Perk, Rule, RelType } from '../types'
export type Label = 'BERKONFLIK' | 'BELUM DIKETAHUI' | 'BERSYARAT' | 'SINERGI' | 'SALING MELENGKAPI' | 'NETRAL'
export interface Pair { a: Perk; b: Perk; type: RelType; rule?: Rule }
const SCORE: Record<RelType, number> = { SYNERGY: 2, COMPLEMENT: 1, CONDITIONAL: 0, UNKNOWN: 0, NEUTRAL: 0, CONFLICT: -2 }
const WINDED = ['Great Collapse', 'Break Free', 'Evasive Manoeuvre', 'Heads Up', 'Perfect Landing', 'Quick Recovery', 'Time To Grow Up', 'Last Stand']
const CORE = {
  Survivor: ['information', 'repair', 'healing', 'escape_speed', 'stealth'],
  Killer: ['information', 'generator_control', 'chase_speed', 'anti_heal', 'stealth'],
}
export const pairKey = (a: string, b: string) => [a, b].sort().join('|')
export const indexRules = (rules: Rule[]) => new Map(rules.map(r => [pairKey(r.perk_a_id, r.perk_b_id), r]))

export function analyze(perks: Perk[], rules: Map<string, Rule>) {
  const pairs: Pair[] = []
  for (let i = 0; i < perks.length; i++) for (let j = i + 1; j < perks.length; j++) {
    const rule = rules.get(pairKey(perks[i].id, perks[j].id))
    pairs.push({ a: perks[i], b: perks[j], type: rule?.relationship_type ?? 'NEUTRAL', rule })
  }
  const count = (t: RelType) => pairs.filter(p => p.type === t).length
  const label: Label = count('CONFLICT') ? 'BERKONFLIK' : count('UNKNOWN') ? 'BELUM DIKETAHUI' : count('CONDITIONAL') ? 'BERSYARAT'
    : count('SYNERGY') ? 'SINERGI' : count('COMPLEMENT') ? 'SALING MELENGKAPI' : 'NETRAL'
  const roles = [...new Set(perks.flatMap(p => [p.category, ...p.secondary]))].sort()
  const winded = perks.filter(p => WINDED.includes(p.name))
  const warnings = [
    ...(winded.length >= 2 ? [`${winded.length} perk berbagi Winded: ${winded.map(p => p.name).join(', ')}`] : []),
    ...perks.filter(p => p.evidence !== 'VERIFIED').map(p => `${p.name}: sumber bertentangan/ambigu (${p.note})`),
  ]
  const order = ['rendah', 'sedang', 'tinggi']
  const reliability = perks.map(p => p.reliability).sort((a, b) => order.indexOf(a) - order.indexOf(b))[0]
  const core = perks.length ? CORE[perks[0].side] : []
  return { pairs, label, count, score: pairs.reduce((s, p) => s + SCORE[p.type], 0), roles, core,
    weaknesses: core.filter(c => !roles.includes(c)), warnings, reliability }
}
