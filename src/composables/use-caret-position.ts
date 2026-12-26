import { onBeforeUnmount, ref, watch } from 'vue'
import { caretX } from '@/utils/caret'

const EVENTS = ['input', 'keydown', 'keyup', 'pointerup', 'select', 'scroll', 'compositionupdate', 'compositionend']

/* Follows the text cursor of an input. `x` counts from its left edge, `focused` says whether there is a cursor.
   `value` covers changes made by code, which fire no event. */
export function useCaretPosition(input: () => HTMLInputElement | undefined, value: () => string) {
  const x = ref(0)
  const focused = ref(false)
  const context = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d')
  let frame = 0

  function measure() {
    frame = 0
    const element = input()
    if (!element || !context) return
    const style = getComputedStyle(element)
    context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    context.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing
    const end = element.selectionDirection === 'backward' ? element.selectionStart : element.selectionEnd
    x.value = caretX({
      /* the element's own value, which is ahead of the model while an input method composes */
      textWidth: context.measureText(element.value.slice(0, end ?? element.value.length)).width,
      width: element.offsetWidth,
      borderLeft: parseFloat(style.borderLeftWidth),
      borderRight: parseFloat(style.borderRightWidth),
      paddingLeft: parseFloat(style.paddingLeft),
      paddingRight: parseFloat(style.paddingRight),
      scrollLeft: element.scrollLeft,
    })
  }

  /* measured in the next frame, when the browser has moved the cursor and scrolled */
  function update() {
    frame ||= requestAnimationFrame(measure)
  }

  function onFocusChange(event: Event) {
    focused.value = event.type === 'focus'
    update()
  }

  watch(
    input,
    (element, _, onCleanup) => {
      if (!element) return
      focused.value = document.activeElement === element
      for (const name of EVENTS) element.addEventListener(name, update)
      element.addEventListener('focus', onFocusChange)
      element.addEventListener('blur', onFocusChange)
      /* fires while the mouse drags or an arrow key is held */
      document.addEventListener('selectionchange', update)
      window.addEventListener('resize', update)
      update()
      onCleanup(() => {
        for (const name of EVENTS) element.removeEventListener(name, update)
        element.removeEventListener('focus', onFocusChange)
        element.removeEventListener('blur', onFocusChange)
        document.removeEventListener('selectionchange', update)
        window.removeEventListener('resize', update)
        focused.value = false
      })
    },
    { flush: 'post' },
  )
  watch(value, update, { flush: 'post' })
  onBeforeUnmount(() => cancelAnimationFrame(frame))

  return { x, focused }
}
