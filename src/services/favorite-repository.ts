import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore'
import type { FirestoreError, QueryDocumentSnapshot, Timestamp, Unsubscribe } from 'firebase/firestore'
import type { FavoriteWord } from '@/types'
import { db } from '@/services/firebase'

const favoritesRef = (userId: string) => collection(db, 'users', userId, 'favoriteWords')
const favoriteRef = (userId: string, questionId: string) => doc(favoritesRef(userId), questionId)

function toModel(snapshot: QueryDocumentSnapshot): FavoriteWord {
  /* until the server has answered, a new favorite has no time yet: take the local one */
  const data = snapshot.data({ serverTimestamps: 'estimate' }) as Omit<FavoriteWord, 'id' | 'createdAt'> & {
    createdAt: Timestamp
  }
  return { ...data, id: snapshot.id, createdAt: data.createdAt.toMillis() }
}

/* The newest first. Waits for the server before saying that there are none, which offline it can't know */
export const watchFavorites = (
  userId: string,
  onData: (favorites: FavoriteWord[]) => void,
  onError: (error: FirestoreError) => void,
): Unsubscribe => {
  let reported = false
  return onSnapshot(
    query(favoritesRef(userId), orderBy('createdAt', 'desc')),
    { includeMetadataChanges: true },
    (snapshot) => {
      if (!reported && snapshot.empty && snapshot.metadata.fromCache) return
      reported = true
      onData(snapshot.docs.map(toModel))
    },
    onError,
  )
}

export const addFavorite = (userId: string, { id, courseId, chapterId }: Omit<FavoriteWord, 'createdAt'>) =>
  setDoc(favoriteRef(userId, id), { courseId, chapterId, createdAt: serverTimestamp() })

export const removeFavorite = (userId: string, questionId: string) => deleteDoc(favoriteRef(userId, questionId))

/* A batch takes at most 500 writes */
export const removeFavorites = async (userId: string, questionIds: string[]) => {
  for (let start = 0; start < questionIds.length; start += 500) {
    const batch = writeBatch(db)
    questionIds.slice(start, start + 500).forEach((id) => batch.delete(favoriteRef(userId, id)))
    await batch.commit()
  }
}

/* The words whose chapter moved to another course */
export const moveFavorites = async (userId: string, moves: Pick<FavoriteWord, 'id' | 'courseId'>[]) => {
  for (let start = 0; start < moves.length; start += 500) {
    const batch = writeBatch(db)
    moves.slice(start, start + 500).forEach(({ id, courseId }) => batch.update(favoriteRef(userId, id), { courseId }))
    await batch.commit()
  }
}
