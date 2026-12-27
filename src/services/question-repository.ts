import { addDoc, collection, deleteDoc, deleteField, doc, getDocFromServer, onSnapshot, updateDoc, writeBatch } from 'firebase/firestore'
import type { DocumentSnapshot, FirestoreError, Unsubscribe } from 'firebase/firestore'
import type { Question, QuestionData } from '@/types'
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
