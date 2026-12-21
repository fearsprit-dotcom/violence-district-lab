import { KIND, scoreParts, type Kind, type score } from '../utils/score'
import { COLOR, Gauge, ScoreCard, StatRow } from './ScoreCard'
import { Tag } from './ui'

const GROUPS: [string, Kind[], string][] = [
  ['Cocok', ['synergy', 'flow', 'complement'], COLOR.green], ['Bersyarat', ['conditional'], COLOR.yellow],
  ['Tumpang tindih', ['overlap'], COLOR.gray], ['Konflik', ['conflict'], COLOR.red],
]

export function Score({ data }: { data: ReturnType<typeof score> }) {
  if (data.total === undefined) return null
  const written = data.links.filter(l => l.written).length
  return (
    <section className="mb-3">
      <div className="space-y-2">
        <ScoreCard title="Nilai build" label="Nilai build" total={data.total} parts={scoreParts(data)} />
        <Gauge title="Jenis hubungan" unit="hubungan" parts={GROUPS.map(([name, kinds, color]) => ({ name, color, value: data.links.filter(l => kinds.includes(l.kind)).length }))} />
        <div className="space-y-2 rounded-2xl border border-line bg-panel p-3">
          <p className="text-sm font-semibold">Rincian nilai</p>
          <StatRow value={data.fit} name="Kecocokan" tone={data.fit >= 50 ? 'good' : 'bad'} />
          <StatRow value={data.coverage} name="Cakupan fungsi" tone={data.coverage >= 50 ? 'good' : 'bad'} />
          <p className="text-xs text-neutral-400">{written} dari {data.links.length} hubungan tercatat di data, sisanya dihitung dari mekanik.</p>
        </div>
      </div>
      <ul className="mt-2 space-y-2">
        {data.links.map(l => <li key={l.a + l.b} className="rounded-xl border border-line bg-raised p-2 text-sm">
          <Tag bg={KIND[l.kind][2]}>{KIND[l.kind][0]}</Tag> <b className="break-words">{l.a} + {l.b}</b>
          <p className="mt-1">{l.why} <span className="text-xs text-neutral-400">({l.written ? 'tercatat' : 'dihitung'})</span></p>
        </li>)}
      </ul>
    </section>
  )
}
