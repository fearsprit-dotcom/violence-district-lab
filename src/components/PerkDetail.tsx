import type { Perk } from '../types'
import { label, show } from '../utils/ui'
import { Sheet, Tag } from './ui'
import { Art } from './Art'
const LEVEL = [['Kuning', '#4a3d08'], ['Hijau', '#123a1c'], ['Merah', '#4a0d12']]
export function PerkDetail({ perk, onClose }: { perk: Perk; onClose: () => void }) {
  return (
    <Sheet title={perk.name} onClose={onClose}>
      <div className="mb-3 flex justify-center"><span className="portrait"><Art image={perk.image} category={perk.category} size={120} alt={perk.name} red={perk.side === 'Survivor'} /></span></div>
      <div className="flex flex-wrap gap-1"><Tag bg="#6d0a10">{label(perk.category)}</Tag>
        {perk.secondary.map(s => <Tag key={s}>{label(s)}</Tag>)}<Tag>{perk.side}</Tag></div>
      <p className="mt-3">{perk.description}</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {perk.levels.map((v, i) => <div key={i} className="rounded-lg border-[3px] border-ink p-2 text-sm" style={{ background: LEVEL[i][1] }}>
          <b className="block">Level {i + 1} ({LEVEL[i][0]})</b>{show(v)}</div>)}
      </div>
      <dl className="facts">
        <dt>Aktivasi</dt><dd>{show(perk.activation)}</dd>
        <dt>Batasan</dt><dd>{show(perk.limitations)}</dd>
        <dt>Status effect</dt><dd>{perk.status.join(', ') || 'tidak disebut'}</dd>
        <dt>Pemilik</dt><dd>{perk.owner ?? perk.group}</dd>
        <dt>Kategori resmi wiki</dt><dd>{show(perk.official)}</dd>
        <dt>Keandalan aktivasi</dt><dd>{perk.reliability} (penilaian proyek)</dd>
        <dt>Bukti</dt><dd>{perk.evidence}{perk.note ? `: ${perk.note}` : ''}</dd>
        <dt>Sumber</dt><dd><a className="underline break-all" href={perk.url} target="_blank" rel="noreferrer">Wiki</a> · dicek {perk.checked}</dd>
      </dl>
    </Sheet>
  )
}
