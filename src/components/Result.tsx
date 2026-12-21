import type { analyze, Label } from '../utils/analyze'
import type { RelType } from '../types'
import { label as cat } from '../utils/ui'
import { Meter, Tag, Win } from './ui'

const LABEL: Record<Label, [string, string]> = {
  BERKONFLIK: ['Berkonflik', '#6d0a10'], 'BELUM DIKETAHUI': ['Belum diketahui', '#2a2a30'], BERSYARAT: ['Bersyarat', '#5c3307'],
  SINERGI: ['Sinergi', '#123a1c'], 'SALING MELENGKAPI': ['Saling melengkapi', '#0e2f4a'], NETRAL: ['Belum ada data', '#2a2a30'],
}
const REL: Record<RelType, [string, string]> = {
  SYNERGY: ['Sinergi', '#123a1c'], COMPLEMENT: ['Saling melengkapi', '#0e2f4a'], CONFLICT: ['Konflik', '#6d0a10'],
  CONDITIONAL: ['Bersyarat', '#5c3307'], UNKNOWN: ['Belum diketahui', '#2a2a30'], NEUTRAL: ['Belum ada data', '#2a2a30'],
}
export function Result({ result, detail = false }: { result: ReturnType<typeof analyze>; detail?: boolean }) {
  const [name, bg] = LABEL[result.label], known = result.pairs.filter(p => p.rule).length
  return (
    <Win title="Hasil analisis">
      <div className="rounded-xl border-[3px] border-ink p-3 text-center" style={{ background: bg }} role="status">
        <b className="font-display text-2xl uppercase">{name}</b>
        <p className="text-sm">{known} dari {result.pairs.length} pasangan punya data</p>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs font-bold">
        {([['Sinergi', 'SYNERGY'], ['Konflik', 'CONFLICT'], ['Bersyarat', 'CONDITIONAL']] as const).map(([n, t]) =>
          <div key={t} className="rounded-lg border-[3px] border-ink bg-raised p-2"><b className="block font-display text-2xl">{result.count(t)}</b>{n}</div>)}
      </div>
      <div className="mt-3"><Meter name="Fungsi inti tercakup" value={result.core.length - result.weaknesses.length} max={result.core.length} /></div>
      <p className="mt-3 text-sm"><b>Kekuatan:</b> {result.roles.map(cat).join(', ')}</p>
      <p className="text-sm"><b>Belum tercakup:</b> {result.weaknesses.map(cat).join(', ') || 'tidak ada'}</p>
      <p className="text-sm"><b>Keandalan aktivasi:</b> {result.reliability}</p>
      {result.warnings.map(w => <p key={w} className="mt-2 rounded-lg border-2 border-ink bg-[#4a3d08] p-2 text-sm">⚠ {w}</p>)}
      <ul className="mt-3 space-y-2">
        {result.pairs.map(({ a, b, type, rule }) => (
          <li key={a.id + b.id} className="rounded-xl border-[3px] border-ink bg-raised p-3">
            <Tag bg={REL[type][1]}>{REL[type][0]}</Tag> <b className="break-words">{a.name} + {b.name}</b>
            <p className="mt-1 text-sm">{rule?.explanation_indonesian ?? 'Tidak ada interaksi yang ditemukan di teks wiki. Belum berarti terbukti tidak ada.'}</p>
            {rule && <p className="mt-1 text-xs font-bold">{rule.evidence_level}{rule.requires_in_game_testing && ' · perlu diuji di game'}</p>}
            {rule && detail && <dl className="facts">
              <dt>Alasan mekanik</dt><dd>{rule.mechanical_reason}</dd>
              <dt>Kondisi</dt><dd>{rule.activation_condition ?? 'tidak diketahui'}</dd>
              <dt>Keyakinan</dt><dd>{rule.confidence}</dd>
              <dt>Dasar</dt><dd>{rule.evidence.map(e => <p key={e}>{e}</p>)}</dd>
              <dt>Sumber</dt><dd>{rule.source_urls.map((u, i) => <a key={u} className="mr-3 underline" href={u} target="_blank" rel="noreferrer">Wiki {i + 1}</a>)}</dd>
            </dl>}
          </li>
        ))}
      </ul>
    </Win>
  )
}
