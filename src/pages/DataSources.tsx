import type { Sources } from '../types'
import { useData } from '../hooks/useData'
import { State, Title, Win } from '../components/ui'

export function DataSources() {
  const { data, error } = useData<Sources>('sources')
  if (!data) return <State error={error} />
  const checked = data.pages.filter(p => p.checked)
  return (<>
    <Title sub={`Data dicek ${data.meta.checked}.`}>Sumber Data</Title>
    <Win title="Lisensi dan batasan"><p>{data.meta.license}.</p><ul className="mt-2 list-disc pl-5">{data.meta.not_found.map(n => <li key={n}>{n}</li>)}</ul></Win>
    <h2 className="mb-2 mt-5 font-display text-xl uppercase">{data.conflicts.length} konflik sumber</h2>
    <div className="grid items-start gap-3 md:grid-cols-2">{data.conflicts.map(c =>
      <Win key={c.subject + c.field} title={c.subject}><p className="font-bold">{c.field}</p>
        {c.versions.map((v, i) => <p key={i} className="mt-2 rounded-lg border-2 border-ink bg-raised p-2 text-sm"><b className="block break-words">{v.value}</b>{v.source} · {v.date}</p>)}
      </Win>)}</div>
    <Win title={`Halaman wiki yang dicek (${checked.length}/${data.pages.length})`} className="mt-4">
      <ul className="columns-2 gap-4 md:columns-4">{checked.map(p => <li key={p.url}><a className="block break-words py-2 text-sm underline" href={p.url} target="_blank" rel="noreferrer">{p.page}</a></li>)}</ul>
    </Win>
  </>)
}
