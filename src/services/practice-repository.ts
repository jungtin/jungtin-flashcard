import { collection, doc, limit, onSnapshot, orderBy, query, setDoc, Timestamp } from 'firebase/firestore'
import type { FirestoreError, QueryDocumentSnapshot, Unsubscribe } from 'firebase/firestore'
import type { HistoryItem, PracticeRecord } from '@/types'
import { db } from '@/services/firebase'

/* The only place that knows Firestore stores the times as Timestamps */
type StoredRecord = Omit<PracticeRecord, 'id' | 'startedAt' | 'finishedAt'> & {
  startedAt: Timestamp
  finishedAt: Timestamp
}

const recordsRef = (userId: string) => collection(db, 'users', userId, 'practiceRecords')

function toModel(snapshot: QueryDocumentSnapshot): HistoryItem {
  const data = snapshot.data() as StoredRecord
  return {
    record: {
      ...data,
      id: snapshot.id,
      startedAt: data.startedAt.toMillis(),
      finishedAt: data.finishedAt.toMillis(),
    },
    pending: snapshot.metadata.hasPendingWrites,
  }
}

export const newRecordId = (userId: string) => doc(recordsRef(userId)).id

/* The id is chosen beforehand, so that saving again writes the same document */
export const saveRecord = (userId: string, { id, startedAt, finishedAt, ...data }: PracticeRecord) => {
  const stored: StoredRecord = {
    ...data,
    startedAt: Timestamp.fromMillis(startedAt),
    finishedAt: Timestamp.fromMillis(finishedAt),
  }
  return setDoc(doc(recordsRef(userId), id), stored)
}

/* The newest first. Metadata changes are included, so that `pending` turns false once the server has it */
export const watchRecords = (
  userId: string,
  count: number,
  onData: (items: HistoryItem[]) => void,
  onError: (error: FirestoreError) => void,
): Unsubscribe =>
  onSnapshot(
    query(recordsRef(userId), orderBy('finishedAt', 'desc'), limit(count)),
    { includeMetadataChanges: true },
    (snapshot) => onData(snapshot.docs.map(toModel)),
    onError,
  )
