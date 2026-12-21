import { Link } from 'react-router-dom'
import type { Perk, Rule, Sources } from '../types'
import { useData } from '../hooks/useData'
import { label } from '../utils/ui'
import { Meter, State, Title, Win } from '../components/ui'

export function Dashboard() {
  const perks = useData<Perk[]>('perks'), rules = useData<Rule[]>('rules'), sources = useData<Sources>('sources')
  if (!perks.data || !rules.data || !sources.data) return <State error={perks.error ?? rules.error ?? sources.error} />
  const p = perks.data, side = (s: string) => p.filter(x => x.side === s).length
  const top = Object.entries(p.reduce<Record<string, number>>((m, x) => ({ ...m, [x.category]: (m[x.category] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const stats = [['Perk', p.length, '/perks'], ['Perk Survivor', side('Survivor'), '/perks'], ['Perk Killer', side('Killer'), '/perks'], ['Aturan pasangan', rules.data.length, '/mechanics']] as const
  return (<>
    <Title sub="Violence District Perk Intelligence & Build Analyzer.">VD Deck</Title>
    <Link to="/lab" className="card card-red mb-3"><b className="font-display text-2xl uppercase">Buka Build Lab →</b><span>Cek apakah tiga perk cocok dipakai bersama, beserta alasannya.</span></Link>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{stats.map(([n, v, to]) =>
      <Link key={n} to={to} className="card"><b className="font-display text-4xl">{v}</b><span className="font-bold">{n}</span></Link>)}</div>
    <div className="mt-3 grid gap-3 lg:grid-cols-2">
      <Win title="Kategori terbanyak"><div className="space-y-3">{top.map(([c, n]) => <Meter key={c} name={label(c)} value={n} max={top[0][1]} />)}</div></Win>
      <Win title="Status data">
        <p>Dicek dari wiki pada {sources.data.meta.checked}. <b>Belum diuji di dalam game.</b></p>
        <p className="mt-2">{sources.data.conflicts.length} konflik sumber belum terselesaikan.</p>
        <p className="mt-2">{rules.data.filter(r => r.evidence_level === 'VERIFIED').length} dari {rules.data.length} aturan berlabel VERIFIED (jelas tertulis di wiki).</p>
        <Link className="btn mt-3" to="/sources">Lihat sumber</Link>
      </Win>
    </div>
  </>)
}
