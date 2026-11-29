import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth, signInAnonymously } from 'firebase/auth'
import { getFunctions } from 'firebase/functions'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}
export const firebaseConfigured = Object.values(config).every(Boolean)
const app = firebaseConfigured ? initializeApp(config) : null
export const db = app ? getFirestore(app) : null
export const auth = app ? getAuth(app) : null
export const functions = app ? getFunctions(app) : null
let anonymousSignIn: Promise<string | null> | null = null
export async function ensureAnonymousAuth() {
  if (!auth) return null
  if (!auth.currentUser) {
    anonymousSignIn ??= signInAnonymously(auth).then((credential) => credential.user.uid).finally(() => { anonymousSignIn = null })
    await anonymousSignIn
  }
  return auth.currentUser?.uid ?? null
}
