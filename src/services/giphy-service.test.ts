import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchStillUrls, findGifId, findRandomGifId } from '@/services/giphy-service'

const fetchMock = vi.fn()
const answer = (data: unknown) => fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ data })))
const requestedUrl = () => new URL(String(fetchMock.mock.calls[0]?.[0]))

beforeEach(() => {
  vi.stubEnv('VITE_GIPHY_API_KEY', 'test-key')
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  fetchMock.mockReset()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('findGifId', () => {
  it('searches by keyword and returns one of the results', async () => {
    answer([{ id: 'a', images: {} }, { id: 'b', images: {} }])
    expect(['a', 'b']).toContain(await findGifId(' Tiếng Nhật '))
    expect(requestedUrl().pathname).toBe('/v1/gifs/search')
    expect(requestedUrl().searchParams.get('q')).toBe('Tiếng Nhật')
  })

  it('shortens the keyword to the 50 characters GIPHY accepts', async () => {
    answer([])
    await findGifId('x'.repeat(80))
    expect(requestedUrl().searchParams.get('q')).toHaveLength(50)
  })

  it('returns null when nothing matches', async () => {
    answer([])
    expect(await findGifId('nothing')).toBeNull()
  })

  it('sends no request without an API key', async () => {
    vi.stubEnv('VITE_GIPHY_API_KEY', '')
    expect(await findGifId('japanese')).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('throws when GIPHY refuses, for example over the rate limit', async () => {
    fetchMock.mockResolvedValueOnce(new Response('', { status: 429 }))
    await expect(findGifId('japanese')).rejects.toThrow('429')
  })
})

describe('findRandomGifId', () => {
  const tagOf = (call: number) => new URL(String(fetchMock.mock.calls[call]?.[0])).searchParams.get('tag')

  it('asks for a random picture about the keyword', async () => {
    answer({ id: 'b', images: {} })
    expect(await findRandomGifId(' japanese ', 'a')).toBe('b')
    expect(requestedUrl().pathname).toBe('/v1/gifs/random')
    expect(tagOf(0)).toBe('japanese')
  })

  it('asks again without the keyword when it matches nothing', async () => {
    answer([])
    answer({ id: 'b', images: {} })
    expect(await findRandomGifId('nothing')).toBe('b')
    expect(tagOf(1)).toBeNull()
  })

  it('asks again when it gets the current picture', async () => {
    answer({ id: 'a', images: {} })
    answer({ id: 'b', images: {} })
    expect(await findRandomGifId('japanese', 'a')).toBe('b')
  })

  it('returns null when neither try gives another picture', async () => {
    answer([])
    answer({ id: 'a', images: {} })
    expect(await findRandomGifId('japanese', 'a')).toBeNull()
  })
})

describe('fetchStillUrls', () => {
  it('returns the still picture of each GIF', async () => {
    answer([
      { id: 'a', images: { downsized_still: { url: 'a_s.gif' }, original_still: { url: 'big.gif' } } },
      { id: 'b', images: { original_still: { url: 'b_s.gif' } } },
      { id: 'c', images: {} },
    ])
    expect(await fetchStillUrls(['a', 'b', 'c'])).toEqual({ a: 'a_s.gif', b: 'b_s.gif' })
    expect(requestedUrl().searchParams.get('ids')).toBe('a,b,c')
  })

  it('sends no request for an empty list', async () => {
    expect(await fetchStillUrls([])).toEqual({})
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
