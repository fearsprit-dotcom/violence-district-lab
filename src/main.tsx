import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Route, Routes, Navigate } from 'react-router-dom'
import './styles/index.css'
import { AppLayout } from './layouts/AppLayout'
import { Dashboard } from './pages/Dashboard'
import { Perks } from './pages/Perks'
import { BuildLab } from './pages/BuildLab'
import { BuildCheck } from './pages/BuildCheck'
import { Killers } from './pages/Killers'
import { Team } from './pages/Team'
import { Mechanics } from './pages/Mechanics'
import { DataSources } from './pages/DataSources'
import { warmOffline } from './services/data'

warmOffline()
createRoot(document.getElementById('root')!).render(
  <StrictMode><HashRouter><Routes><Route element={<AppLayout />}>
    <Route path="/" element={<BuildLab />} />
    <Route path="/dashboard" element={<Dashboard />} />
    <Route path="/perks" element={<Perks />} />
    <Route path="/team" element={<Team />} />
    <Route path="/lab" element={<BuildLab />} />
    <Route path="/check" element={<BuildCheck />} />
    <Route path="/killers" element={<Killers />} />
    <Route path="/mechanics" element={<Mechanics />} />
    <Route path="/sources" element={<DataSources />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Route></Routes></HashRouter></StrictMode>,
)
