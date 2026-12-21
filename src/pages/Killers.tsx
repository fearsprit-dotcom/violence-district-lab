import { useState } from 'react'
import type { Interaction, Killer, Perk } from '../types'
import { useData } from '../hooks/useData'
import { show } from '../utils/ui'
import { Art } from '../components/Art'
import { PerkDetail } from '../components/PerkDetail'
import { Sheet, State, Tag, Title } from '../components/ui'

export function Killers() {
  const { data, error } = useData<{ killers: Killer[]; interactions: Interaction[] }>('killers'), perks = useData<Perk[]>('perks')
  const [open, setOpen] = useState<Perk>(), [picked, setPicked] = useState<string>()
  const chip = (ref: string) => {
    const p = perks.data?.find(x => x.id === ref || x.name === ref)
    return <button key={ref} className="btn !min-h-11 !px-3 text-sm" disabled={!p} onClick={() => setOpen(p)}>{p?.name ?? ref}</button>
  }
  return (<>
    <Title sub="Ketuk Killer untuk lihat info.">Killer</Title>
    {!data ? <State error={error} /> : <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 xl:grid-cols-7">{data.killers.map(k =>
      <button key={k.name} className="tile" onClick={() => setPicked(k.name)}>
        <Art image={k.image} category="one_shot" size={72} />
        <span className="text-xs font-semibold leading-tight">{k.name}</span>
      </button>)}</div>}
    {data?.killers.filter(k => k.name === picked).map(k => (
      <Sheet key={k.name} title={k.name} onClose={() => setPicked(undefined)}>
        <p>{k.description_indonesian}</p>
        <p className="mt-1 text-sm"><b>Harga:</b> {show(k.price)} · <b>Kecepatan:</b> {show(k.base_speed)}</p>
        {k.abilities.map(a => {
          const x = data.interactions.find(i => i.killer === k.name && i.ability === a.name)
          return (
            <details key={a.name} className="mt-2 rounded-xl border border-line bg-raised">
              <summary className="min-h-12 cursor-pointer p-3 font-bold">{a.image && <span className="mr-2 inline-block align-middle"><Art image={a.image} category="one_shot" size={32} /></span>}{a.name}</summary>
              <div className="px-3 pb-3 text-sm">
                <p>{a.description_indonesian}</p>
                <p className="mt-1">Cooldown: {show(a.cooldown_s)} s · Durasi: {show(a.duration_s)} s</p>
                {a.limitations && <p>Batasan: {a.limitations}</p>}
                <div className="mt-1 flex flex-wrap gap-1">{a.status_effects.map(s => <Tag key={s}>{s}</Tag>)}</div>
                {x && <><p className="mt-2 font-bold">{x.evidence_level}: {x.reason}</p>
                  {x.perks_may_enhance.length > 0 && <div className="mt-1 flex flex-wrap items-center gap-2">Membantu: {x.perks_may_enhance.map(chip)}</div>}
                  {x.perks_may_hinder.length > 0 && <div className="mt-1 flex flex-wrap items-center gap-2">Menghambat: {x.perks_may_hinder.map(chip)}</div>}</>}
              </div>
            </details>
          )
        })}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm font-bold">Perk unlock: {k.unlock_perks.map(chip)}</div>
        <a className="mt-2 inline-block py-2 text-sm underline" href={k.source_url} target="_blank" rel="noreferrer">Sumber wiki</a>
      </Sheet>))}
    {open && <PerkDetail perk={open} onClose={() => setOpen(undefined)} />}
  </>)
}
