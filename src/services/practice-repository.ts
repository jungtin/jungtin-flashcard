import {
  collection,
  deleteField,
  doc,
  getCountFromServer,
  getDocFromServer,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import type {
  DocumentSnapshot,
  FirestoreError,
  QueryDocumentSnapshot,
  Transaction,
  Unsubscribe,
} from 'firebase/firestore'
import type { IncorrectWordMap, PracticeRecord } from '@/types'
import { db } from '@/services/firebase'
import { updateIncorrectWords } from '@/utils/incorrect-words'

/* The only place that knows Firestore stores the times as Timestamps */
type StoredRecord = Omit<PracticeRecord, 'id' | 'startedAt' | 'finishedAt'> & {
  startedAt: Timestamp
  finishedAt: Timestamp
}

const recordsRef = (userId: string) => collection(db, 'users', userId, 'practiceRecords')

const incorrectRef = (userId: string, courseId: string) => doc(db, 'users', userId, 'incorrectWords', courseId)

/* A course without a list yet has no document */
const toWords = (snapshot: DocumentSnapshot) =>
  (snapshot.data() as { words: IncorrectWordMap } | undefined)?.words ?? {}

function toModel(snapshot: QueryDocumentSnapshot): PracticeRecord {
  const data = snapshot.data() as StoredRecord
  return {
    ...data,
    id: snapshot.id,
    startedAt: data.startedAt.toMillis(),
    finishedAt: data.finishedAt.toMillis(),
  }
}

export const newRecordId = (userId: string) => doc(recordsRef(userId)).id

/* Saves the record and updates the list of incorrect words, both or neither. A practice of
   favorites has no course, so no list to update. The id is chosen beforehand: when an earlier
   attempt did reach the server, nothing is counted a second time.
   Unlike a plain write, a transaction fails when offline */
export const saveRecord = (userId: string, { id, startedAt, finishedAt, ...data }: PracticeRecord) => {
  const stored: StoredRecord = {
    ...data,
    startedAt: Timestamp.fromMillis(startedAt),
    finishedAt: Timestamp.fromMillis(finishedAt),
  }
  const recordRef = doc(recordsRef(userId), id)
  const listRef = data.courseId === null ? null : incorrectRef(userId, data.courseId)

  return runTransaction(db, async (transaction) => {
    if ((await transaction.get(recordRef)).exists()) return
    /* every read has to come before the first write */
    const words = listRef && toWords(await transaction.get(listRef))
    transaction.set(recordRef, stored)
    if (listRef && words) transaction.set(listRef, { words: updateIncorrectWords(words, data.words) })
  })
}

/* Part of the transaction that moves a chapter: its incorrect words go to the list of the new
   course. Reads now and returns the writes */
export async function prepareIncorrectWordMove(
  transaction: Transaction,
  userId: string,
  { chapterId, fromId, toId }: { chapterId: string; fromId: string; toId: string },
) {
  const words = toWords(await transaction.get(incorrectRef(userId, fromId)))
  const moved = Object.entries(words).filter(([, word]) => word.chapterId === chapterId)

  return () => {
    if (!moved.length) return
    transaction.update(
      incorrectRef(userId, fromId),
      Object.fromEntries(moved.map(([id]) => [`words.${id}`, deleteField()])),
    )
    transaction.set(incorrectRef(userId, toId), { words: Object.fromEntries(moved) }, { merge: true })
  }
}

/* How often a chapter was practised. Filtered by the chapter only, so that the count stays
   when the chapter moves to another course. Fails when offline */
export const countRecords = async (userId: string, chapterId: string) =>
  (await getCountFromServer(query(recordsRef(userId), where('chapterId', '==', chapterId)))).data().count

/* The newest first */
export const watchRecords = (
  userId: string,
  count: number,
  onData: (records: PracticeRecord[]) => void,
  onError: (error: FirestoreError) => void,
): Unsubscribe =>
  onSnapshot(
    query(recordsRef(userId), orderBy('finishedAt', 'desc'), limit(count)),
    (snapshot) => onData(snapshot.docs.map(toModel)),
    onError,
  )

/* Waits for the server before saying that there is no list, which offline it can't know */
export const watchIncorrectWords = (
  userId: string,
  courseId: string,
  onData: (words: IncorrectWordMap) => void,
  onError: (error: FirestoreError) => void,
): Unsubscribe =>
  onSnapshot(
    incorrectRef(userId, courseId),
    { includeMetadataChanges: true },
    (snapshot) => {
      if (snapshot.exists() || !snapshot.metadata.fromCache) onData(toWords(snapshot))
    },
    onError,
  )

export const fetchIncorrectWords = async (userId: string, courseId: string) =>
  toWords(await getDocFromServer(incorrectRef(userId, courseId)))

export const removeIncorrectWords = (userId: string, courseId: string, questionIds: string[]) =>
  updateDoc(incorrectRef(userId, courseId), Object.fromEntries(questionIds.map((id) => [`words.${id}`, deleteField()])))
