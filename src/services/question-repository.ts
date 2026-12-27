import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDocFromServer,
  getDocsFromServer,
  onSnapshot,
  runTransaction,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import type { DocumentSnapshot, FirestoreError, Transaction, Unsubscribe } from 'firebase/firestore'
import type { Question, QuestionData } from '@/types'
import { requireChapterAt } from '@/services/chapter-repository'
import type { ChapterPlace } from '@/services/chapter-repository'
import { db } from '@/services/firebase'

const questionsRef = (courseId: string, chapterId: string) =>
  collection(db, 'courses', courseId, 'chapters', chapterId, 'questions')
const questionRef = (courseId: string, chapterId: string, questionId: string) =>
  doc(db, 'courses', courseId, 'chapters', chapterId, 'questions', questionId)
const toModel = (snapshot: DocumentSnapshot) => ({ id: snapshot.id, ...snapshot.data() }) as Question

export const watchQuestions = (
  courseId: string,
  chapterId: string,
  onData: (questions: Question[]) => void,
  onError: (error: FirestoreError) => void,
): Unsubscribe =>
  onSnapshot(questionsRef(courseId, chapterId), (snapshot) => onData(snapshot.docs.map(toModel)), onError)

/* Read from the server, so that null means removed and not merely unreachable */
export const fetchQuestion = async (courseId: string, chapterId: string, questionId: string) => {
  const snapshot = await getDocFromServer(questionRef(courseId, chapterId, questionId))
  return snapshot.exists() ? toModel(snapshot) : null
}

export const createQuestion = (courseId: string, chapterId: string, data: QuestionData) =>
  addDoc(questionsRef(courseId, chapterId), data)

/* A batch takes at most 500 writes, so long lists are saved in several batches */
export const createQuestions = async (courseId: string, chapterId: string, list: QuestionData[]) => {
  for (let start = 0; start < list.length; start += 500) {
    const batch = writeBatch(db)
    list.slice(start, start + 500).forEach((data) => batch.set(doc(questionsRef(courseId, chapterId)), data))
    await batch.commit()
  }
}

/* An empty phrase removes the field: a question without one doesn't have it */
export const updateQuestion = (
  courseId: string,
  chapterId: string,
  questionId: string,
  data: Partial<QuestionData>,
) =>
  updateDoc(questionRef(courseId, chapterId, questionId), {
    ...data,
    ...(data.phrase === '' && { phrase: deleteField() }),
  })

export const deleteQuestion = (courseId: string, chapterId: string, questionId: string) =>
  deleteDoc(questionRef(courseId, chapterId, questionId))

/* A question as it is stored, to be written again under the same id */
export interface StoredQuestion {
  id: string
  data: QuestionData
}

export const fetchStoredQuestions = async (courseId: string, chapterId: string): Promise<StoredQuestion[]> =>
  (await getDocsFromServer(questionsRef(courseId, chapterId))).docs.map((snapshot) => ({
    id: snapshot.id,
    data: snapshot.data() as QuestionData,
  }))

/* The question writes of a chapter move. A transaction takes at most 500 writes, and each one
   first checks where the chapter is, so that an outdated move changes nothing. It also fails
   when offline, so no write is left waiting to overtake a later move */
async function inGuardedGroups<T>(items: T[], place: ChapterPlace, write: (transaction: Transaction, item: T) => void) {
  for (let start = 0; start < items.length; start += 500) {
    await runTransaction(db, async (transaction) => {
      await requireChapterAt(transaction, place)
      items.slice(start, start + 500).forEach((item) => write(transaction, item))
    })
  }
}

/* Replaces whole documents, so a field removed since an earlier copy doesn't stay */
export const copyQuestions = (courseId: string, questions: StoredQuestion[], place: ChapterPlace) =>
  inGuardedGroups(questions, place, (transaction, { id, data }) =>
    transaction.set(questionRef(courseId, place.chapterId, id), data),
  )

export const deleteQuestions = (courseId: string, questionIds: string[], place: ChapterPlace) =>
  inGuardedGroups(questionIds, place, (transaction, id) =>
    transaction.delete(questionRef(courseId, place.chapterId, id)),
  )
