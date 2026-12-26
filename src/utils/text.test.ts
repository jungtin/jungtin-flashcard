import { describe, expect, it } from 'vitest'
import { normalizeText } from '@/utils/text'

describe('normalizeText', () => {
  it('trims and lowercases', () => expect(normalizeText('  Hello World ')).toBe('hello world'))

  it('removes Latin accents, also when a letter has several', () => {
    expect(normalizeText('Bạn')).toBe('ban')
    expect(normalizeText('TIẾNG VIỆT')).toBe('tieng viet')
    expect(normalizeText('Café İzmir')).toBe('cafe izmir')
  })

  it('turns đ into d', () => expect(normalizeText('Đàm đạo')).toBe('dam dao'))

  it('treats composed and decomposed text the same', () => {
    expect(normalizeText('ế'.normalize('NFD'))).toBe('e')
    expect(normalizeText('が'.normalize('NFD'))).toBe('が'.normalize('NFC'))
  })

  it('keeps the marks of Japanese letters', () => {
    expect(normalizeText('が')).toBe('が'.normalize('NFC'))
    expect(normalizeText('が')).not.toBe(normalizeText('か'))
    expect(normalizeText('パン é')).toBe('パン e')
  })
})
