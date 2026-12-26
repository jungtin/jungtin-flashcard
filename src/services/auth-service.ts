import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth'
import type { Unsubscribe } from 'firebase/auth'
import type { AuthUser } from '@/types'
import { app } from '@/services/firebase'

const auth = getAuth(app)

/* Errors that only mean the user changed their mind */
const cancelCodes = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request']

export const watchUser = (onData: (user: AuthUser | null) => void): Unsubscribe =>
  onAuthStateChanged(auth, (user) => onData(user && { id: user.uid, name: user.displayName ?? user.email ?? user.uid }))

export const signIn = () => signInWithPopup(auth, new GoogleAuthProvider())
export const signOut = () => firebaseSignOut(auth)

export const isSignInCancelled = (error: unknown) =>
  error instanceof Error && 'code' in error && cancelCodes.includes(String(error.code))
