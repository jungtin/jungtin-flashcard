import { collection, doc, getDocs, getDocsFromServer, onSnapshot, updateDoc, writeBatch } from 'firebase/firestore'
import type { DocumentSnapshot, FirestoreError, Unsubscribe } from 'firebase/firestore'
import type { Chapter, ChapterChanges, ChapterData } from '@/types'
import { db } from '@/services/firebase'

const chaptersRef = (courseId: string) => collection(db, 'courses', courseId, 'chapters')
const chapterRef = (courseId: string, chapterId: string) => doc(db, 'courses', courseId, 'chapters', chapterId)
const toModel = (snapshot: DocumentSnapshot) => ({ id: snapshot.id, ...snapshot.data() }) as Chapter

export const watchChapters = (
  courseId: string,
  onData: (chapters: Chapter[]) => void,
  onError: (error: FirestoreError) => void,
): Unsubscribe =>
  onSnapshot(chaptersRef(courseId), (snapshot) => onData(snapshot.docs.map(toModel)), onError)

/* Read once, for places that only need the names */
export const fetchChapters = async (courseId: string) => (await getDocs(chaptersRef(courseId))).docs.map(toModel)

/* For deciding what was removed, which the cache can't tell */
export const fetchChaptersFromServer = async (courseId: string) =>
  (await getDocsFromServer(chaptersRef(courseId))).docs.map(toModel)

export const newChapterId = (courseId: string) => doc(chaptersRef(courseId)).id

export const updateChapter = (courseId: string, chapterId: string, data: Partial<ChapterData>) =>
  updateDoc(chapterRef(courseId, chapterId), data)

/* All changes are saved together, or none of them: the linked list can't end up half updated. */
export const commitChapterChanges = (courseId: string, { create, patches = {}, removeId }: ChapterChanges) => {
  const batch = writeBatch(db)
  if (create) {
    const { id, ...data } = create
    batch.set(chapterRef(courseId, id), data)
  }
  Object.entries(patches).forEach(([id, data]) => batch.update(chapterRef(courseId, id), data))
  if (removeId) batch.delete(chapterRef(courseId, removeId))
  return batch.commit()
}
