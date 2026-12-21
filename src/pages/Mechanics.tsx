import type { Item, Status } from '../types'
import { useData } from '../hooks/useData'
import { show } from '../utils/ui'
import { Art } from '../components/Art'
import { State, Title, Win } from '../components/ui'

export function Mechanics() {
  const { data, error } = useData<{ statuses: Status[]; items: Item[]; rules: string[] }>('mechanics')
  if (!data) return <State error={error} />
  return (<>
    <Title sub="Status effect, item, dan aturan build.">Mekanik</Title>
    <Win title="Aturan build"><ul className="list-disc pl-5"><li>Maksimal 3 perk per build.</li>{data.rules.map(r => <li key={r}>{r}</li>)}</ul></Win>
    <h2 className="mb-2 mt-5 font-display text-xl uppercase">Status effect</h2>
    <div className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-3">{data.statuses.map(s =>
      <Win key={s.name} title={s.name}>
        <p>{s.description_indonesian}</p>
        <dl className="facts !grid-cols-1">
          <dt>Efek</dt><dd>{show(s.effect_on_player)}</dd><dt>Sumber efek</dt><dd>{show(s.how_applied)}</dd>
          <dt>Cara hilang</dt><dd>{show(s.how_removed)}</dd><dt>Durasi</dt><dd>{show(s.duration)}</dd>
          <dt>Perk pemberi</dt><dd>{s.perks_applying.join(', ') || 'tidak diketahui'}</dd>
          <dt>Perk penghapus/pengubah</dt><dd>{s.perks_removing_or_modifying.join(', ') || 'tidak diketahui'}</dd>
        </dl>
        {s.note && <p className="mt-2 text-sm font-bold">⚠ {s.note}</p>}
      </Win>)}</div>
    <h2 className="mb-2 mt-5 font-display text-xl uppercase">Item</h2>
    <div className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-3">{data.items.map(i =>
      <Win key={i.name} title={i.name}><div className="mb-2"><Art image={i.image} category="destruction" size={72} alt={i.name} /></div><p className="text-sm font-bold">{show(i.price)} · {show(i.rarity)}</p><p className="mt-1">{i.description_indonesian}</p>
        <a className="inline-block py-2 text-sm underline" href={i.source_url} target="_blank" rel="noreferrer">Sumber wiki</a></Win>)}</div>
  </>)
}
