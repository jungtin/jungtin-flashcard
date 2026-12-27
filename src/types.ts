/* The shapes of the documents stored in Firestore */
export interface Course {
  id: string
  name: string
  description: string
  /* GIPHY id of the cover. Courses without one show a plain colour. */
  gifId?: string
}

export interface Chapter {
  id: string
  name: string
  prevRefId: string | null
  nextRefId: string | null
}

/* Part of speech, plus phrases */
export type WordForm =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'pronoun'
  | 'preposition'
  | 'conjunction'
  | 'interjection'
  | 'phrasal-verb'
  | 'phrase'

export interface Question {
  id: string
  original: string
  learning: string
  /* Other accepted words, besides `learning`. Older documents don't have the field */
  alternatives?: string[]
  /* Required for new questions. Older documents don't have the field */
  wordForm?: WordForm
  /* An example sentence, shown as "Example". Left out when there is none */
  phrase?: string
}

/* A question in a practice, which can mix several chapters */
export interface PracticeQuestion extends Question {
  /* Only kept in memory, for the star. Saved records name their course themselves */
  courseId: string
  chapterId: string
}

/* A starred word. The id is the question's, and `createdAt` is milliseconds since 1970 */
export interface FavoriteWord {
  id: string
  /* A question can only be found through its course and chapter */
  courseId: string
  chapterId: string
  createdAt: number
}

/* What the Favorites page shows beside a favorite */
export interface FavoriteDetails {
  question: Question
  courseName: string
  chapterName: string
}

export interface PracticeSettings {
  /* Correct answers needed per word */
  matchCount: number
  secondsPerWord: number
  /* Show the learning word and answer with the original */
  reversed: boolean
}

export interface PracticeWord {
  questionId: string
  chapterId: string
  /* Copied, so that history survives when a question is edited or deleted */
  original: string
  wordForm?: WordForm
  seen: number /* times graded, including timeouts and skips */
  correct: number
  wrongAnswers: string[] /* as typed; '' for an empty timeout or a skip */
}

/* A finished practice. Times are milliseconds since 1970 */
export interface PracticeResult {
  startedAt: number
  finishedAt: number
  durationMs: number
  settings: PracticeSettings
  words: PracticeWord[]
}

/* A saved practice. `chapterId` is null when practising incorrect words or favorites */
export interface PracticeRecord extends PracticeResult {
  id: string
  /* null when practising favorites, which can come from several courses */
  courseId: string | null
  chapterId: string | null
}

/* The words of a course that a user still gets wrong, by question id. The counts are halved
   at every practice of the word, so they are not whole numbers */
export type IncorrectWordMap = Record<string, { chapterId: string; seen: number; correct: number }>

/* A question while it is being typed: `learning` and `alternatives` as one list */
export interface QuestionDraft {
  original: string
  targets: string[]
  wordForm?: WordForm /* not chosen yet */
  phrase?: string
  /* Pasted text after the last column of the bulk add. It must be dropped before saving */
  extra?: string
}

/* The signed-in Google account */
export interface AuthUser {
  id: string
  name: string
}

/* The id is the document's name, so it is not part of the data we write */
export type CourseData = Omit<Course, 'id'>
export type ChapterData = Omit<Chapter, 'id'>
export type QuestionData = Omit<Question, 'id'>

export type ChapterLinks = Pick<Chapter, 'prevRefId' | 'nextRefId'>
export type ChapterPatches = Record<string, Partial<ChapterLinks>>

export interface ChapterChanges {
  create?: Chapter
  patches?: ChapterPatches
  removeId?: string
}
