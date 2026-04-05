'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth'
import { doc, getDoc, setDoc, Timestamp } from 'firebase/firestore'
import { auth, db } from './firebase'
import type { User } from './types'

interface AuthContextValue {
  user: FirebaseUser | null
  loading: boolean
  userProfile: User | null
  isNewUser: boolean
  signInWithGoogle: () => Promise<void>
  signInWithEmail: (email: string, password: string) => Promise<void>
  signUpWithEmail: (email: string, password: string, name: string) => Promise<void>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [userProfile, setUserProfile] = useState<User | null>(null)
  const [isNewUser, setIsNewUser] = useState(false)

  async function fetchProfile(firebaseUser: FirebaseUser) {
    const ref = doc(db, 'users', firebaseUser.uid)
    const snap = await getDoc(ref)
    if (snap.exists()) {
      const data = snap.data()
      setUserProfile({
        id: firebaseUser.uid,
        name: data.name || firebaseUser.displayName || '',
        currency: data.currency || 'EUR',
        createdAt: (data.createdAt as Timestamp).toDate(),
      })
      setIsNewUser(false)
    } else {
      setUserProfile(null)
      setIsNewUser(true)
    }
  }

  async function refreshProfile() {
    if (user) await fetchProfile(user)
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser)
      if (firebaseUser) {
        await fetchProfile(firebaseUser)
      } else {
        setUserProfile(null)
        setIsNewUser(false)
      }
      setLoading(false)
    })
    return () => unsubscribe()
  }, [])

  async function signInWithGoogle() {
    const provider = new GoogleAuthProvider()
    const result = await signInWithPopup(auth, provider)
    await fetchProfile(result.user)
  }

  async function signInWithEmail(email: string, password: string) {
    const result = await signInWithEmailAndPassword(auth, email, password)
    await fetchProfile(result.user)
  }

  async function signUpWithEmail(email: string, password: string, name: string) {
    const result = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(result.user, { displayName: name })
    // Create user doc
    const ref = doc(db, 'users', result.user.uid)
    await setDoc(ref, {
      name,
      currency: 'EUR',
      createdAt: Timestamp.fromDate(new Date()),
    })
    setUserProfile({
      id: result.user.uid,
      name,
      currency: 'EUR',
      createdAt: new Date(),
    })
    setIsNewUser(true)
  }

  async function signOut() {
    await firebaseSignOut(auth)
    setUser(null)
    setUserProfile(null)
    setIsNewUser(false)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        userProfile,
        isNewUser,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
