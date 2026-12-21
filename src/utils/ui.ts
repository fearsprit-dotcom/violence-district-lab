export const CATEGORY: Record<string, string> = {
  information: 'Informasi', generator_control: 'Kontrol generator', stealth: 'Stealth', repair: 'Repair', healing: 'Healing',
  self_recovery: 'Pemulihan diri', chase_speed: 'Speed chase', escape_speed: 'Speed kabur', endgame: 'Endgame', vault: 'Vault',
  chase_control: 'Kontrol chase', anti_heal: 'Anti-heal', team_speed: 'Speed tim', team_buff: 'Buff tim',
  repair_slowdown: 'Perlambat repair', one_shot: 'One shot', anti_stun: 'Anti-stun', anti_speed: 'Anti-speed', rescue: 'Rescue',
  status_recovery: 'Pemulihan status', anti_tunnel: 'Anti-tunnel', killer_control: 'Kontrol Killer', pallet: 'Pallet',
  map_control: 'Kontrol map', hook_speed: 'Speed hook', destruction: 'Penghancuran', chase_range: 'Jangkauan chase',
}
export const label = (c: string) => CATEGORY[c] ?? c.replace(/_/g, ' ')
export const show = (v: unknown): string => v == null ? 'tidak diketahui' : Array.isArray(v) ? v.join(' / ')
  : typeof v === 'object' ? Object.entries(v as object).map(([k, x]) => `${k.replace(/_/g, ' ')}: ${show(x)}`).join(' · ') : String(v)
