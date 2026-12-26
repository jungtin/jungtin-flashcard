export interface CaretBox {
  /* width of the text before the cursor, in the input's font */
  textWidth: number
  /* border box width of the input */
  width: number
  borderLeft: number
  borderRight: number
  paddingLeft: number
  paddingRight: number
  scrollLeft: number
}

/* Where the text cursor is, in pixels from the left edge of the input. Never outside its text area */
export function caretX(box: CaretBox) {
  const start = box.borderLeft + box.paddingLeft
  const end = box.width - box.borderRight - box.paddingRight
  return Math.min(Math.max(start + box.textWidth - box.scrollLeft, start), end)
}
