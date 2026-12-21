import { useState } from 'react'
import type { Perk, Side } from '../types'

// Sumbu = fungsi perk. Nilai = berapa perk terpilih yang mengisi fungsi itu (0–3), ditambah 1 jika senjata/Killer punya fungsi itu.
const AXES: Record<Side, [string, string][]> = {
  Survivor: [['information', 'Informasi'], ['repair', 'Repair'], ['healing', 'Healing'], ['escape_speed', 'Kabur'], ['stealth', 'Stealth'], ['self_recovery', 'Pulih diri']],
  Killer: [['information', 'Informasi'], ['generator_control', 'Generator'], ['chase_speed', 'Chase'], ['anti_heal', 'Anti-heal'], ['stealth', 'Stealth'], ['chase_control', 'Kontrol']],
}
const C = 160, R = 108
const at = (i: number, r: number): [number, number] => {
  const a = (-90 + i * 60) * Math.PI / 180
  return [C + r * Math.cos(a), C + r * Math.sin(a)]
}
/** Segi enam bersudut tumpul. */
const hexagon = (r: number) => {
  const p = [0, 1, 2, 3, 4, 5].map(i => at(i, r)), t = .14
  const mix = (a: number[], b: number[]) => `${a[0] + (b[0] - a[0]) * t},${a[1] + (b[1] - a[1]) * t}`
  return p.map((v, i) => `${i ? 'L' : 'M'}${mix(v, p[(i + 5) % 6])} Q${v} ${mix(v, p[(i + 1) % 6])}`).join(' ') + 'Z'
}
/** Kurva halus tertutup yang melewati setiap titik. */
const curve = (p: [number, number][]) => p.map((v, i) => {
  const a = p[(i + 5) % 6], b = p[(i + 1) % 6], c = p[(i + 2) % 6], k = 1 / 7
  return `${i ? '' : `M${v}`} C${v[0] + (b[0] - a[0]) * k},${v[1] + (b[1] - a[1]) * k} ${b[0] - (c[0] - v[0]) * k},${b[1] - (c[1] - v[1]) * k} ${b}`
}).join(' ') + 'Z'

export function Radar({ perks, side, extra = [] }: { perks: Perk[]; side: Side; extra?: string[] }) {
  const [sel, setSel] = useState<number>()
  const data = AXES[side].map(([id, name]) => ({ name, value: perks.filter(p => p.category === id || p.secondary.includes(id)).length + (extra.includes(id) ? 1 : 0) }))
  const filled = perks.length > 0 || extra.length > 0
  const points = data.map((d, i) => at(i, R * (d.value + 1) / 5))
  const top = data.reduce((m, d, i) => (d.value > data[m].value ? i : m), 0)
  const shown = sel ?? (data[top].value ? top : undefined)
  return (
    <svg viewBox="-12 0 344 320" className="mx-auto w-full max-w-sm" role="group" aria-label={`Fungsi build: ${data.map(d => `${d.name} ${d.value}`).join(', ')}`}>
      {[5, 4, 3, 2, 1].map(n => <path key={n} d={hexagon(R * n / 5)} fill="#d31f2b" fillOpacity=".06" stroke="#ff5a63" strokeOpacity=".28" />)}
      {filled && <path d={curve(points)} fill="#d31f2b" fillOpacity=".22" stroke="#ff5a63" strokeWidth="2.5" strokeLinejoin="round" />}
      {data.map((d, i) => {
        const [x, y] = at(i, R + 22)
        return <text key={d.name} x={x} y={y + 4} textAnchor={i === 0 || i === 3 ? 'middle' : i < 3 ? 'start' : 'end'} className="fill-neutral-300 text-[13px] font-semibold"
          dx={i === 1 || i === 2 ? -8 : i > 3 ? 8 : 0}>{d.name}</text>
      })}
      {filled && points.map(([x, y], i) => (
        <g key={i} tabIndex={0} role="button" aria-label={`${data[i].name}: ${data[i].value}`} className="cursor-pointer"
          onClick={() => setSel(i)} onFocus={() => setSel(i)} onPointerEnter={() => setSel(i)}>
          <circle cx={x} cy={y} r="18" fill="transparent" />
          <circle cx={x} cy={y} r={shown === i ? 6 : 4} fill={shown === i ? '#ffc53d' : '#ff5a63'} stroke="#fff" strokeWidth="2" />
        </g>
      ))}
      {filled && shown !== undefined && (() => {
        const below = points[shown][1] < C - R * .5 // di dekat puncak, taruh di bawah titik agar label sumbu tidak tertutup
        return <g transform={`translate(${points[shown]})`} pointerEvents="none" aria-hidden>
          <rect x="-36" y={below ? 12 : -36} width="72" height="24" rx="6" fill="#f5f2f3" /><path d={below ? 'M-5 13 0 7 5 13Z' : 'M-5-13 0-7 5-13Z'} fill="#f5f2f3" />
          <text y={below ? 28 : -20} textAnchor="middle" className="fill-black text-[12px] font-bold">{data[shown].value} sumber</text>
        </g>
      })()}
    </svg>
  )
}
/** Ringkasan bergaya legenda: nama + garis pendek berwarna. */
export function Stats({ items }: { items: [string, number, number, string][] }) {
  return (
    <dl className="grid grid-cols-4 gap-2">
      {items.map(([name, value, max, color]) => <div key={name}>
        <dt className="truncate text-xs font-semibold text-neutral-300">{name}</dt>
        <dd className="font-display text-lg leading-tight tabular-nums">{value}/{max}</dd>
        <div className="h-1 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full" style={{ width: `${max ? value / max * 100 : 0}%`, background: color }} /></div>
      </div>)}
    </dl>
  )
}
