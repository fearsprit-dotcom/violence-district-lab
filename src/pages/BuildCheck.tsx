import { Link } from 'react-router-dom'
import type { Perk, Rule, Sources } from '../types'
import { useData } from '../hooks/useData'
import { useBuild } from '../hooks/useBuild'
import { analyze, indexRules } from '../utils/analyze'
import { Result } from '../components/Result'
import { State, Title, Win } from '../components/ui'

export function BuildCheck() {
  const perks = useData<Perk[]>('perks'), rules = useData<Rule[]>('rules'), sources = useData<Sources>('sources')
  const { chosen, query } = useBuild(perks.data)
  if (!perks.data || !rules.data || !sources.data) return <State error={perks.error ?? rules.error ?? sources.error} />
  const ids = (names: string[]) => names.map(n => perks.data!.find(p => p.name === n)?.id).filter(Boolean).join(',')
  return (<>
    <Title sub="Laporan rinci satu build: alasan, kondisi, dasar, dan sumber tiap pasangan.">Build Check</Title>
    {chosen.length >= 2 ? <>
      <p className="mb-3 font-display uppercase break-words">{chosen.map(p => p.name).join(' + ')}</p>
      <Link className="btn mb-3" to={`/lab?${query}`}>Ubah di Build Lab</Link>
      <Result detail result={analyze(chosen, indexRules(rules.data))} />
    </> : <Link className="btn btn-red" to="/lab">Susun build di Build Lab</Link>}
    <Win title="Contoh build dari wiki" className="mt-4">
      <p className="mb-2 text-sm">Contoh yang tertulis di wiki, bukan meta yang terbukti.</p>
      <div className="grid gap-2 md:grid-cols-2">{sources.data.builds.map(b =>
        <Link key={b.name} to={`/check?p=${ids(b.perks)}`} className="btn !flex-col !items-start !gap-0 py-2"><span>{b.name}</span><span className="text-sm font-normal">{b.perks.join(' + ')}</span></Link>)}</div>
    </Win>
  </>)
}
