import { computed, ref, shallowRef } from 'vue'
import { cardOf, gradeWord, isAccepted, isComplete, progressOf, toPracticeWord } from '@/utils/practice'
import { pickNext } from '@/utils/questions'
import type { PracticeQuestion, PracticeResult, PracticeSettings, PracticeWord } from '@/types'

/* How long the answer of a timed out word stays on screen */
export const REVEAL_MS = 2000
/* Longer for a word with a phrase, to leave time to read it */
export const PHRASE_REVEAL_MS = 4000
/* An Enter pressed to answer can arrive just after the time ran out. It must not skip the answer */
export const ENTER_GUARD_MS = 300
const TICK_MS = 100

/* All the logic of a practice; the component only renders it.
   `readAnswer` gives the text in the input, which can be ahead of `answer` while an input method composes. */
export function usePractice({ readAnswer }: { readAnswer?: () => string } = {}) {
  const settings = shallowRef<PracticeSettings | null>(null)
  const questions = shallowRef<PracticeQuestion[]>([])
  const words = shallowRef<PracticeWord[]>([])
  const result = shallowRef<PracticeResult | null>(null)
  const currentId = ref<string | null>(null)
  const answer = ref('')
  const isCorrect = ref<boolean | null>(null)
  const timedOut = ref(false)
  /* Correct answers in a row */
  const streak = ref(0)
  const startedAt = ref(0)
  const now = ref(0)
  /* When the word times out or, after a timeout, when the next word appears */
  const deadline = ref<number | null>(null)
  /* What was left of the countdown when the word was graded */
  const frozenMs = ref(0)
  let timedOutAt = 0
  let ticker: ReturnType<typeof setInterval> | undefined

  const remaining = computed(() => {
    const matchCount = settings.value?.matchCount ?? 0
    return words.value.flatMap((word, index) =>
      isComplete(word, matchCount) ? [] : [{ ...questions.value[index]!, answeredNumber: word.correct }],
    )
  })
  const progress = computed(() => progressOf(words.value, settings.value?.matchCount ?? 0))

  /* The last answered card stays visible even after it is completed */
  const current = computed(() => questions.value.find(({ id }) => id === currentId.value) ?? null)
  const card = computed(() =>
    current.value && settings.value ? cardOf(current.value, settings.value.reversed) : null,
  )

  const secondsLeft = computed(() => {
    const left = isCorrect.value === null && deadline.value !== null ? deadline.value - now.value : frozenMs.value
    return Math.max(0, Math.ceil(left / 1000))
  })
  const elapsedMs = computed(() => (result.value ? result.value.durationMs : now.value - startedAt.value))

  function stop() {
    clearInterval(ticker)
    ticker = undefined
  }

  function next() {
    now.value = Date.now()
    currentId.value = pickNext(remaining.value, currentId.value)?.id ?? null
    answer.value = ''
    isCorrect.value = null
    timedOut.value = false
    if (currentId.value === null || !settings.value) {
      deadline.value = null
      stop()
      return
    }
    deadline.value = now.value + settings.value.secondsPerWord * 1000
  }

  /* The only place a word is graded, and only once per card */
  function grade(typed: string, correct: boolean) {
    if (isCorrect.value !== null || !settings.value) return
    now.value = Date.now()
    frozenMs.value = Math.max(0, (deadline.value ?? now.value) - now.value)
    deadline.value = null
    isCorrect.value = correct
    streak.value = correct ? streak.value + 1 : 0
    words.value = words.value.map((word) =>
      word.questionId === currentId.value ? gradeWord(word, typed, correct) : word,
    )
    if (!remaining.value.length) {
      result.value = {
        startedAt: startedAt.value,
        finishedAt: now.value,
        durationMs: now.value - startedAt.value,
        settings: settings.value,
        words: words.value,
      }
    }
  }

  const check = (typed: string) => grade(typed, !!card.value && isAccepted(typed, card.value.answers))

  function expire() {
    const typed = readAnswer?.() ?? answer.value
    answer.value = typed
    check(typed)
    timedOut.value = true
    timedOutAt = now.value
    deadline.value = now.value + (card.value?.phrase ? PHRASE_REVEAL_MS : REVEAL_MS)
  }

  function tick() {
    now.value = Date.now()
    if (deadline.value === null || now.value < deadline.value) return
    if (isCorrect.value === null) expire()
    else next()
  }

  function start(list: PracticeQuestion[], chosen: PracticeSettings) {
    stop()
    /* copies, so that changes in the database don't reach a running practice */
    questions.value = list.map((question) => ({ ...question }))
    words.value = questions.value.map(toPracticeWord)
    settings.value = { ...chosen }
    result.value = null
    currentId.value = null
    streak.value = 0
    startedAt.value = Date.now()
    ticker = setInterval(tick, TICK_MS)
    next()
  }

  /* Enter: answers, or goes to the next word */
  function submit() {
    if (!card.value) return
    if (isCorrect.value === null) return check(answer.value)
    if (timedOut.value && Date.now() - timedOutAt < ENTER_GUARD_MS) return
    next()
  }

  /* Esc: gives up on the word, which counts as incorrect */
  function skip() {
    if (card.value) grade('', false)
  }

  return {
    answer,
    card,
    current,
    elapsedMs,
    isCorrect,
    progress,
    remaining,
    result,
    secondsLeft,
    settings,
    skip,
    start,
    stop,
    streak,
    submit,
    timedOut,
  }
}
