import type { ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

export interface Part { name: string; value: number; color: string }
export const COLOR = { yellow: '#f2c04e', blue: '#4fb3ec', purple: '#8b86f7', green: '#3fbf6a', red: '#ff5a63', gray: '#8d8589' }
// Warna angka mengikuti nilai: merah, hijau tua, hijau, oranye, kuning (tiap 20 poin).
export const scoreColor = (n: number) => (n < 20 ? '#ff4d57' : n < 40 ? '#2f9e55' : n < 60 ? '#3fbf6a' : n < 80 ? '#ff8a2b' : '#ffd23d')

export function Delta({ value, suffix = '' }: { value: number; suffix?: string }) {
  if (!value) return null
  const Icon = value > 0 ? ArrowUpRight : ArrowDownRight
  return <span className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-bold tabular-nums ${value > 0 ? 'bg-[#0f2a20] text-[#4fd6a0]' : 'bg-[#341216] text-[#ff7a5c]'}`}>
    <Icon size={13} aria-hidden />{Math.abs(value)}{suffix}</span>
}

const Legend = ({ parts }: { parts: Part[] }) => <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-neutral-400 group-data-[compact]:[@media(max-height:750px)]:hidden">
  {parts.map(p => <li key={p.name} className="flex items-center gap-1.5"><span className="size-2.5 rounded-full" style={{ background: p.color }} aria-hidden />{p.name}</li>)}
</ul>

/** Kartu angka besar + bar terpotong per penyumbang nilai. Jumlah `value` semua bagian = panjang bar (0–100). */
export function ScoreCard({ title, total, parts, delta = 0, deltaNote, action, label, compact, className = '' }: {
  title: ReactNode; total?: number; parts: Part[]; delta?: number; deltaNote?: string; action?: ReactNode; label: string; compact?: boolean; className?: string
}) {
  return (
    <div data-compact={compact || undefined} className={`group rounded-2xl border border-line bg-panel p-3 data-[compact]:[@media(max-height:750px)]:p-2 ${className}`}>
      <p className="flex items-center justify-between gap-2 text-sm font-semibold"><span className="min-w-0 truncate">{title}</span>{action}</p>
      <p className="mt-1 flex items-end justify-between gap-2">
        <b className="font-display text-3xl leading-none tabular-nums" style={{ color: total === undefined ? undefined : scoreColor(total) }}>{total ?? '–'}<span className="text-sm text-neutral-400"> /100</span></b>
        {!!delta && <span className="flex items-center gap-1.5 text-xs text-neutral-400"><Delta value={delta} />{deltaNote}</span>}
      </p>
      <span className="mt-2 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={total ?? 0}>
        {parts.filter(p => p.value > 0).map(p => <span key={p.name} className="h-full" style={{ width: `${p.value}%`, background: p.color }} />)}
      </span>
      <Legend parts={parts} />
    </div>
  )
}

/** Setengah lingkaran: total di tengah, daftar jumlah di samping. */
export function Gauge({ title, unit, parts }: { title: string; unit: string; parts: Part[] }) {
  const total = parts.reduce((s, p) => s + p.value, 0), shown = parts.filter(p => p.value > 0)
  let done = 0
  return (
    <div className="rounded-2xl border border-line bg-panel p-3">
      <p className="text-sm font-semibold">{title}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <svg viewBox="0 0 120 66" className="w-36 shrink-0" role="img" aria-label={`${total} ${unit}: ${parts.map(p => `${p.value} ${p.name}`).join(', ')}`}>
          {shown.map(p => {
            const from = done / total * 100, len = p.value / total * 100
            done += p.value
            return <path key={p.name} d="M8 62 A52 52 0 0 1 112 62" pathLength={100} fill="none" stroke={p.color} strokeWidth="8"
              strokeDasharray={`${Math.max(.1, len - (shown.length > 1 ? 1.5 : 0))} 200`} strokeDashoffset={-from} />
          })}
          <text x="60" y="48" textAnchor="middle" className="fill-white font-display text-[24px] font-bold">{total}</text>
          <text x="60" y="62" textAnchor="middle" className="fill-neutral-400 text-[10px]">{unit}</text>
        </svg>
        <ul className="min-w-40 flex-1 space-y-1.5">
          {parts.map(p => <li key={p.name} className="flex items-center gap-2"><span className="h-4 w-1.5 rounded-full" style={{ background: p.color }} aria-hidden />
            <b className="w-6 tabular-nums">{p.value}</b><span className="ml-auto text-right text-sm text-neutral-400">{p.name}</span></li>)}
        </ul>
      </div>
    </div>
  )
}

/** Baris berlatar tipis: angka besar di kiri, nama di kanan. */
export function StatRow({ value, name, tone, badge }: { value: ReactNode; name: string; tone: 'good' | 'bad'; badge?: ReactNode }) {
  return <div className={`flex items-center gap-2 rounded-xl px-3 py-2 ${tone === 'good' ? 'bg-[#0d1d17]' : 'bg-[#230f12]'}`}>
    <b className="font-display text-2xl tabular-nums">{value}</b>{badge}<span className="ml-auto text-right text-sm font-semibold">{name}</span>
  </div>
}
