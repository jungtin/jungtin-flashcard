import { describe, expect, it } from 'vitest'
import { caretX } from '@/utils/caret'

const box = {
  textWidth: 0,
  width: 300,
  borderLeft: 1,
  borderRight: 1,
  paddingLeft: 10,
  paddingRight: 10,
  scrollLeft: 0,
}

describe('caretX', () => {
  it('starts after the border and padding', () => {
    expect(caretX(box)).toBe(11)
  })

  it('follows the text before the cursor', () => {
    expect(caretX({ ...box, textWidth: 100 })).toBe(111)
  })

  it('takes the scroll offset of a long answer into account', () => {
    expect(caretX({ ...box, textWidth: 500, scrollLeft: 300 })).toBe(211)
  })

  it('stays inside the text area', () => {
    expect(caretX({ ...box, textWidth: 1000 })).toBe(289)
    expect(caretX({ ...box, textWidth: 50, scrollLeft: 200 })).toBe(11)
  })
})
