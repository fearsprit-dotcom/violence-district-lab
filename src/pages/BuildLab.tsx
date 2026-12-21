import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Dices, ImageDown, Info, Link2, Search, Trash2, X } from 'lucide-react'
import type { Interaction, Item, Killer, Perk, Rule, Side, Sources } from '../types'
import { gearName, items, killers, type Gear } from '../utils/gear'
import { useData } from '../hooks/useData'
import { useBuild } from '../hooks/useBuild'
import { analyze, indexRules, pairKey } from '../utils/analyze'
import { fill } from '../utils/suggest'
import { score, scoreParts } from '../utils/score'
import { ROLES, roleBuild, roleOf } from '../utils/roles'
import { Score } from '../components/Score'
import { label } from '../utils/ui'
import { share } from '../services/share'
import { shareCard } from '../services/card'
import { PerkDetail } from '../components/PerkDetail'
import { Art } from '../components/Art'
import { Radar } from '../components/Radar'
import { ScoreCard } from '../components/ScoreCard'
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
  const grid = useRef<HTMLDivElement>(null)
  const index = useMemo(() => indexRules(rules.data ?? []), [rules.data])
  // [nilai sebelumnya, nilai sekarang] untuk lencana naik/turun.
  const [history, setHistory] = useState<(number | undefined)[]>([])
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
  if (history[1] !== rating.total) setHistory([history[1], rating.total])
  const delta = history[0] !== undefined && rating.total !== undefined ? rating.total - history[0] : 0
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
    
  // Rekomendasi: perkiraan nilai jika perk itu ditambahkan. Jika slot penuh, yang dihitung adalah pengganti slot 3.
  const base = chosen.length === 3 ? chosen.slice(0, 2) : chosen
  const forecast = new Map(some ? pool.map(p => {
    if (chosen.some(c => c.id === p.id)) return [p.id, 0]
    const next = [...base, p]
    const clash = base.some(c => index.get(pairKey(c.id, p.id))?.relationship_type === 'CONFLICT') || linksOf(p).some(l => !l.good)
    return [p.id, (score(analyze(next, index), next, gear).total ?? 0) - (clash ? 100 : 0)]
  }) : [])
  // Urutan: yang sudah dipilih, lalu nilai perkiraan tertinggi, lalu nama.
  const place = (p: Perk) => { const i = slots.findIndex(s => s?.id === p.id); return i < 0 ? 3 : i }
  pool.sort((a, b) => place(a) - place(b) || (forecast.get(b.id) ?? 0) - (forecast.get(a.id) ?? 0) || a.name.localeCompare(b.name))
  const top = new Set(some ? pool.filter(p => place(p) === 3 && (forecast.get(p.id) ?? 0) > 0).slice(0, 3).map(p => p.id) : [])
  const presets = (sources.data?.builds ?? []).map(b => ({ name: b.name, list: b.perks.map(n => all.find(p => p.name === n)) }))
    .filter(b => b.list.every(Boolean)) as { name: string; list: Perk[] }[]

  // Ketuk sekali: masuk ke slot kosong pertama. Jika penuh, ganti slot terakhir.
  const pick = (p: Perk) => {
    setMsg('')
    // Bawa daftar kembali ke atas supaya rekomendasi baru langsung terlihat.
    if ((grid.current?.getBoundingClientRect().top ?? 0) < 0) grid.current!.scrollIntoView({ behavior: 'smooth' })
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

  const radar = <><Radar perks={chosen} side={side} extra={gear?.functions} />
    <p className="-mt-1 mb-2 text-center text-xs text-neutral-400">Tiap lingkar = 1 sumber (perk atau {gearName(side).toLowerCase()}) pada fungsi itu.</p></>
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-6">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div><h1 className="font-display text-[1.75rem] leading-none text-white sm:text-4xl">Racik build</h1>
            <p className="mt-1 text-xs text-neutral-400">Perk Violence District · Roblox</p></div>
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

        {!!top.size && <p className="mt-2 text-xs text-neutral-400">★ = disarankan. Urutan menyesuaikan pilihanmu.</p>}
        {!pool.length && <p className="mt-4 rounded-xl border border-line p-4">Tidak ada perk yang sesuai. Hapus kata pencarian atau pilih “Semua”.</p>}
        <div ref={grid} className="mt-2 grid scroll-mt-16 grid-cols-4 gap-1 sm:grid-cols-[repeat(auto-fill,minmax(6rem,1fr))]">
          {pool.map(p => {
            const slot = slots.findIndex(x => x?.id === p.id), on = slot >= 0, m = on ? undefined : mark(p), star = top.has(p.id)
            return (
              <button key={p.id} className={`tile ${on ? 'tile-on' : ''} ${m === 'bad' ? 'tile-dim' : ''}`} aria-pressed={on} aria-label={[p.name, star && 'disarankan', m && MARK[m][2]].filter(Boolean).join(', ')} onClick={() => pick(p)}>
                <Art image={p.image} category={p.category} size={56} red={p.side === 'Survivor'} />
                <span className="line-clamp-2 break-words text-[11px] font-semibold leading-tight">{p.name}</span>
                {on && <span className="tile-mark bg-accent" aria-hidden>{slot + 1}</span>}
                {star ? <span className="tile-mark bg-[#ffd23d] !text-black" aria-hidden>★</span>
                  : m && <span className="tile-mark" style={{ background: MARK[m][1] }} aria-hidden>{MARK[m][0]}</span>}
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

        {some && <button className="mt-2 block w-full cursor-pointer text-left lg:mt-3" onClick={() => setWhy(true)} aria-label={`${verdict || 'Belum ada nilai'}. Lihat alasan`}>
          <ScoreCard compact label="Sinergi build" total={rating.total} parts={scoreParts(rating)} delta={delta} deltaNote="dari sebelumnya"
            title={rating.total === undefined ? 'Pilih 1 perk lagi' : `Sinergi${side === 'Survivor' && roleOf(chosen) ? ` · ${roleOf(chosen)!.name}` : ''}`}
            action={<span className="shrink-0 text-xs font-normal underline underline-offset-4">Lihat alasan</span>} />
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
        <Score data={rating} />
        {radar}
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
