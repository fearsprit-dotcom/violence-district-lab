export type Side = 'Survivor' | 'Killer'
export interface Perk {
  id: string; name: string; image: string | null; side: Side; owner: string | null; group: string; description: string
  official: string | null; category: string; secondary: string[]; tags: string[]; activation: string | null
  levels: (Record<string, unknown> | null)[]; cooldown: unknown; duration: unknown; limitations: string | null
  status: string[]; reliability: 'rendah' | 'sedang' | 'tinggi'; evidence: string; note: string | null; url: string; checked: string
}
export type RelType = 'SYNERGY' | 'COMPLEMENT' | 'CONFLICT' | 'CONDITIONAL' | 'UNKNOWN' | 'NEUTRAL'
export interface Rule {
  rule_id: string; perk_a_id: string; perk_b_id: string; relationship_type: RelType; explanation_indonesian: string
  mechanical_reason: string; activation_condition: string | null; evidence: string[]; evidence_level: string
  confidence: string; source_urls: string[]; requires_in_game_testing: boolean
}
export interface Ability { image?: string | null; name: string; description_indonesian: string; cooldown_s: unknown; duration_s: unknown; limitations: string | null; status_effects: string[] }
export interface Killer { image: string | null; name: string; description_indonesian: string; price: string | null; base_speed: string | null; intent_radius_studs: unknown; abilities: Ability[]; unlock_perks: string[]; source_url: string }
export interface Interaction { killer: string; ability: string; perks_may_enhance: string[]; perks_may_hinder: string[]; evidence_level: string; reason: string }
export interface Status { name: string; description_indonesian: string; how_applied: string; how_removed: string; duration: string; effect_on_player: string; perks_applying: string[]; perks_removing_or_modifying: string[]; note: string | null; source_url: string }
export interface Item { image: string | null; name: string; price: string | null; rarity: string | null; description_indonesian: string; source_url: string }
export interface Sources {
  meta: { checked: string; license: string; not_found: string[] }
  conflicts: { subject: string; field: string; versions: { source: string; value: string; date: string }[] }[]
  pages: { page: string; url: string; checked: boolean }[]
  builds: { source: string; name: string; perks: string[] }[]
}
export interface Data { perks: Perk[]; rules: Rule[] }
