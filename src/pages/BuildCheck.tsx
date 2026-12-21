import { Link } from 'react-router-dom'
import type { Interaction, Item, Killer, Perk, Rule } from '../types'
import { items, killers } from '../utils/gear'
import { score } from '../utils/score'
import { Score } from '../components/Score'
import { useData } from '../hooks/useData'
import { useBuild } from '../hooks/useBuild'
import { analyze, indexRules } from '../utils/analyze'
import { Result } from '../components/Result'
import { State, Title } from '../components/ui'

export function BuildCheck() {
  const perks = useData<Perk[]>('perks'), rules = useData<Rule[]>('rules')
  const { chosen, gear: gearId, query } = useBuild(perks.data)
  const mech = useData<{ items: Item[] }>('mechanics'), kill = useData<{ killers: Killer[]; interactions: Interaction[] }>('killers')
  if (!perks.data || !rules.data || !mech.data || !kill.data) return <State error={perks.error ?? rules.error ?? mech.error ?? kill.error} />
  const gear = (chosen[0]?.side === 'Killer' ? killers(kill.data.killers, kill.data.interactions, new Map(perks.data.map(p => [p.id, p.name]))) : items(mech.data.items)).find(g => g.id === gearId)
  const result = analyze(chosen, indexRules(rules.data))
  return (<>
    <Title sub="Laporan rinci satu build: alasan, kondisi, dasar, dan sumber tiap pasangan.">Build Check</Title>
    {chosen.length >= 2 ? <>
      <p className="mb-3 font-display uppercase break-words">{[...(gear ? [gear.name] : []), ...chosen.map(p => p.name)].join(' + ')}</p>
      <Link className="btn mb-3" to={`/lab?${query}`}>Ubah di Build Lab</Link>
      <Score data={score(result, chosen, gear)} />
      <Result detail result={result} />
    </> : <Link className="btn btn-red" to="/lab">Susun build di Build Lab</Link>}
  </>)
}
