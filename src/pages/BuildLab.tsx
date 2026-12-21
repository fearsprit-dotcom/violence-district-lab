import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Dices, ImageDown, Info, Link2, Search, Trash2, X } from 'lucide-react'
import type { Interaction, Item, Killer, Perk, Rule, Side, Sources } from '../types'
import { gearName, items, killers, type Gear } from '../utils/gear'
import { useData } from '../hooks/useData'
import { useBuild } from '../hooks/useBuild'
import { analyze, indexRules, pairKey } from '../utils/analyze'
import { fill } from '../utils/suggest'
import { score } from '../utils/score'
import { ROLES, roleBuild, roleOf } from '../utils/roles'
import { Score } from '../components/Score'
import { label } from '../utils/ui'
import { share } from '../services/share'
import { shareCard } from '../services/card'
import { PerkDetail } from '../components/PerkDetail'
import { Art } from '../components/Art'
import { Radar, Stats } from '../components/Radar'
import { Sheet, State } from '../components/ui'

const MARK = { bad: ['!', '#b3141c', 'konflik'], good: ['+', '#1f7a3a', 'cocok'], cond: ['?', '#8a570a', 'bersyarat'] } as const

export function BuildLab() {
  const perks = useData<Perk[]>('perks'), rules = useData<Rule[]>('rules'), sources = useData<Sources>('sources')
  const mech = useData<{ items: Item[] }>('mechanics'), kill = useData<{ killers: Killer[]; interactions: Interaction[] }>('killers')
  const { slots, chosen, gear: gearId, set, setAll, setGear, clear, query } = useBuild(perks.data)
  const [picking, setPicking] = useState(false)
  const [picked, setPicked] = useState<Side>('Survivor')
  const [filter, setFilter] = useState('all'), [q, setQ] = useState('')
  const [info, setInfo] = useState<Perk>(), [why, setWhy] = useState(false), [msg, setMsg] = useState('')
  const index = useMemo(() => indexRules(rules.data ?? []), [rules.data])
  if (!perks.data || !rules.data || !mech.data || !kill.data) return <State error={perks.error ?? rules.error ?? mech.error ?? kill.error} />

  const side = chosen[0]?.side ?? picked
  const all = perks.data.filter(p => p.side === side)
  const result = analyze(chosen, index)
  const gears: Gear[] = side === 'Survivor' ? items(mech.data.items) : killers(kill.data.killers, kill.data.interactions, new Map(perks.data.map(p => [p.id, p.name])))
  const gear = gears.find(g => g.id === gearId)
  const linksOf = (p: Perk) => gear?.links.filter(l => l.perk === p.name) ?? []
  const gearLinks = chosen.flatMap(linksOf)
  const gearBad = gearLinks.filter(l => !l.good).length, gearGood = gearLinks.length - gearBad
  const rating = score(result, chosen, gear)
  const verdict = rating.total === undefined ? '' : `Nilai ${rating.total}/100`
  const full = chosen.length === 3 && !!gear
  // Hubungan sebuah perk dengan perk yang sudah dipilih, hanya dari data aturan.
  const mark = (p: Perk): keyof typeof MARK | undefined => {
    const types = chosen.filter(c => c.id !== p.id).map(c => index.get(pairKey(c.id, p.id))?.relationship_type)
    if (types.includes('CONFLICT') || linksOf(p).some(l => !l.good)) return 'bad'
    if (types.includes('SYNERGY') || types.includes('COMPLEMENT') || linksOf(p).length) return 'good'
    if (types.includes('CONDITIONAL')) return 'cond'
  }
  const some = chosen.length > 0 || !!gear
  const active = some ? filter : filter === 'good' ? 'all' : filter
  const categories = [...new Set(all.map(p => p.category))].sort((a, b) => label(a).localeCompare(label(b)))
  const needle = q.trim().toLowerCase()
  const pool = all.filter(p => (active === 'all' || (active === 'good' ? mark(p) === 'good' : p.category === active)) &&
    (!needle || `${p.name} ${p.description} ${label(p.category)}`.toLowerCase().includes(needle)))
    .sort((a, b) => a.name.localeCompare(b.name)) // urutan tetap, agar kartu tidak berpindah saat diketuk
  const presets = (sources.data?.builds ?? []).map(b => ({ name: b.name, list: b.perks.map(n => all.find(p => p.name === n)) }))
    .filter(b => b.list.every(Boolean)) as { name: string; list: Perk[] }[]

  // Ketuk sekali: masuk ke slot kosong pertama. Jika penuh, ganti slot terakhir.
  const pick = (p: Perk) => {
    setMsg('')
    const at = slots.findIndex(s => s?.id === p.id)
    if (at >= 0) return set(at, null)
    const free = slots.findIndex(s => !s)
    set(free >= 0 ? free : 2, p)
  }
  const roll = () => {
    setMsg('')
    const g = full || !gear ? gears[Math.floor(Math.random() * gears.length)] : gear
    const usable = all.filter(p => !g.links.some(l => !l.good && l.perk === p.name))
    setAll(fill(full ? [] : chosen, usable, index), g.id)
  }
  const changeSide = (s: Side) => { if (s === side) return; clear(); setPicked(s); setFilter('all'); setMsg('') }
  const next = slots.findIndex(s => !s)

  const stats = <Stats items={[
    ['Cocok', result.count('SYNERGY') + result.count('COMPLEMENT') + gearGood, 3 + (gear ? 3 : 0), '#3fbf6a'],
    ['Konflik', result.count('CONFLICT') + gearBad, 3 + (gear ? 3 : 0), '#ff5a63'],
    ['Bersyarat', result.count('CONDITIONAL'), 3, '#ffc53d'],
    ['Fungsi inti', result.core.length - result.weaknesses.length, result.core.length || 5, '#8ab4ff'],
  ]} />

  const radar = <><Radar perks={chosen} side={side} extra={gear?.functions} />
    <p className="-mt-1 mb-2 text-center text-xs text-neutral-400">Tiap lingkar = 1 sumber (perk atau {gearName(side).toLowerCase()}) pada fungsi itu.</p></>
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-6">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="font-display text-[1.75rem] leading-none text-white sm:text-4xl">Racik build</h1>
          <div className="flex rounded-full border border-line bg-panel p-1" role="group" aria-label="Pihak">
            {(['Survivor', 'Killer'] as const).map(s => <button key={s} aria-pressed={s === side} onClick={() => changeSide(s)}
              className={`min-h-10 cursor-pointer rounded-full px-4 text-sm font-semibold ${s === side ? 'bg-accent text-white' : 'text-neutral-300'}`}>{s}</button>)}
          </div>
        </div>

        {!some && !!presets.length && <div className="rail mt-3" aria-label="Contoh build dari wiki">
          {presets.map(b => <button key={b.name} className="btn !h-auto shrink-0 !flex-col !items-start !gap-1 py-2 text-left" onClick={() => setAll(b.list)}>
            <span className="flex gap-1">{b.list.map(p => <Art key={p.id} image={p.image} category={p.category} size={32} red={p.side === 'Survivor'} />)}</span>
            <span className="text-xs">{b.name.replace(/^(Survivor|Killer):\s*/, '')} · contoh wiki</span>
          </button>)}
        </div>}

        {side === 'Survivor' && <div className="rail mt-3" role="group" aria-label="Buat build sesuai peran">
          <span className="shrink-0 self-center text-sm text-neutral-400">Aku mau jadi</span>
          {ROLES.map(r => <button key={r.id} className={`chip ${roleOf(chosen) === r ? 'chip-on' : ''}`} aria-pressed={roleOf(chosen) === r}
            onClick={() => { const b = roleBuild(r, perks.data!, index); setMsg(''); setAll(b.perks, b.gear) }}>{r.name}</button>)}
        </div>}
        <label className="relative mt-3 block"><Search className="absolute left-3 top-3 text-neutral-400" size={20} aria-hidden />
          <input className="field w-full !pl-10" type="search" enterKeyHint="search" placeholder="Cari nama atau efek perk" aria-label="Cari perk" value={q} onChange={e => setQ(e.target.value)} /></label>
        <div className="rail mt-2">
          {[['all', 'Semua'], ...(some ? [['good', 'Cocok']] : []), ...categories.map(c => [c, label(c)])].map(([id, name]) =>
            <button key={id} className={`chip ${active === id ? 'chip-on' : ''}`} aria-pressed={active === id} onClick={() => setFilter(id)}>{name}</button>)}
        </div>

        {!pool.length && <p className="mt-4 rounded-xl border border-line p-4">Tidak ada perk yang sesuai. Hapus kata pencarian atau pilih “Semua”.</p>}
        <div className="mt-2 grid grid-cols-4 gap-1 sm:grid-cols-[repeat(auto-fill,minmax(6rem,1fr))]">
          {pool.map(p => {
            const slot = slots.findIndex(x => x?.id === p.id), on = slot >= 0, m = on ? undefined : mark(p)
            return (
              <button key={p.id} className={`tile ${on ? 'tile-on' : ''} ${m === 'bad' ? 'tile-dim' : ''}`} aria-pressed={on} aria-label={m ? `${p.name}, ${MARK[m][2]}` : p.name} onClick={() => pick(p)}>
                <Art image={p.image} category={p.category} size={56} red={p.side === 'Survivor'} />
                <span className="line-clamp-2 break-words text-[11px] font-semibold leading-tight">{p.name}</span>
                {on && <span className="tile-mark bg-accent" aria-hidden>{slot + 1}</span>}
                {m && <span className="tile-mark" style={{ background: MARK[m][1] }} aria-hidden>{MARK[m][0]}</span>}
              </button>
            )
          })}
        </div>
      </div>

      <aside className="tray lg:flex lg:flex-col" aria-label="Build kamu">
        <button className={`slot mb-2 flex min-h-12 w-full cursor-pointer items-center gap-2 px-2 !text-left ${gear ? 'slot-full' : ''}`} onClick={() => setPicking(true)}>
          {gear && <Art image={gear.image} category="endgame" size={36} />}
          <span className="min-w-0 flex-1"><span className="block text-[11px] text-neutral-400">{gearName(side)}</span><b className="block truncate text-sm">{gear?.name ?? `Pilih ${gearName(side).toLowerCase()}`}</b></span>
          <span className="text-xs underline underline-offset-4">{gear ? 'Ganti' : 'Pilih'}</span>
        </button>
        <div className="grid grid-cols-3 gap-2">
          {slots.map((p, i) => (
            <div key={i} className={`slot ${p ? 'slot-full' : i === next ? 'slot-on' : ''}`}>
              {p ? <>
                <button className="flex h-[4.25rem] w-full cursor-pointer flex-col items-center justify-center gap-0.5 px-1 lg:h-28" aria-label={`Lepas ${p.name}`} onClick={() => set(i, null)}>
                  <Art image={p.image} category={p.category} size={40} red={p.side === 'Survivor'} />
                  <span className="line-clamp-1 break-all text-[11px] font-semibold lg:line-clamp-2">{p.name}</span>
                </button>
                <button className="slot-act -left-1" aria-label={`Detail ${p.name}`} onClick={() => setInfo(p)}><Info size={14} /></button>
                <span className="slot-act pointer-events-none -right-1" aria-hidden><X size={14} /></span>
              </> : <div className="flex h-[4.25rem] items-center justify-center text-xs text-neutral-400 lg:h-28">Perk {i + 1}</div>}
            </div>
          ))}
        </div>

        {some && <button className="mt-2 block w-full cursor-pointer text-left text-sm lg:mt-3" onClick={() => setWhy(true)} aria-label={`${verdict || 'Belum ada nilai'}. Lihat alasan`}>
          <span className="flex items-baseline justify-between gap-2"><b className="text-accent-soft">{verdict || 'Pilih 1 perk lagi'}{side === 'Survivor' && roleOf(chosen) ? ` · ${roleOf(chosen)!.name}` : ''}</b><span className="text-xs underline underline-offset-4">Lihat alasan</span></span>
          <span className="mt-1 block h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={rating.total ?? 0}>
            <span className="block h-full rounded-full bg-accent" style={{ width: `${rating.total === undefined ? 0 : Math.max(4, rating.total)}%` }} /></span>
          <span className="mt-1 flex justify-between text-[11px] text-neutral-400"><span>Kurang bersinergi</span><span>Sangat bersinergi</span></span>
        </button>}

        <div className="mt-2 flex gap-2">
          <button className="btn btn-red min-w-0 flex-1 !px-2" onClick={roll}><Dices size={18} aria-hidden />{full ? 'Acak lagi' : some ? 'Lengkapi' : 'Acak build'}</button>
          <button className="btn !px-3" aria-label="Bagikan sebagai gambar" disabled={!chosen.length} onClick={async () => setMsg(await shareCard(chosen, verdict, gear?.name))}><ImageDown size={18} /></button>
          <button className="btn !px-3" aria-label="Bagikan link" disabled={!chosen.length} onClick={async () => setMsg(await share())}><Link2 size={18} /></button>
          <button className="btn !px-3" aria-label="Kosongkan semua" disabled={!some} onClick={() => { clear(); setMsg('') }}><Trash2 size={18} /></button>
        </div>
        <p className="mt-1 text-xs empty:hidden" role="status">{msg}</p>
      </aside>

      {why && some && <Sheet title="Nilai & alasan" onClose={() => setWhy(false)}>
        {stats}
        {radar}
        <Score data={rating} />
        {chosen.length >= 2 && <Link className="btn btn-red mt-1 w-full" to={`/check?${query}`}>Build Check lengkap</Link>}
      </Sheet>}
      {picking && <Sheet title={`Pilih ${gearName(side).toLowerCase()}`} onClose={() => setPicking(false)}>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {gears.map(g => <button key={g.id} className={`tile ${g.id === gear?.id ? 'tile-on' : ''}`} aria-pressed={g.id === gear?.id} onClick={() => { setMsg(''); setGear(g.id === gear?.id ? '' : g.id); setPicking(false) }}>
            <Art image={g.image} category="endgame" size={64} />
            <span className="text-xs font-semibold leading-tight">{g.name}</span>
          </button>)}
        </div>
      </Sheet>}
      {info && <PerkDetail perk={info} onClose={() => setInfo(undefined)} />}
    </div>
  )
}
