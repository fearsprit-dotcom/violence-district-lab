import type { Perk } from '../types'

const load = (src: string) => new Promise<HTMLImageElement | null>(done => {
  const img = new Image(); img.onload = () => done(img); img.onerror = () => done(null); img.src = src
})
/** Ikon Survivor diwarnai merah lewat piksel, karena ctx.filter tidak didukung Safari. */
function icon(img: HTMLImageElement, size: number, red: boolean) {
  const c = document.createElement('canvas'); c.width = c.height = size
  const x = c.getContext('2d')!, k = Math.min(size / img.width, size / img.height)
  x.drawImage(img, (size - img.width * k) / 2, (size - img.height * k) / 2, img.width * k, img.height * k)
  if (red) {
    const d = x.getImageData(0, 0, size, size), p = d.data
    for (let i = 0; i < p.length; i += 4) {
      const l = .3 * p[i] + .59 * p[i + 1] + .11 * p[i + 2]
      p[i] = Math.min(255, l * 1.5); p[i + 1] = p[i + 2] = l * .2
    }
    x.putImageData(d, 0, 0)
  }
  return c
}
/** Gambar kartu build 1080x1350 untuk dibagikan ke story atau chat. */
export async function shareCard(perks: Perk[], verdict: string, gear?: string): Promise<string> {
  await Promise.all([document.fonts.load('700 80px "Space Grotesk"'), document.fonts.load('600 40px Inter')])
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350
  const x = c.getContext('2d')!, base = import.meta.env.BASE_URL
  x.fillStyle = '#0a090a'; x.fillRect(0, 0, 1080, 1350)
  const bg = await load(`${base}splatter.jpg`)
  if (bg) { const k = Math.max(1080 / bg.width, 1350 / bg.height); x.globalAlpha = .6; x.drawImage(bg, 0, 0, bg.width * k, bg.height * k); x.globalAlpha = 1 }
  x.fillStyle = '#fff'; x.font = '700 96px "Space Grotesk"'; x.fillText('Build ' + perks[0].side, 80, 170)
  x.fillStyle = '#ff5a63'; x.font = '600 40px Inter'; x.fillText(gear ? `${gear} · ${verdict}` : verdict, 80, 240, 920)
  for (const [i, p] of perks.entries()) {
    const y = 300 + i * 300
    x.fillStyle = '#201b1e'; x.beginPath(); x.roundRect?.(60, y, 960, 270, 36); x.fill()
    const img = p.image ? await load(`${base}images/${encodeURIComponent(p.image)}`) : null
    if (img) x.drawImage(icon(img, 220, p.side === 'Survivor'), 90, y + 25)
    x.fillStyle = '#fff'; x.font = '700 58px "Space Grotesk"'; x.fillText(p.name, 350, y + 150, 640)
  }
  const site = location.host + location.pathname.replace(/\/$/, '')
  x.fillStyle = '#fff'; x.font = '700 44px "Space Grotesk"'; x.fillText('Racik punyamu di VD Deck', 80, 1250)
  x.fillStyle = '#b9aeb2'; x.font = '500 30px Inter'; x.fillText(site, 80, 1300, 920)

  const blob = await new Promise<Blob | null>(done => c.toBlob(done, 'image/png'))
  if (!blob) return 'Gambar gagal dibuat.'
  const file = new File([blob], 'vd-build.png', { type: 'image/png' })
  try {
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text: location.href }); return '' }
  } catch (e) { if ((e as Error).name === 'AbortError') return '' }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  return 'Gambar build diunduh.'
}
