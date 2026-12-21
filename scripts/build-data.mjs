// Menyusun public/data/*.json dari data Task 1 dan Task 2 (data-source/). Tidak mengubah sumber.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
const read = f => JSON.parse(readFileSync(`data-source/${f}.json`, 'utf8'))
const write = (f, v) => writeFileSync(`public/data/${f}.json`, JSON.stringify(v))
mkdirSync('public/data', { recursive: true })
const main = read('violence_district_data')
// Nama file gambar wiki; hanya dipakai jika filenya ada di public/images.
const images = read('images')
// Gambar disimpan sebagai WebP; images.json tetap mencatat nama asli di wiki.
const art = n => {
  const w = n?.replace(/\.(png|jpe?g)$/i, '.webp')
  return w && existsSync(`public/images/${w}`) ? w : null
}
const byId = new Map(main.perks.map(p => [p.perk_id, p]))
write('perks', read('perk_categories').map(c => {
  const p = byId.get(c.perk_id)
  return { id: c.perk_id, name: c.name, image: art(images.perks[c.perk_id]), side: c.side, owner: p.character_requirement, group: p.group,
    description: p.description_indonesian, official: c.official_wiki_category, category: c.primary_category,
    secondary: c.secondary_categories, tags: c.mechanic_tags, activation: c.activation_conditions,
    levels: [p.level_1, p.level_2, p.level_3], cooldown: p.cooldown, duration: p.duration,
    limitations: c.limitations, status: c.status_effects, reliability: c.activation_reliability,
    evidence: c.evidence_level, note: c.evidence_note, url: c.source_url, checked: p.last_checked }
}))
write('rules', ['synergy_rules', 'conflict_rules', 'conditional_rules'].flatMap(read))
write('killers', { killers: main.killers.map(k => ({ ...k, image: art(images.killers[k.name]),
  abilities: k.abilities.map(a => ({ ...a, image: art(images.skills[`${k.name}|${a.name}`]) })) })), interactions: read('killer_ability_interactions') })
write('mechanics', { statuses: read('status_effects'), items: main.items.map(i => ({ ...i, image: art(images.items[i.name]) })), rules: main.meta.rules })
write('sources', { meta: main.meta, conflicts: read('source_conflicts'), pages: main.page_audit, builds: main.wiki_builds })
