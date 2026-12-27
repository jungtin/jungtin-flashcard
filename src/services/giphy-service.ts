/* GIPHY only allows requests from the browser and forbids storing its media URLs.
   So a course keeps the GIF's id, and the URL is looked up each time the app loads. */
const endpoint = 'https://api.giphy.com/v1/gifs'
const maxKeywordLength = 50
const maxIdsPerRequest = 100
const choices = 10

interface Gif {
  id: string
  images: { downsized_still?: { url: string }; original_still?: { url: string } }
}

async function request<T = Gif[]>(path: string, params: Record<string, string>) {
  const query = new URLSearchParams({ api_key: import.meta.env.VITE_GIPHY_API_KEY, rating: 'g', ...params })
  const response = await fetch(`${endpoint}${path}?${query}`, { signal: AbortSignal.timeout(5000) })
  if (!response.ok) throw new Error(`GIPHY answered ${response.status}`)
  const { data } = (await response.json()) as { data: T }
  return data
}

/* Covers are optional: without a key the app works as before */
const isEnabled = () => !!import.meta.env.VITE_GIPHY_API_KEY

/* A random pick from the best matches, so similar names don't all get the same picture */
export async function findGifId(keyword: string): Promise<string | null> {
  const q = keyword.trim().slice(0, maxKeywordLength)
  if (!isEnabled() || !q) return null
  const gifs = await request('/search', { q, limit: String(choices) })
  return gifs[Math.floor(Math.random() * gifs.length)]?.id ?? null
}

/* Another picture than `currentId`, from GIPHY's random GIF. A long name often matches nothing,
   so the second try leaves the keyword out. GIPHY answers an empty list when it has none */
export async function findRandomGifId(keyword: string, currentId?: string): Promise<string | null> {
  if (!isEnabled()) return null
  for (const tag of [keyword.trim().slice(0, maxKeywordLength), '']) {
    const gif = await request<Gif | []>('/random', tag ? { tag } : {})
    if (!Array.isArray(gif) && gif.id !== currentId) return gif.id
  }
  return null
}

/* Returns the still (not animated) picture of each GIF, by GIF id */
export async function fetchStillUrls(ids: string[]): Promise<Record<string, string>> {
  const urls: Record<string, string> = {}
  if (!isEnabled()) return urls
  for (let start = 0; start < ids.length; start += maxIdsPerRequest) {
    const gifs = await request('', { ids: ids.slice(start, start + maxIdsPerRequest).join(',') })
    for (const { id, images } of gifs) {
      const still = images.downsized_still ?? images.original_still
      if (still?.url) urls[id] = still.url
    }
  }
  return urls
}
