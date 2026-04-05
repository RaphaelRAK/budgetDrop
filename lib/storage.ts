import { format } from 'date-fns'
import type {
  Envelope,
  Transaction,
  LocalData,
  StoredEnvelope,
  StoredTransaction,
} from './types'

const KEY = 'budgetdrop_v1'

// ── Raw read / write ───────────────────────────────────────────────────────────

export function getLocalData(): LocalData | null {
  if (typeof window === 'undefined') return null
  const raw = localStorage.getItem(KEY)
  return raw ? (JSON.parse(raw) as LocalData) : null
}

export function saveLocalData(data: LocalData): void {
  localStorage.setItem(KEY, JSON.stringify(data))
}

/** Returns existing data or creates a blank session (income = 0). */
export function ensureLocalData(): LocalData {
  const existing = getLocalData()
  if (existing) return existing
  return initLocalData(0)
}

export function initLocalData(income: number): LocalData {
  const now = new Date().toISOString()
  const monthKey = format(new Date(), 'yyyy-MM')
  const data: LocalData = {
    profile: { name: 'vous', currency: 'EUR', firstVisitDate: now },
    budgets: {
      [monthKey]: {
        totalIncome: income,
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
      },
    },
    envelopes: [],
    transactions: [],
  }
  saveLocalData(data)
  return data
}

// ── Conversion helpers ─────────────────────────────────────────────────────────

export function toEnvelope(s: StoredEnvelope): Envelope {
  return { ...s, createdAt: new Date(s.createdAt) }
}

export function toTransaction(s: StoredTransaction): Transaction {
  return {
    ...s,
    transactedAt: new Date(s.transactedAt),
    createdAt: new Date(s.createdAt),
  }
}

export function toEnvelopes(data: LocalData): Envelope[] {
  return data.envelopes.map(toEnvelope)
}

export function toTransactions(data: LocalData, month: string): Transaction[] {
  return data.transactions
    .filter((t) => t.month === month)
    .map(toTransaction)
    .sort((a, b) => b.transactedAt.getTime() - a.transactedAt.getTime())
}

// ── Envelopes ──────────────────────────────────────────────────────────────────

export function addEnvelope(envelope: Omit<Envelope, 'id' | 'createdAt'>): Envelope {
  const data = ensureLocalData()
  const stored: StoredEnvelope = {
    ...envelope,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  }
  data.envelopes.push(stored)
  saveLocalData(data)
  return toEnvelope(stored)
}

export function updateEnvelope(
  id: string,
  updates: Partial<Omit<Envelope, 'id' | 'createdAt'>>,
): void {
  const data = ensureLocalData()
  const idx = data.envelopes.findIndex((e) => e.id === id)
  if (idx === -1) return
  data.envelopes[idx] = { ...data.envelopes[idx], ...updates }
  saveLocalData(data)
}

export function deleteEnvelope(id: string): void {
  const data = ensureLocalData()
  data.envelopes = data.envelopes.filter((e) => e.id !== id)
  saveLocalData(data)
}

// ── Transactions ───────────────────────────────────────────────────────────────

export function addTransaction(
  tx: Omit<Transaction, 'id' | 'createdAt'>,
): Transaction {
  const data = ensureLocalData()
  const stored: StoredTransaction = {
    ...tx,
    transactedAt:
      tx.transactedAt instanceof Date
        ? tx.transactedAt.toISOString()
        : tx.transactedAt,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  }
  data.transactions.push(stored)
  saveLocalData(data)
  return toTransaction(stored)
}

// ── Budget ─────────────────────────────────────────────────────────────────────

export function getBudgetIncome(monthKey: string): number {
  const data = getLocalData()
  return data?.budgets[monthKey]?.totalIncome ?? 0
}

export function setBudgetIncome(monthKey: string, income: number): void {
  const data = ensureLocalData()
  const existing = data.budgets[monthKey]
  data.budgets[monthKey] = existing
    ? { ...existing, totalIncome: income }
    : {
        totalIncome: income,
        month: parseInt(monthKey.split('-')[1], 10),
        year: parseInt(monthKey.split('-')[0], 10),
      }
  saveLocalData(data)
}
