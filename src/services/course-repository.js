import { addDoc, collection, deleteDoc, doc, onSnapshot, updateDoc } from 'firebase/firestore'
import { db } from '@/services/firebase'

const coursesRef = () => collection(db, 'courses')
const courseRef = (courseId) => doc(db, 'courses', courseId)
const toModel = (snapshot) => ({ id: snapshot.id, ...snapshot.data() })

/* Each watch* function returns the "unsubscribe" function of its listener. */
export const watchCourses = (onData, onError) =>
  onSnapshot(coursesRef(), (snapshot) => onData(snapshot.docs.map(toModel)), onError)

export const watchCourse = (courseId, onData, onError) =>
  onSnapshot(courseRef(courseId), (snapshot) => onData(snapshot.exists() ? toModel(snapshot) : null), onError)

export const createCourse = (data) => addDoc(coursesRef(), data)
export const updateCourse = (courseId, data) => updateDoc(courseRef(courseId), data)
export const deleteCourse = (courseId) => deleteDoc(courseRef(courseId))
