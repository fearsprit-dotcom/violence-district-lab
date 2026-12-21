# vd-deck-roblox

VD Deck: Violence District Perk Intelligence & Build Analyzer. Situs penggemar tidak resmi.

## Menjalankan
    npm ci
    npm run dev       # pengembangan
    npm run build     # hasil di dist/
    npm run preview   # http://localhost:4173/vd-deck-roblox/

## Struktur
- `data-source/` data Task 1 dan Task 2 (ubah di sini); `scripts/build-data.mjs` menyusun `public/data/`.
- `src/` pages, components, layouts, hooks, services, types, utils, styles.
- `docs/` analisis dan spesifikasi.

## Deploy (belum dilakukan)
Unggah ke repository `vd-deck-roblox`, lalu Settings → Pages → Source: GitHub Actions.
Alamat: `https://USERNAME.github.io/vd-deck-roblox/`. Perlu diketahui: workflow berjalan otomatis setiap push ke `main`.

Data wiki: Violence District Wiki (Fandom), CC BY-SA. Belum diuji di dalam game.
