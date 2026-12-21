import { KIND, type score } from '../utils/score'
import { Tag } from './ui'

export function Score({ data }: { data: ReturnType<typeof score> }) {
  if (data.total === undefined) return null
  const written = data.links.filter(l => l.written).length
  return (
    <section className="mb-3">
      <p className="flex items-baseline gap-2"><b className="font-display text-4xl tabular-nums">{data.total}</b><span className="text-sm text-neutral-300">/ 100 nilai build</span></p>
      <p className="text-xs text-neutral-400">Rata-rata dari kecocokan {data.fit} dan cakupan fungsi {data.coverage}. {written} dari {data.links.length} hubungan tercatat di data, sisanya dihitung dari mekanik.</p>
      <ul className="mt-2 space-y-2">
        {data.links.map(l => <li key={l.a + l.b} className="rounded-xl border border-line bg-raised p-2 text-sm">
          <Tag bg={KIND[l.kind][2]}>{KIND[l.kind][0]}</Tag> <b className="break-words">{l.a} + {l.b}</b>
          <p className="mt-1">{l.why} <span className="text-xs text-neutral-400">({l.written ? 'tercatat' : 'dihitung'})</span></p>
        </li>)}
      </ul>
    </section>
  )
}
