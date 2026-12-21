import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import type { Perk, Side } from '../types'
import { label } from '../utils/ui'
import { Sheet } from './ui'
import { PerkCard } from './PerkCard'

/** Katalog dengan pencarian dan filter; dipakai halaman Perk dan pemilih di Build Lab. */
export function PerkCatalog({ perks, onPick, fixedSide }: { perks: Perk[]; onPick: (p: Perk) => void; fixedSide?: Side }) {
  const [q, setQ] = useState(''), [side, setSide] = useState(''), [cat, setCat] = useState(''), [open, setOpen] = useState(false)
  const pool = fixedSide ? perks.filter(p => p.side === fixedSide) : perks
  const cats = useMemo(() => [...new Set(pool.map(p => p.category))].sort((a, b) => label(a).localeCompare(label(b))), [pool])
  const needle = q.trim().toLowerCase()
  const found = pool.filter(p => (!side || p.side === side) && (!cat || p.category === cat) &&
    (!needle || `${p.name} ${p.description} ${p.tags.join(' ')}`.toLowerCase().includes(needle)))
  const filters = (
    <div className="flex flex-col gap-3 lg:flex-row">
      {!fixedSide && <label className="field-l">Sisi<select className="field" value={side} onChange={e => setSide(e.target.value)}>
        <option value="">Semua</option><option>Survivor</option><option>Killer</option></select></label>}
      <label className="field-l">Kategori<select className="field" value={cat} onChange={e => setCat(e.target.value)}>
        <option value="">Semua</option>{cats.map(c => <option key={c} value={c}>{label(c)}</option>)}</select></label>
    </div>
  )
  return (
    <div>
      <div className="flex gap-2">
        <label className="relative min-w-0 flex-1"><Search className="absolute left-3 top-3.5 text-ink" size={20} aria-hidden />
          <input className="field w-full !pl-10" type="search" enterKeyHint="search" placeholder="Cari perk atau efek…" aria-label="Cari perk" value={q} onChange={e => setQ(e.target.value)} /></label>
        <button className="btn lg:hidden" onClick={() => setOpen(true)}><SlidersHorizontal size={18} />Filter{(side || cat) && ' •'}</button>
        <div className="hidden lg:block">{filters}</div>
      </div>
      <p className="my-2 text-sm opacity-80">{found.length} perk</p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-7 2xl:grid-cols-9">
        {found.map(p => <PerkCard key={p.id} perk={p} onClick={() => onPick(p)} />)}
      </div>
      {open && <Sheet title="Filter" onClose={() => setOpen(false)}>{filters}<button className="btn mt-4 w-full btn-red" onClick={() => setOpen(false)}>Tampilkan {found.length} perk</button></Sheet>}
    </div>
  )
}
