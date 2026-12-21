import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Home, Users, Layers, FlaskConical, ClipboardCheck, Skull, Cog, BookOpen, Menu } from 'lucide-react'
import { Sheet } from '../components/ui'
const NAV = [
  { to: '/', name: 'Racik', icon: FlaskConical }, { to: '/team', name: 'Tim', icon: Users }, { to: '/perks', name: 'Perk', icon: Layers }, { to: '/killers', name: 'Killer', icon: Skull },
  { to: '/check', name: 'Build Check', icon: ClipboardCheck }, { to: '/dashboard', name: 'Dashboard', icon: Home },
  { to: '/mechanics', name: 'Mekanik', icon: Cog }, { to: '/sources', name: 'Sumber Data', icon: BookOpen },
]
export function AppLayout() {
  const [more, setMore] = useState(false), { pathname } = useLocation()
  const lab = pathname === '/' || pathname === '/lab'
  useEffect(() => { setMore(false); window.scrollTo(0, 0) }, [pathname])
  const link = (n: (typeof NAV)[number], cls: string) => <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => `${cls} ${isActive || (n.to === '/' && pathname === '/lab') ? 'active' : ''}`}><n.icon size={22} aria-hidden /><span>{n.name}</span></NavLink>
  return (
    <div className="min-h-dvh lg:pl-52">
      <aside className="fixed inset-y-0 left-0 hidden w-52 flex-col gap-2 border-r border-line bg-[#0d0b0cf2] p-3 lg:flex">
        <div className="mb-3 px-3 py-2 font-display text-2xl text-white">VD <span className="text-accent-soft">Deck</span></div>
        <nav className="flex flex-col gap-1">{NAV.map(n => link(n, 'side'))}</nav>
      </aside>
      <main className="mx-auto max-w-[1600px] px-[max(1rem,env(safe-area-inset-left))] pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))] lg:p-6">
        <Outlet />
        <footer className={`mt-10 border-t border-line pt-4 text-xs text-neutral-400 ${lab ? 'max-lg:mb-60' : ''}`}>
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
