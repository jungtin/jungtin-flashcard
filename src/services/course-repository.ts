import { addDoc, collection, deleteDoc, doc, getDocFromServer, getDocsFromServer, onSnapshot, updateDoc } from 'firebase/firestore'
import type { DocumentSnapshot, FirestoreError, Unsubscribe } from 'firebase/firestore'
import type { Course, CourseData } from '@/types'
import { db } from '@/services/firebase'

const coursesRef = () => collection(db, 'courses')
const courseRef = (courseId: string) => doc(db, 'courses', courseId)
const toModel = (snapshot: DocumentSnapshot) => ({ id: snapshot.id, ...snapshot.data() }) as Course

/* Each watch* function returns the "unsubscribe" function of its listener. */
export const watchCourses = (onData: (courses: Course[]) => void, onError: (error: FirestoreError) => void): Unsubscribe =>
  onSnapshot(coursesRef(), (snapshot) => onData(snapshot.docs.map(toModel)), onError)

export const watchCourse = (
  courseId: string,
  onData: (course: Course | null) => void,
  onError: (error: FirestoreError) => void,
): Unsubscribe =>
  onSnapshot(courseRef(courseId), (snapshot) => onData(snapshot.exists() ? toModel(snapshot) : null), onError)

/* Read from the server, so that null means removed and not merely unreachable */
export const fetchCourse = async (courseId: string) => {
  const snapshot = await getDocFromServer(courseRef(courseId))
  return snapshot.exists() ? toModel(snapshot) : null
}

export const fetchCoursesFromServer = async () => (await getDocsFromServer(coursesRef())).docs.map(toModel)

export const createCourse = (data: CourseData) => addDoc(coursesRef(), data)
export const updateCourse = (courseId: string, data: CourseData) => updateDoc(courseRef(courseId), data)
export const deleteCourse = (courseId: string) => deleteDoc(courseRef(courseId))
