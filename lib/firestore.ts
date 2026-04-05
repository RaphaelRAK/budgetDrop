import { db } from './firebase'
import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  getDoc,
  setDoc,
  Timestamp,
} from 'firebase/firestore'
import type { Envelope, NewEnvelope, Transaction, NewTransaction, Budget, BudgetData } from './types'

// ─── Envelopes ───────────────────────────────────────────────────────────────

export async function getEnvelopes(userId: string): Promise<Envelope[]> {
  const ref = collection(db, 'users', userId, 'envelopes')
  const q = query(ref, orderBy('sortOrder', 'asc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => {
    const data = d.data()
    return {
      id: d.id,
      name: data.name,
      icon: data.icon,
      color: data.color,
      allocated: data.allocated,
      sortOrder: data.sortOrder,
      isActive: data.isActive,
      createdAt: (data.createdAt as Timestamp).toDate(),
    }
  })
}

export async function addEnvelope(userId: string, data: NewEnvelope): Promise<string> {
  const ref = collection(db, 'users', userId, 'envelopes')
  const docRef = await addDoc(ref, {
    ...data,
    createdAt: Timestamp.fromDate(new Date()),
  })
  return docRef.id
}

export async function updateEnvelope(
  userId: string,
  envelopeId: string,
  data: Partial<Envelope>
): Promise<void> {
  const ref = doc(db, 'users', userId, 'envelopes', envelopeId)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, createdAt, ...rest } = data as Envelope
  await updateDoc(ref, rest)
}

export async function deleteEnvelope(userId: string, envelopeId: string): Promise<void> {
  const ref = doc(db, 'users', userId, 'envelopes', envelopeId)
  await deleteDoc(ref)
}

// ─── Transactions ─────────────────────────────────────────────────────────────

export async function addTransaction(userId: string, data: NewTransaction): Promise<string> {
  const ref = collection(db, 'users', userId, 'transactions')
  const docRef = await addDoc(ref, {
    ...data,
    transactedAt: Timestamp.fromDate(data.transactedAt),
    createdAt: Timestamp.fromDate(new Date()),
  })
  return docRef.id
}

export async function getTransactions(userId: string, month: string): Promise<Transaction[]> {
  const ref = collection(db, 'users', userId, 'transactions')
  const q = query(ref, where('month', '==', month), orderBy('transactedAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => {
    const data = d.data()
    return {
      id: d.id,
      envelopeId: data.envelopeId,
      envelopeName: data.envelopeName,
      envelopeIcon: data.envelopeIcon,
      amount: data.amount,
      label: data.label,
      note: data.note,
      month: data.month,
      transactedAt: (data.transactedAt as Timestamp).toDate(),
      createdAt: (data.createdAt as Timestamp).toDate(),
    }
  })
}

export async function deleteTransaction(userId: string, transactionId: string): Promise<void> {
  const ref = doc(db, 'users', userId, 'transactions', transactionId)
  await deleteDoc(ref)
}

// ─── Budget ───────────────────────────────────────────────────────────────────

export async function getBudget(userId: string, monthKey: string): Promise<Budget | null> {
  const ref = doc(db, 'users', userId, 'budgets', monthKey)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  const data = snap.data()
  return {
    totalIncome: data.totalIncome,
    month: data.month,
    year: data.year,
    createdAt: (data.createdAt as Timestamp).toDate(),
  }
}

export async function setBudget(userId: string, monthKey: string, data: BudgetData): Promise<void> {
  const ref = doc(db, 'users', userId, 'budgets', monthKey)
  await setDoc(
    ref,
    {
      ...data,
      createdAt: Timestamp.fromDate(new Date()),
    },
    { merge: true }
  )
}

// ─── Computed ─────────────────────────────────────────────────────────────────

export async function getEnvelopeSpent(
  userId: string,
  envelopeId: string,
  month: string
): Promise<number> {
  const ref = collection(db, 'users', userId, 'transactions')
  const q = query(ref, where('envelopeId', '==', envelopeId), where('month', '==', month))
  const snap = await getDocs(q)
  return snap.docs.reduce((sum, d) => sum + (d.data().amount as number), 0)
}
