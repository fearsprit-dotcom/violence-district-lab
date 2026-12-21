import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Dices, Link2 } from 'lucide-react'
import type { Item, Perk, Rule } from '../types'
import { useData } from '../hooks/useData'
import { analyze, indexRules } from '../utils/analyze'
import { items } from '../utils/gear'
import { score } from '../utils/score'
import { ROLES, roleBuild } from '../utils/roles'
import { share } from '../services/share'
import { COLOR, ScoreCard, StatRow } from '../components/ScoreCard'
import { Art } from '../components/Art'
import { State, Title } from '../components/ui'

// Ranked maks 4 Survivor (4 peran pertama = tim inti), main biasa 5 (orang ke-5 penambah sinergi).
const DEFAULT = ['repair', 'rescue', 'healer', 'scout', 'runner']
const CORE = DEFAULT.slice(0, 4), BONUS = 10
const PLAYER = [COLOR.yellow, COLOR.blue, COLOR.purple, COLOR.green, COLOR.red]

export function Team() {
  const perks = useData<Perk[]>('perks'), rules = useData<Rule[]>('rules'), mech = useData<{ items: Item[] }>('mechanics')
  const [params, setParams] = useSearchParams(), [msg, setMsg] = useState('')
  const index = useMemo(() => indexRules(rules.data ?? []), [rules.data])
  if (!perks.data || !rules.data || !mech.data) return <State error={perks.error ?? rules.error ?? mech.error} />

  const gears = items(mech.data.items)
  // ?t=peran.perk.perk.perk.item~... agar susunan tim bisa dibagikan.
  const saved = (params.get('t') ?? '').split('~').map(x => x.split('.'))
  const ranked = params.get('m') === '4'
  const all = DEFAULT.map((d, i) => {
    const [r, a, b, c, g] = saved[i] ?? []
    const role = ROLES.find(x => x.id === r) ?? ROLES.find(x => x.id === d)!
    const list = [a, b, c].map(id => perks.data!.find(p => p.id === id && p.side === 'Survivor')).filter(p => !!p)
    return { role, perks: list, gear: gears.find(x => x.id === g) }
  })
  const size = ranked ? 4 : 5, team = all.slice(0, size)
  const encode = (t: typeof all) => t.map(m => [m.role.id, ...[0, 1, 2].map(i => m.perks[i]?.id ?? ''), m.gear?.id ?? ''].join('.')).join('~')
  const write = (t: typeof all, four = ranked) => { setMsg(''); setParams({ t: encode(t), ...(four && { m: '4' }) }, { replace: true }) }
  const save = (t: typeof team) => write([...t, ...all.slice(size)])
  const make = (role: (typeof ROLES)[number]) => {
    const b = roleBuild(role, perks.data!, index)
    return { role, perks: b.perks, gear: gears.find(g => g.id === b.gear) }
  }
  const scores = team.map(m => (m.perks.length ? score(analyze(m.perks, index), m.perks, m.gear).total : undefined))
  const filled = scores.filter(v => v !== undefined)
  // Nilai tim = rata-rata 4 pemain inti, ditambah bonus jika pemain ke-5 membawa peran baru.
  const core = scores.slice(0, 4).filter(v => v !== undefined)
  const covered = new Set(team.filter(m => m.perks.length).map(m => m.role.id))
  const fifth = !ranked && team[4].perks.length > 0 && !team.slice(0, 4).some(m => m.perks.length && m.role.id === team[4].role.id)
  const average = core.length ? Math.min(100, Math.round(core.reduce((s, v) => s + v!, 0) / core.length) + (fifth ? BONUS : 0)) : 0
  const missing = ROLES.filter(r => CORE.includes(r.id) && !covered.has(r.id))
  // Potongan bar = sumbangan tiap pemain inti ke rata-rata, ditambah bonus pemain ke-5.
  const sum = core.reduce((s, v) => s + v!, 0)
  const base = average - (fifth ? BONUS : 0)
  const parts = team.slice(0, 4).map((m, i) => ({ name: m.role.name, color: PLAYER[i], value: sum ? (scores[i] ?? 0) / sum * base : 0 }))
  if (fifth) parts.push({ name: `${team[4].role.name} (ke-5)`, color: PLAYER[4], value: BONUS })

  return (<>
    <Title sub="Tiap orang punya peran sendiri. Pilih peran, build-nya langsung dibuat.">Racik tim</Title>
    <div className="mb-3 inline-flex rounded-full border border-line bg-panel p-1" role="group" aria-label="Mode main">
      {([['Ranked · 4', true], ['Biasa · 5', false]] as const).map(([name, four]) => <button key={name} aria-pressed={four === ranked} onClick={() => write(all, four)}
        className={`min-h-10 cursor-pointer rounded-full px-4 text-sm font-semibold ${four === ranked ? 'bg-accent text-white' : 'text-neutral-300'}`}>{name}</button>)}
    </div>
    <div className="mb-3 flex flex-wrap gap-2">
      <button className="btn btn-red" onClick={() => save(team.map(m => make(m.role)))}><Dices size={18} aria-hidden />Buat build {size} orang</button>
      <button className="btn" disabled={!filled.length} onClick={async () => setMsg(await share())}><Link2 size={18} aria-hidden />Bagikan tim</button>
    </div>
    <p className="mb-2 text-sm empty:hidden" role="status">{msg}</p>
    {!!filled.length && <ScoreCard className="mb-3" label="Sinergi tim" total={average} delta={fifth ? BONUS : 0} deltaNote="pemain ke-5"
      title={missing.length ? `Tim inti belum lengkap: ${missing.map(r => r.name).join(', ')}` : 'Tim inti lengkap'} parts={parts} />}
    <ol className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
      {team.map((m, i) => (
        <li key={i} className="rounded-2xl border border-line bg-panel p-3">
          <label className="block text-xs text-neutral-400">Pemain {i + 1}{i === 4 ? ' · penambah sinergi' : ''}
            <select className="field mt-1 w-full" value={m.role.id} onChange={e => save(team.map((x, j) => j === i ? make(ROLES.find(r => r.id === e.target.value)!) : x))}>
              {ROLES.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select></label>
          <p className="mt-1 text-sm text-neutral-300">{m.role.task}</p>
          {m.perks.length ? <div className="mt-2 grid grid-cols-4 gap-1 text-center">
            {[m.gear && { key: m.gear.id, name: m.gear.name, image: m.gear.image, red: false }, ...m.perks.map(p => ({ key: p.id, name: p.name, image: p.image, red: true }))]
              .map(x => x && <div key={x.key} className="min-w-0"><div className="flex justify-center"><Art image={x.image} category="endgame" size={48} red={x.red} /></div>
                <span className="line-clamp-2 break-words text-[11px] font-semibold leading-tight">{x.name}</span></div>)}
          </div> : null}
          {scores[i] !== undefined && <div className="mt-2"><StatRow value={scores[i]} name="Sinergi build" tone={scores[i]! >= 50 ? 'good' : 'bad'} /></div>}
          <div className="mt-2 flex gap-2">
            <button className="btn min-w-0 flex-1" onClick={() => save(team.map((x, j) => j === i ? make(m.role) : x))}><Dices size={18} aria-hidden />{m.perks.length ? 'Acak lagi' : 'Buat build'}</button>
            {!!m.perks.length && <Link className="btn" to={`/?p=${m.perks.map(p => p.id).join(',')}&g=${m.gear?.id ?? ''}`}>Detail</Link>}
          </div>
        </li>
      ))}
    </ol>
  </>)
}
