# Desain Build Analyzer

Diperiksa dari wiki pada 21 Desember 2026. **Belum ada satu pun yang diuji di dalam game.**

Implementasi acuan: `tools/engine.py`, fungsi `analyze(ids)`.

## Alur
1. Validasi: 1-3 perk, tidak duplikat, satu sisi.
2. Ambil efek tiap perk dari `perk_categories.json`.
3. Periksa pasangan A-B, A-C, B-C. Tanpa aturan = NEUTRAL (bukan bukti tidak ada interaksi).
4. Cek level build: berapa perk berbagi Winded, perk dengan sumber bermasalah.
5. Cakupan: fungsi yang ada (strengths) dan fungsi inti yang tidak ada (weaknesses).
6. Keandalan aktivasi = nilai terendah dari ketiga perk.

## Label keseluruhan (diperiksa berurutan)
BERKONFLIK, BELUM DIKETAHUI, BERSYARAT, SINERGI, SALING MELENGKAPI, NETRAL.

## Skor
SYNERGY +2, COMPLEMENT +1, CONFLICT -2, lainnya 0. Bobot ini pilihan desain, **bukan** ukuran win rate. Tampilkan label dan alasan lebih menonjol daripada skor.

## Cakupan aturan saat ini
| Sisi | Kombinasi 3 perk | Semua pasangan NETRAL | BERKONFLIK | BELUM DIKETAHUI | BERSYARAT | SINERGI | SALING MELENGKAPI |
|---|---|---|---|---|---|---|---|
| Survivor | 15180 | 11852 | 1366 | 80 | 421 | 1054 | 407 |
| Killer | 13244 | 11444 | 0 | 124 | 610 | 869 | 197 |

## Kelemahan desain
- Label hanya berdasar pasangan yang punya aturan; SINERGI bisa berarti satu pasangan saja.
- Interaksi tiga arah belum dimodelkan selain Winded.
- Stacking angka tidak dihitung karena aturannya tidak diketahui.
- Item dan lawan (perk sisi seberang) belum diperhitungkan.

## Contoh keluaran
### Great Collapse + Debut Showcase + Carpenter
**SINERGI** (skor 4), keandalan aktivasi: sedang

- Great Collapse ↔ Debut Showcase: SYNERGY. Stun pallet memberi speed dan membuka aura Killer ke tim.
- Great Collapse ↔ Carpenter: SYNERGY. Carpenter menegakkan pallet lagi, memberi peluang stun baru.
- Debut Showcase ↔ Carpenter: NEUTRAL. Tidak ada interaksi yang ditemukan di teks wiki. Belum berarti terbukti tidak ada.

### Heads Up + Quick Recovery + Abrasive
**BERKONFLIK** (skor -6), keandalan aktivasi: sedang

- Heads Up ↔ Quick Recovery: CONFLICT. Keduanya memakai Winded. Setelah salah satu aktif, yang lain terkunci sampai Winded hilang.
- Heads Up ↔ Abrasive: CONFLICT. Abrasive tidak bekerja saat Winded, dan perk pasangannya memberi Winded.
- Quick Recovery ↔ Abrasive: CONFLICT. Abrasive tidak bekerja saat Winded, dan perk pasangannya memberi Winded.
- Peringatan: 2 perk berbagi Winded: Heads Up, Quick Recovery
- Peringatan: Heads Up: sumber bertentangan/ambigu (Halaman BUILDS SURV menyebut Winded 40 s; halaman Perks 50 s.)

### Containment + Touch Of Death + Murderous Acrobatics
**BERSYARAT** (skor 3), keandalan aktivasi: sedang

- Containment ↔ Touch Of Death: CONDITIONAL. Containment memblokir window yang baru kamu lewati, sehingga survivor tidak bisa memicu Touch Of Death selama 12-16 detik.
- Containment ↔ Murderous Acrobatics: SYNERGY. Keduanya bekerja pada vault window: satu vault memberi Haste dan memblokir window.
- Touch Of Death ↔ Murderous Acrobatics: COMPLEMENT. Satu vault window menandai window dan memberi Haste.

