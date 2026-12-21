import { useEffect, useRef, type ReactNode } from 'react'
import { X, Activity, Eye, Wrench, HeartPulse, Zap, Ghost, DoorOpen, Shield, Sparkles } from 'lucide-react'
import { label } from '../utils/ui'

/** Jendela bergaya referensi: garis tebal, title bar, tombol hiasan. */
export function Win({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`win ${className}`}>
      <header className="winbar"><h2>{title}</h2><span aria-hidden>– □ ✕</span></header>
      <div className="p-3 sm:p-4">{children}</div>
    </section>
  )
}
export const Title = ({ children, sub }: { children: ReactNode; sub?: string }) => (
  <div className="mb-4"><h1 className="font-display text-3xl uppercase leading-none text-white sm:text-4xl">{children}</h1>
    {sub && <p className="mt-1 text-sm text-neutral-300">{sub}</p>}</div>
)
export const Tag = ({ children, bg = '#2a2a30' }: { children: ReactNode; bg?: string }) => <span className="tag" style={{ background: bg }}>{children}</span>
export const Meter = ({ name, value, max }: { name: string; value: number; max: number }) => (
  <div>
    <div className="mb-1 flex justify-between font-hand text-lg leading-none"><span className="uppercase">{name}</span><span>{value}/{max}</span></div>
    <div className="flex h-6 overflow-hidden rounded-md border-[3px] border-ink bg-[#0c0c0e]">
      {Array.from({ length: max }, (_, i) => <i key={i} className={`flex-1 border-r-2 border-ink last:border-0 ${i < value ? 'bg-[#a3121a]' : ''}`} />)}
    </div>
  </div>
)
const ICONS = { information: Eye, generator_control: Wrench, repair: Wrench, healing: HeartPulse, self_recovery: HeartPulse,
  chase_speed: Zap, escape_speed: Zap, team_speed: Zap, stealth: Ghost, endgame: DoorOpen, anti_stun: Shield, anti_tunnel: Shield, team_buff: Sparkles }
export function Glyph({ category, size = 40 }: { category: string; size?: number }) {
  const I = ICONS[category as keyof typeof ICONS] ?? Activity
  return <span className="glyph" style={{ width: size * 1.6, height: size * 1.6, background: '#2a0a0d' }} title={label(category)}><I size={size} strokeWidth={2.5} aria-hidden /></span>
}
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal(); document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = '' } }, [])
  return (
    <dialog ref={ref} className="sheet" aria-label={title} onClose={onClose} onClick={e => e.target === ref.current && onClose()}>
      <div className="flex max-h-[inherit] flex-col">
        <header className="winbar"><h2>{title}</h2><button className="btn !min-h-11 !px-3" onClick={onClose} aria-label="Tutup"><X size={20} /></button></header>
        <div className="overflow-y-auto overscroll-contain p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </dialog>
  )
}
export const State = ({ error }: { error?: string }) => (
  <p className="rounded-xl border-[3px] border-ink bg-panel p-4" role="status">
    {error ? `Data gagal dimuat (${error}). Periksa koneksi lalu muat ulang.` : 'Memuat data…'}</p>
)
