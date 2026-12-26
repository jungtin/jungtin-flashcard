import { computed, ref, watch } from 'vue'
import { pickNext, targetsOf } from '@/utils/questions'
import type { Ref } from 'vue'
import type { Question } from '@/types'

/* All the logic of a practice session; the component only renders it */
export function usePractice(questions: Readonly<Ref<Question[]>>, { maxStack = 5 } = {}) {
  const scores = ref<Record<string, number>>({})
  const currentId = ref<string | null>(null)
  const answer = ref('')
  const isCorrect = ref<boolean | null>(null)
  const reversed = ref(false)

  const remaining = computed(() =>
    questions.value
      .map((question) => ({ ...question, answeredNumber: scores.value[question.id] ?? 0 }))
      .filter((question) => question.answeredNumber < maxStack),
  )

  /* 0 to 100: correct answers given out of all that are needed */
  const progress = computed(() => {
    const total = questions.value.length * maxStack
    const left = remaining.value.reduce((sum, question) => sum + maxStack - question.answeredNumber, 0)
    return total ? Math.round((1 - left / total) * 100) : 0
  })

  /* The last answered card stays visible even after it is completed */
  const current = computed(() => questions.value.find((question) => question.id === currentId.value))

  const card = computed(() => {
    if (!current.value) return null
    const { original, wordForm } = current.value
    const targets = targetsOf(current.value)
    return reversed.value
      ? { question: targets.join(' / '), answers: [original], wordForm }
      : { question: original, answers: targets, wordForm }
  })

  function next() {
    currentId.value = pickNext(remaining.value, currentId.value)?.id ?? null
    answer.value = ''
    isCorrect.value = null
  }

  function submit() {
    if (!card.value || currentId.value === null) return
    if (isCorrect.value !== null) return next()

    isCorrect.value = card.value.answers.some((accepted) => accepted.trim() === answer.value.trim())
    if (isCorrect.value) {
      scores.value[currentId.value] = (scores.value[currentId.value] ?? 0) + 1
    }
  }

  watch(reversed, next) /* switching direction must not reveal the answer */
  watch(questions, next, { immediate: true })

  return { answer, card, isCorrect, maxStack, next, progress, remaining, reversed, submit }
}
