# VD Deck - Spesifikasi Proyek (diperbarui 21 Des 2026)

## Identitas
- Proyek: VD Deck Roblox | Repository: `vd-deck-roblox` | Judul website: VD Deck
- Deskripsi: Violence District Perk Intelligence & Build Analyzer.
- Alamat: https://USERNAME.github.io/vd-deck-roblox/ (username belum diketahui)

## Perangkat
iPhone iOS Safari, Android Chrome, laptop Windows, desktop. Mobile-first; tiap ukuran punya layout sendiri.
- Desktop: sidebar kiri, konten luas, grid perk, tiga slot Build Lab terlihat bersamaan, search mudah dijangkau.
- Mobile: bottom navigation, slot vertikal, pemilih perk mudah disentuh, filter berupa drawer/modal yang mudah ditutup,
  tanpa tabel horizontal, tanpa horizontal overflow, informasi penting tidak terpotong, area sentuh cukup besar, nyaman satu tangan.

## iOS Safari
viewport-fit=cover; env(safe-area-inset-top/bottom); elemen fixed tidak tertutup keyboard; input tidak memicu zoom;
uji scrolling; share URL berfungsi; tanpa fitur eksperimental.

## PWA
manifest.webmanifest, ikon, theme color, standalone, service worker, offline fallback (halaman utama dan aset statis).
Cache tidak boleh menahan database perk lama. Sertakan petunjuk "Add to Home Screen". Jangan klaim ada di App Store.

## Performa
Ringan; JSON dimuat saat diperlukan; tanpa library berat; tanpa autoplay video; gambar dioptimalkan; tanpa layout shift.

## GitHub Pages
Semua path relatif terhadap base `/vd-deck-roblox/`; jangan `/assets/...`.

## Pengujian akhir
390x844, 430x932, 768x1024, 1366x768, 1920x1080. Tanpa iPhone fisik: uji responsive di browser dan
nyatakan bahwa Safari iOS asli belum diuji.

## Usulan teknis Claude (belum disetujui)
- HTML/CSS/JS tanpa framework dan tanpa proses build.
- Routing hash (`#/build?p=ID1,ID2,ID3`) agar link yang dibagikan tidak 404 di GitHub Pages.
- Service worker: JSON perk network-first, cache hanya cadangan offline.
- Font input minimal 16px (mencegah zoom iOS).
- Sidebar mulai lebar 1024px; di bawahnya bottom navigation (termasuk tablet 768px).
- Kombinasi tanpa aturan ditampilkan "Belum ada data", bukan "Netral".
- Footer: situs penggemar tidak resmi, tidak berafiliasi dengan Roblox atau pembuat game; cantumkan sumber wiki.
