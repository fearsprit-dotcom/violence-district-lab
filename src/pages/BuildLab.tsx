import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Info, Search, Share2, Trash2, X } from 'lucide-react'
import type { Perk, Rule, Side } from '../types'
import { useData } from '../hooks/useData'
import { useBuild } from '../hooks/useBuild'
import { analyze, indexRules, pairKey } from '../utils/analyze'
import { label } from '../utils/ui'
import { share } from '../services/share'
import { PerkDetail } from '../components/PerkDetail'
import { Result } from '../components/Result'
import { Art } from '../components/Art'
import { Meter, Sheet, State, Title } from '../components/ui'

const VERDICT: Record<string, string> = {
  BERKONFLIK: 'Berkonflik', 'BELUM DIKETAHUI': 'Belum diketahui', BERSYARAT: 'Bersyarat',
  SINERGI: 'Sinergi', 'SALING MELENGKAPI': 'Saling melengkapi', NETRAL: 'Belum ada data',
}
const MARK = { bad: ['!', '#b3141c', 'konflik'], good: ['+', '#1f7a3a', 'cocok'], cond: ['?', '#a86a0c', 'bersyarat'] } as const

export function BuildLab() {
  const perks = useData<Perk[]>('perks'), rules = useData<Rule[]>('rules')
  const { slots, chosen, set, clear, query } = useBuild(perks.data)
  const [active, setActive] = useState(0), [picked, setPicked] = useState<Side>('Survivor')
  const [onlyGood, setOnlyGood] = useState(false), [q, setQ] = useState('')
  const [info, setInfo] = useState<Perk>(), [why, setWhy] = useState(false), [msg, setMsg] = useState('')
  const index = useMemo(() => indexRules(rules.data ?? []), [rules.data])
  if (!perks.data || !rules.data) return <State error={perks.error ?? rules.error} />

  const side = chosen[0]?.side ?? picked
  const result = analyze(chosen, index)
  // Hubungan sebuah perk dengan perk yang sudah dipilih, hanya dari data aturan.
  const mark = (p: Perk): keyof typeof MARK | undefined => {
    const types = chosen.filter(c => c.id !== p.id).map(c => index.get(pairKey(c.id, p.id))?.relationship_type)
    if (types.includes('CONFLICT')) return 'bad'
    if (types.includes('SYNERGY') || types.includes('COMPLEMENT')) return 'good'
    if (types.includes('CONDITIONAL')) return 'cond'
  }
  const needle = q.trim().toLowerCase()
  const pool = perks.data.filter(p => p.side === side && (!onlyGood || mark(p) === 'good') &&
    (!needle || `${p.name} ${p.description} ${label(p.category)}`.toLowerCase().includes(needle)))
  const groups = [...new Set(pool.map(p => p.category))].sort((a, b) => label(a).localeCompare(label(b)))

  // Ketuk sekali: masuk ke slot aktif, lalu pindah ke slot kosong berikutnya.
  const pick = (p: Perk) => {
    const at = slots.findIndex(s => s?.id === p.id)
    if (at >= 0) { set(at, null); setActive(at); return }
    set(active, p)
    const next = [1, 2].map(d => (active + d) % 3).find(i => !slots[i])
    if (next !== undefined) setActive(next)
  }
  const changeSide = (s: Side) => { if (s === side) return; clear(); setPicked(s); setActive(0); setOnlyGood(false) }

  return (<>
    <Title sub="Ketuk perk untuk mengisi slot. Ketuk lagi untuk melepas.">Build Lab</Title>

    <div className="builder win">
      <div className="grid grid-cols-3 gap-2">
        {slots.map((p, i) => (
          <div key={i} className={`slot ${i === active ? 'slot-on' : ''}`}>
            <button className="flex min-h-24 w-full cursor-pointer flex-col items-center justify-center gap-1 p-1"
              aria-pressed={i === active} aria-label={p ? `Slot ${i + 1}: ${p.name}` : `Slot ${i + 1} kosong`} onClick={() => setActive(i)}>
              {p ? <><Art image={p.image} category={p.category} size={52} red={p.side === 'Survivor'} />
                <span className="line-clamp-2 text-[10px] font-bold leading-tight sm:text-xs">{p.name}</span></>
                : <span className="font-display text-2xl text-neutral-500">{i + 1}</span>}
            </button>
            {p && <>
              <button className="slot-act left-0" aria-label={`Detail ${p.name}`} onClick={() => setInfo(p)}><Info size={14} /></button>
              <button className="slot-act right-0" aria-label={`Lepas ${p.name}`} onClick={() => { set(i, null); setActive(i) }}><X size={14} /></button>
            </>}
          </div>
        ))}
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
        <Meter name="Sinergi" value={result.count('SYNERGY') + result.count('COMPLEMENT')} max={3} />
        <Meter name="Konflik" value={result.count('CONFLICT')} max={3} />
        <Meter name="Bersyarat" value={result.count('CONDITIONAL')} max={3} />
        <Meter name="Fungsi inti" value={result.core.length - result.weaknesses.length} max={result.core.length || 5} />
      </div>

      <div className="mt-2 flex items-center gap-2">
        <button className="btn btn-red min-w-0 flex-1 !px-2 text-sm" disabled={chosen.length < 2} onClick={() => setWhy(true)}>
          {chosen.length < 2 ? 'Pilih minimal 2 perk' : `${VERDICT[result.label]} · lihat alasan`}
        </button>
        <button className="btn !px-3" aria-label="Bagikan build" disabled={!chosen.length} onClick={async () => setMsg(await share())}><Share2 size={18} /></button>
        <button className="btn !px-3" aria-label="Kosongkan semua" disabled={!chosen.length} onClick={() => { clear(); setActive(0); setOnlyGood(false) }}><Trash2 size={18} /></button>
      </div>
      {msg && <p className="mt-1 text-xs" role="status">{msg}</p>}
    </div>

    <div className="mt-3 flex flex-wrap gap-2">
      {(['Survivor', 'Killer'] as const).map(s => <button key={s} className={`btn text-sm ${s === side ? 'btn-red' : ''}`} aria-pressed={s === side} onClick={() => changeSide(s)}>{s}</button>)}
      <button className={`btn ml-auto text-sm ${onlyGood ? 'btn-red' : ''}`} aria-pressed={onlyGood} disabled={!chosen.length && !onlyGood} onClick={() => setOnlyGood(!onlyGood)}>Hanya yang cocok</button>
    </div>
    <label className="relative mt-2 block"><Search className="absolute left-3 top-3.5 text-neutral-400" size={20} aria-hidden />
      <input className="field w-full !pl-10" type="search" enterKeyHint="search" placeholder="Cari perk atau efek…" aria-label="Cari perk" value={q} onChange={e => setQ(e.target.value)} /></label>

    {!pool.length && <p className="mt-3 rounded-xl border-[3px] border-neutral-600 p-4">Tidak ada perk yang sesuai.</p>}
    {groups.map(c => (
      <section key={c} className="mt-3">
        <h2 className="mb-1 font-hand text-lg uppercase tracking-wide">{label(c)}</h2>
        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-5 md:grid-cols-7 xl:grid-cols-10">
          {pool.filter(p => p.category === c).map(p => {
            const on = chosen.some(x => x.id === p.id), m = on ? undefined : mark(p)
            return (
              <button key={p.id} className={`tile ${on ? 'tile-on' : ''}`} aria-pressed={on} aria-label={m ? `${p.name}, ${MARK[m][2]}` : p.name} onClick={() => pick(p)}>
                <Art image={p.image} category={p.category} size={52} red={p.side === 'Survivor'} />
                <span className="line-clamp-2 break-words text-[10px] font-bold leading-tight sm:text-xs">{p.name}</span>
                {m && <span className="tile-mark" style={{ background: MARK[m][1] }} aria-hidden>{MARK[m][0]}</span>}
              </button>
            )
          })}
        </div>
      </section>
    ))}

    {why && chosen.length >= 2 && <Sheet title="Alasan penilaian" onClose={() => setWhy(false)}>
      <Result result={result} />
      <Link className="btn btn-red mt-3 w-full" to={`/check?${query}`}>Build Check lengkap</Link>
    </Sheet>}
    {info && <PerkDetail perk={info} onClose={() => setInfo(undefined)} />}
  </>)
}
