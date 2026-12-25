import { addDoc, collection, deleteDoc, doc, onSnapshot, updateDoc, writeBatch } from 'firebase/firestore'
import { db } from '@/services/firebase'

const questionsRef = (courseId, chapterId) =>
  collection(db, 'courses', courseId, 'chapters', chapterId, 'questions')
const questionRef = (courseId, chapterId, questionId) =>
  doc(db, 'courses', courseId, 'chapters', chapterId, 'questions', questionId)
const toModel = (snapshot) => ({ id: snapshot.id, ...snapshot.data() })

export const watchQuestions = (courseId, chapterId, onData, onError) =>
  onSnapshot(questionsRef(courseId, chapterId), (snapshot) => onData(snapshot.docs.map(toModel)), onError)

export const createQuestion = (courseId, chapterId, data) => addDoc(questionsRef(courseId, chapterId), data)

/* A batch takes at most 500 writes, so long lists are saved in several batches */
export const createQuestions = async (courseId, chapterId, list) => {
  for (let start = 0; start < list.length; start += 500) {
    const batch = writeBatch(db)
    list.slice(start, start + 500).forEach((data) => batch.set(doc(questionsRef(courseId, chapterId)), data))
    await batch.commit()
  }
}

export const updateQuestion = (courseId, chapterId, questionId, data) =>
  updateDoc(questionRef(courseId, chapterId, questionId), data)

export const deleteQuestion = (courseId, chapterId, questionId) =>
  deleteDoc(questionRef(courseId, chapterId, questionId))
