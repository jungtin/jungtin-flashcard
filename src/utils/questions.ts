import type { QuestionData, QuestionDraft, WordForm } from '@/types'

/* The most words one question can accept, `learning` included */
export const MAX_TARGETS = 5

/* The bulk add reads a line as: original, one column per learning word, then the phrase */
const PHRASE_COLUMN = MAX_TARGETS + 1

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
  extra,
}: QuestionDraft): 'missing' | 'tooMany' | 'duplicate' | 'extraColumns' | 'noWordForm' | null {
  const count = cleanTargets(targets).length
  if (!original.trim() || !count) return 'missing'
  if (count > MAX_TARGETS) return 'tooMany'
  if (duplicateTargets(targets).size) return 'duplicate'
  if (extra) return 'extraColumns'
  return wordForm ? null : 'noWordForm'
}

/* Firestore rejects `undefined`, so a question without a word form or a phrase doesn't get the field */
export function toQuestion({ original, targets, wordForm, phrase }: QuestionDraft): QuestionData {
  const [learning = '', ...alternatives] = cleanTargets(targets)
  const example = phrase?.trim()
  return {
    original: original.trim(),
    learning,
    alternatives,
    ...(wordForm && { wordForm }),
    ...(example && { phrase: example }),
  }
}

/*
 * One question per line, as copied from a spreadsheet: column A is the original, B to F the learning
 * words and G the phrase. Empty columns keep their place. Lines with anything after G are kept, so
 * the user can see and fix them.
 */
export function parseBulk(text: string): QuestionDraft[] {
  return text.split('\n').flatMap((line) => {
    const cells = line.split('\t').map((cell) => cell.trim())
    const original = cells[0] ?? ''
    const targets = cleanTargets(cells.slice(1, PHRASE_COLUMN))
    const phrase = cells[PHRASE_COLUMN]
    const extra = cells.slice(PHRASE_COLUMN + 1).filter(Boolean).join(' | ')
    if (!original || !(targets.length || phrase || extra)) return []
    return [
      {
        original,
        targets: targets.length ? targets : [''],
        ...(phrase && { phrase }),
        ...(extra && { extra }),
      },
    ]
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
