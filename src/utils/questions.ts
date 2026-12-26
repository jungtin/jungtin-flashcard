import type { QuestionData, QuestionDraft } from '@/types'

/* The most words one question can accept, `learning` included */
export const MAX_TARGETS = 5

export const targetsOf = ({ learning, alternatives = [] }: Omit<QuestionData, 'original'>) => [
  learning,
  ...alternatives,
]

export const cleanTargets = (targets: string[]) => targets.map((target) => target.trim()).filter(Boolean)

export function draftError({ original, targets }: QuestionDraft): 'missing' | 'tooMany' | null {
  const count = cleanTargets(targets).length
  if (!original.trim() || !count) return 'missing'
  return count > MAX_TARGETS ? 'tooMany' : null
}

export function toQuestion({ original, targets }: QuestionDraft): QuestionData {
  const [learning = '', ...alternatives] = cleanTargets(targets)
  return { original: original.trim(), learning, alternatives }
}

/* One question per line: "original<TAB>learning", as copied from a spreadsheet */
export function parseBulk(text: string): QuestionData[] {
  return text
    .split('\n')
    .map((line) => line.split('\t').map((cell) => cell.trim()))
    .flatMap(([original, learning]) => (original && learning ? [{ original, learning }] : []))
}

/* A random question, avoiding the current one when there is another choice */
export function pickNext<T extends { id: string | number }>(
  questions: T[],
  currentId: T['id'] | null,
  random: () => number = Math.random,
): T | null {
  const others = questions.filter((question) => question.id !== currentId)
  const pool = others.length ? others : questions
  return pool[Math.floor(random() * pool.length)] ?? null
}
