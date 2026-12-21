import { Link } from 'react-router-dom'
import type { Interaction, Item, Killer, Perk, Rule, Sources } from '../types'
import { items, killers } from '../utils/gear'
import { score } from '../utils/score'
import { Score } from '../components/Score'
import { useData } from '../hooks/useData'
import { useBuild } from '../hooks/useBuild'
import { analyze, indexRules } from '../utils/analyze'
import { Result } from '../components/Result'
import { State, Title, Win } from '../components/ui'

export function BuildCheck() {
  const perks = useData<Perk[]>('perks'), rules = useData<Rule[]>('rules'), sources = useData<Sources>('sources')
  const { chosen, gear: gearId, query } = useBuild(perks.data)
  const mech = useData<{ items: Item[] }>('mechanics'), kill = useData<{ killers: Killer[]; interactions: Interaction[] }>('killers')
  if (!perks.data || !rules.data || !sources.data || !mech.data || !kill.data) return <State error={perks.error ?? rules.error ?? sources.error ?? mech.error ?? kill.error} />
  const gear = (chosen[0]?.side === 'Killer' ? killers(kill.data.killers, kill.data.interactions, new Map(perks.data.map(p => [p.id, p.name]))) : items(mech.data.items)).find(g => g.id === gearId)
  const result = analyze(chosen, indexRules(rules.data))
  const ids = (names: string[]) => names.map(n => perks.data!.find(p => p.name === n)?.id).filter(Boolean).join(',')
  return (<>
    <Title sub="Laporan rinci satu build: alasan, kondisi, dasar, dan sumber tiap pasangan.">Build Check</Title>
    {chosen.length >= 2 ? <>
      <p className="mb-3 font-display uppercase break-words">{[...(gear ? [gear.name] : []), ...chosen.map(p => p.name)].join(' + ')}</p>
      <Link className="btn mb-3" to={`/lab?${query}`}>Ubah di Build Lab</Link>
      <Score data={score(result, chosen, gear)} />
      <Result detail result={result} />
    </> : <Link className="btn btn-red" to="/lab">Susun build di Build Lab</Link>}
    <Win title="Contoh build dari wiki" className="mt-4">
      <p className="mb-2 text-sm">Contoh yang tertulis di wiki, bukan meta yang terbukti.</p>
      <div className="grid gap-2 md:grid-cols-2">{sources.data.builds.map(b =>
        <Link key={b.name} to={`/check?p=${ids(b.perks)}`} className="btn !flex-col !items-start !gap-0 py-2"><span>{b.name}</span><span className="text-sm font-normal">{b.perks.join(' + ')}</span></Link>)}</div>
    </Win>
  </>)
}
