import {
  collection,
  doc,
  getDocs,
  getDocsFromServer,
  onSnapshot,
  runTransaction,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import type { DocumentSnapshot, FirestoreError, Transaction, Unsubscribe } from 'firebase/firestore'
import type { Chapter, ChapterChanges, ChapterData } from '@/types'
import { db } from '@/services/firebase'
import type { ChapterTransfer } from '@/utils/chapter-order'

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

/* Where a chapter is while it moves between courses */
export interface ChapterPlace {
  chapterId: string
  presentIn: string
  absentFrom: string
}

/* Stops a transaction when the chapter is no longer where the move expects it, for example
   because another tab moved it. Returns the chapter's data */
export async function requireChapterAt(transaction: Transaction, { chapterId, presentIn, absentFrom }: ChapterPlace) {
  const [present, absent] = await Promise.all([
    transaction.get(chapterRef(presentIn, chapterId)),
    transaction.get(chapterRef(absentFrom, chapterId)),
  ])
  if (!present.exists() || absent.exists()) throw new Error('The chapter was moved or removed in the meantime')
  return present.data() as ChapterData
}

/* Moves the chapter document and both lists of links, all or nothing. The links are checked
   against the chapters the changes were calculated from. `prepare` reads what else has to move
   along and returns its writes, because a transaction reads everything before it writes.
   Unlike a batch, a transaction fails when offline */
export const commitChapterMove = (
  fromId: string,
  toId: string,
  { create, sourcePatches, destinationPatches }: ChapterTransfer,
  before: { source: Chapter[]; destination: Chapter[] },
  prepare: (transaction: Transaction) => Promise<() => void>,
) =>
  runTransaction(db, async (transaction) => {
    const { id, prevRefId, nextRefId } = create
    const data = await requireChapterAt(transaction, { chapterId: id, presentIn: fromId, absentFrom: toId })
    if (!(await transaction.get(doc(db, 'courses', toId))).exists()) throw new Error('The course was removed')

    const unchanged = async (courseId: string, chapters: Chapter[], ids: string[]) => {
      for (const chapterId of ids) {
        const old = chapters.find((item) => item.id === chapterId)
        const now = (await transaction.get(chapterRef(courseId, chapterId))).data()
        if (!now || now.prevRefId !== old?.prevRefId || now.nextRefId !== old?.nextRefId) {
          throw new Error('The chapters changed in the meantime')
        }
      }
    }
    await unchanged(fromId, before.source, [id, ...Object.keys(sourcePatches)])
    await unchanged(toId, before.destination, Object.keys(destinationPatches))
    const writeRest = await prepare(transaction)

    transaction.set(chapterRef(toId, id), { ...data, prevRefId, nextRefId })
    Object.entries(destinationPatches).forEach(([key, patch]) => transaction.update(chapterRef(toId, key), patch))
    Object.entries(sourcePatches).forEach(([key, patch]) => transaction.update(chapterRef(fromId, key), patch))
    transaction.delete(chapterRef(fromId, id))
    writeRest()
  })
