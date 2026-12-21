export async function share(): Promise<string> {
  const url = location.href
  try {
    if (navigator.share) { await navigator.share({ title: 'VD Deck', url }); return '' }
    await navigator.clipboard.writeText(url); return 'Link disalin.'
  } catch (e) {
    return (e as Error).name === 'AbortError' ? '' : 'Gagal. Salin alamat dari address bar.'
  }
}
