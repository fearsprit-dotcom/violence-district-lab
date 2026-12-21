import { useState } from 'react'
import type { Perk } from '../types'
import { useData } from '../hooks/useData'
import { PerkCatalog } from '../components/PerkFilter'
import { PerkDetail } from '../components/PerkDetail'
import { State, Title } from '../components/ui'
export function Perks() {
  const { data, error } = useData<Perk[]>('perks'), [open, setOpen] = useState<Perk>()
  return (<>
    <Title sub="Ketuk kartu untuk melihat efek, level, dan sumbernya.">Perk Database</Title>
    {data ? <PerkCatalog perks={data} onPick={setOpen} /> : <State error={error} />}
    {open && <PerkDetail perk={open} onClose={() => setOpen(undefined)} />}
  </>)
}
