import { collection, doc, onSnapshot, updateDoc, writeBatch } from 'firebase/firestore'
import { db } from '@/services/firebase'

const chaptersRef = (courseId) => collection(db, 'courses', courseId, 'chapters')
const chapterRef = (courseId, chapterId) => doc(db, 'courses', courseId, 'chapters', chapterId)
const toModel = (snapshot) => ({ id: snapshot.id, ...snapshot.data() })

export const watchChapters = (courseId, onData, onError) =>
  onSnapshot(chaptersRef(courseId), (snapshot) => onData(snapshot.docs.map(toModel)), onError)

export const newChapterId = (courseId) => doc(chaptersRef(courseId)).id

export const updateChapter = (courseId, chapterId, data) => updateDoc(chapterRef(courseId, chapterId), data)

/* All changes are saved together, or none of them: the linked list can't end up half updated. */
export const commitChapterChanges = (courseId, { create, patches = {}, removeId }) => {
  const batch = writeBatch(db)
  if (create) {
    const { id, ...data } = create
    batch.set(chapterRef(courseId, id), data)
  }
  Object.entries(patches).forEach(([id, data]) => batch.update(chapterRef(courseId, id), data))
  if (removeId) batch.delete(chapterRef(courseId, removeId))
  return batch.commit()
}
