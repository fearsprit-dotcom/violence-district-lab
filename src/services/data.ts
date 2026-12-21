const cache = new Map<string, Promise<unknown>>()
export function load<T>(name: string): Promise<T> {
  if (!cache.has(name)) {
    const p = fetch(`${import.meta.env.BASE_URL}data/${name}.json`, { cache: 'no-cache' })
      .then(r => { if (!r.ok) throw new Error(`${name}: ${r.status}`); return r.json() })
    p.catch(() => cache.delete(name))
    cache.set(name, p)
  }
  return cache.get(name) as Promise<T>
}
// Isi cache offline setelah service worker aktif.
export const warmOffline = () => navigator.serviceWorker?.ready.then(() => {
  const go = () => ['perks', 'rules', 'killers', 'mechanics', 'sources'].forEach(n => fetch(`${import.meta.env.BASE_URL}data/${n}.json`).catch(() => {}))
  if (navigator.serviceWorker.controller) go()
  else navigator.serviceWorker.addEventListener('controllerchange', go, { once: true })
})
