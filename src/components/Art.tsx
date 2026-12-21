import { useState } from 'react'
import { Glyph } from './ui'
/** Gambar dari wiki (public/images). Jika file belum ada, tampilkan ikon kategori. */
export function Art({ image, category, size = 72, alt = '', red }: { image?: string | null; category: string; size?: number; alt?: string; red?: boolean }) {
  const [failed, setFailed] = useState<string>()
  if (!image || failed === image) return <Glyph category={category} size={Math.round(size / 2.4)} />
  return <img className={red ? 'art art-red' : 'art'} src={`${import.meta.env.BASE_URL}images/${encodeURIComponent(image)}`} width={size} height={size} alt={alt} loading="lazy" onError={() => setFailed(image)} />
}
