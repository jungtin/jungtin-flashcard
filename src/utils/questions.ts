import type { QuestionData } from '@/types'

/* One question per line: "original<TAB>learning", as copied from a spreadsheet */
export function parseBulk(text: string): QuestionData[] {
  return text
    .split('\n')
    .map((line) => line.split('\t').map((cell) => cell.trim()))
    .flatMap(([original, learning]) => (original && learning ? [{ original, learning }] : []))
}

export const targetsOf = ({ learning, alternatives = [] }: Omit<QuestionData, 'original'>) => [
  learning,
  ...alternatives,
]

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
