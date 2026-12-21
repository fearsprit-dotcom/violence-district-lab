import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Home, Layers, FlaskConical, ClipboardCheck, Skull, Cog, BookOpen, Menu } from 'lucide-react'
import { Sheet } from '../components/ui'
const NAV = [
  { to: '/', name: 'Dashboard', icon: Home }, { to: '/perks', name: 'Perk', icon: Layers }, { to: '/lab', name: 'Build Lab', icon: FlaskConical },
  { to: '/check', name: 'Build Check', icon: ClipboardCheck }, { to: '/killers', name: 'Killer', icon: Skull },
  { to: '/mechanics', name: 'Mekanik', icon: Cog }, { to: '/sources', name: 'Sumber Data', icon: BookOpen },
]
export function AppLayout() {
  const [more, setMore] = useState(false), { pathname } = useLocation()
  useEffect(() => { setMore(false); window.scrollTo(0, 0) }, [pathname])
  const link = (n: (typeof NAV)[number], cls: string) => <NavLink key={n.to} to={n.to} end={n.to === '/'} className={cls}><n.icon size={22} aria-hidden /><span>{n.name}</span></NavLink>
  return (
    <div className="min-h-dvh lg:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col gap-2 border-r-[3px] border-neutral-700 p-4 lg:flex">
        <div className="mb-3 rounded-xl border-[3px] border-ink bg-[#6d0a10] p-3 font-display text-2xl text-white">VD DECK</div>
        <nav className="flex flex-col gap-1">{NAV.map(n => link(n, 'side'))}</nav>
      </aside>
      <main className="mx-auto max-w-[1600px] px-[max(1rem,env(safe-area-inset-left))] pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))] lg:p-8">
        <Outlet />
        <footer className="mt-10 border-t border-neutral-700 pt-4 text-xs text-neutral-400">
          Situs penggemar tidak resmi, tidak berafiliasi dengan Roblox atau pembuat Violence District. Data dari Violence District Wiki (Fandom), CC BY-SA; belum diuji di dalam game.
        </footer>
      </main>
      <nav className="bottom" aria-label="Navigasi utama">
        {NAV.slice(0, 4).map(n => link(n, 'tab'))}
        <button className="tab" onClick={() => setMore(true)}><Menu size={22} aria-hidden /><span>Lainnya</span></button>
      </nav>
      {more && <Sheet title="Menu" onClose={() => setMore(false)}>
        <nav className="flex flex-col gap-2">{NAV.slice(4).map(n => link(n, 'btn !justify-start'))}</nav>
        <p className="mt-4 text-sm"><b>Pasang di iPhone:</b> buka situs ini di Safari, tekan Share, lalu pilih “Add to Home Screen”.</p>
      </Sheet>}
    </div>
  )
}
