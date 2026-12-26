import type { QuestionData, QuestionDraft, WordForm } from '@/types'

/* The most words one question can accept, `learning` included */
export const MAX_TARGETS = 5

/* In the order the user picks from */
export const WORD_FORMS: readonly WordForm[] = [
  'noun',
  'verb',
  'adjective',
  'adverb',
  'pronoun',
  'preposition',
  'conjunction',
  'interjection',
  'phrasal-verb',
  'phrase',
]

export const targetsOf = ({ learning, alternatives = [] }: Omit<QuestionData, 'original'>) => [
  learning,
  ...alternatives,
]

export const cleanTargets = (targets: string[]) => targets.map((target) => target.trim()).filter(Boolean)

/* Positions of the words already typed earlier in the list. Letter case doesn't make a word new */
export function duplicateTargets(targets: string[]): Set<number> {
  const seen = new Set<string>()
  const repeated = new Set<number>()
  targets.forEach((target, index) => {
    const word = target.trim().normalize().toLowerCase()
    if (seen.has(word)) repeated.add(index)
    else if (word) seen.add(word)
  })
  return repeated
}

export function draftError({
  original,
  targets,
  wordForm,
}: QuestionDraft): 'missing' | 'tooMany' | 'duplicate' | 'noWordForm' | null {
  const count = cleanTargets(targets).length
  if (!original.trim() || !count) return 'missing'
  if (count > MAX_TARGETS) return 'tooMany'
  if (duplicateTargets(targets).size) return 'duplicate'
  return wordForm ? null : 'noWordForm'
}

/* Firestore rejects `undefined`, so a question without a word form doesn't get the field */
export function toQuestion({ original, targets, wordForm }: QuestionDraft): QuestionData {
  const [learning = '', ...alternatives] = cleanTargets(targets)
  return { original: original.trim(), learning, alternatives, ...(wordForm && { wordForm }) }
}

/*
 * One question per line: "original<TAB>learning<TAB>another learning...", as copied from a spreadsheet.
 * Lines with too many words are kept, so the user can see and fix them.
 */
export function parseBulk(text: string): QuestionDraft[] {
  return text.split('\n').flatMap((line) => {
    const [original = '', ...cells] = line.split('\t').map((cell) => cell.trim())
    const targets = cleanTargets(cells)
    return original && targets.length ? [{ original, targets }] : []
  })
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
