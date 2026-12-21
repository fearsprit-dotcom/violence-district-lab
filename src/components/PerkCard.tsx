import type { Perk } from '../types'
import { label } from '../utils/ui'
import { Tag } from './ui'
import { Art } from './Art'
export function PerkCard({ perk, onClick }: { perk: Perk; onClick: () => void }) {
  return (
    <button onClick={onClick} className="card card-sm">
      <span className="text-center font-display text-[11px] uppercase leading-tight break-words hyphens-auto sm:text-xs">{perk.name}</span>
      <span className="my-1.5 flex justify-center"><span className="portrait"><Art image={perk.image} category={perk.category} size={56} red={perk.side === 'Survivor'} /></span></span>
      <span className="flex flex-wrap justify-center gap-1"><Tag>{label(perk.category)}</Tag><span className="hidden lg:inline"><Tag>{perk.side}</Tag></span>{perk.evidence !== 'VERIFIED' && <Tag bg="#5c3d0a">⚠</Tag>}</span>
    </button>
  )
}
