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
import { COLOR, ScoreCard, StatRow, scoreColor } from '../components/ScoreCard'
import { Art } from '../components/Art'
import { State, Title } from '../components/ui'

// Ranked maks 4 Survivor (4 pertama = tim inti), main biasa 5 (orang ke-5 penambah sinergi).
// Susunan yang disarankan adalah pilihan desain, belum diuji di game.
const DEFAULT = ['repair', 'repair', 'rescue', 'healer', 'scout']
const TARGET: Record<string, number> = { repair: 2, rescue: 1, healer: 1 }, BONUS = 10
const verdictOf = (n: number) => (n < 60 ? 'Kurang bersinergi' : n < 75 ? 'Cukup bersinergi' : 'Sangat bersinergi')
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
  const fifth = !ranked && team[4].perks.length > 0 && !team.slice(0, 4).some(m => m.perks.length && m.role.id === team[4].role.id)
  const average = core.length ? Math.min(100, Math.round(core.reduce((s, v) => s + v!, 0) / core.length) + (fifth ? BONUS : 0)) : 0
  // Potongan bar = sumbangan tiap pemain inti ke rata-rata, ditambah bonus pemain ke-5.
  const sum = core.reduce((s, v) => s + v!, 0)
  const base = average - (fifth ? BONUS : 0)
  const parts = team.slice(0, 4).map((m, i) => ({ name: `${i + 1}. ${m.role.name}`, color: PLAYER[i], value: sum ? (scores[i] ?? 0) / sum * base : 0 }))
  if (fifth) parts.push({ name: `5. ${team[4].role.name}`, color: PLAYER[4], value: BONUS })

  // Rekomendasi: susunan peran dulu, lalu pemain ke-5, lalu build terlemah.
  const count = (id: string) => team.slice(0, 4).filter(m => m.role.id === id).length
  const roleById = (id: string) => ROLES.find(r => r.id === id)!
  const spare = team.slice(0, 4).map((m, i) => ({ m, i })).reverse()
  const surplus = spare.filter(x => count(x.m.role.id) > (TARGET[x.m.role.id] ?? 0))
    // satu pemain per kelebihan, agar peran yang sudah pas tidak ikut diganti
    .filter((x, n, all) => all.slice(0, n).filter(y => y.m.role.id === x.m.role.id).length < count(x.m.role.id) - (TARGET[x.m.role.id] ?? 0))
  const lacking = Object.entries(TARGET).flatMap(([id, n]) => Array<string>(Math.max(0, n - count(id))).fill(id))
  const tips: { text: string; apply: () => void }[] = lacking.map((id, n) => {
    const { m, i } = surplus[n]
    return { text: `Ganti Pemain ${i + 1} (${m.role.name}) jadi ${roleById(id).name}.`, apply: () => save(team.map((x, j) => j === i ? make(roleById(id)) : x)) }
  })
  if (!ranked && !fifth) {
    const free = ['scout', 'runner', 'stealth'].find(id => !count(id))!
    tips.push({ text: `Pemain 5 jadikan ${roleById(free).name} supaya dapat +${BONUS}.`, apply: () => save(team.map((x, j) => j === 4 ? make(roleById(free)) : x)) })
  }
  const weak = core.length ? scores.slice(0, 4).indexOf(Math.min(...core as number[])) : -1
  if (!tips.length && weak >= 0 && scores[weak]! < 60) tips.push({
    text: `Build Pemain ${weak + 1} (${team[weak].role.name}) paling lemah: ${scores[weak]}. Cari yang lebih kuat.`,
    apply: () => {
      const best = Array.from({ length: 40 }, () => make(team[weak].role)).map(m => ({ m, v: score(analyze(m.perks, index), m.perks, m.gear).total ?? 0 })).sort((a, b) => b.v - a.v)[0]
      if (best.v > scores[weak]!) save(team.map((x, j) => j === weak ? best.m : x))
      else setMsg(`Belum ada build ${team[weak].role.name} yang lebih kuat.`)
    },
  })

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
      title={lacking.length ? 'Susunan belum pas' : 'Susunan pas'} parts={parts}
      action={<span className="shrink-0" style={{ color: scoreColor(average) }}>{verdictOf(average)}</span>} />}
    {!!filled.length && !!tips.length && <section className="mb-3 rounded-2xl border border-line bg-panel p-3" aria-label="Rekomendasi">
      <p className="text-sm font-semibold">Rekomendasi</p>
      <ul className="mt-2 space-y-2">{tips.map(t => <li key={t.text} className="flex items-center gap-2 rounded-xl bg-raised px-3 py-2 text-sm">
        <span className="min-w-0 flex-1">{t.text}</span><button className="btn !min-h-11 !px-3" onClick={t.apply}>Pakai</button></li>)}</ul>
    </section>}
    <p className="mb-3 text-xs text-neutral-400">Saran susunan: 2 Tukang repair, 1 Penyelamat, 1 Healer.</p>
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
