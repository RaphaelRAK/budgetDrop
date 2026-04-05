import { create } from 'zustand'
import { format } from 'date-fns'
import {
  DEMO_PROFILE,
  DEMO_BUDGET,
  getDemoEnvelopes,
  getDemoTransactions,
} from './demo-data'
import type { Envelope, Transaction } from './types'

export type StoreMode = 'demo' | 'local' | 'firebase'

type Profile = { name: string; currency: string }
type Budget  = { totalIncome: number; month: number; year: number }

// Input type for addTransaction (store adds id + createdAt)
type NewTransaction = Omit<Transaction, 'id' | 'createdAt'>
// Input type for addEnvelope (store adds id + sortOrder + isActive + createdAt)
type NewEnvelope = Pick<Envelope, 'name' | 'icon' | 'color' | 'allocated'>

interface BudgetStore {
  mode: StoreMode
  changeCount: number   // user mutations in demo mode → drives DemoBanner

  profile: Profile
  budget: Budget
  envelopes: Envelope[]
  transactions: Transaction[]

  // ── CRUD ──────────────────────────────────────────────────────────────────
  addTransaction:    (tx: NewTransaction)  => void
  deleteTransaction: (id: string)          => void
  addEnvelope:       (env: NewEnvelope)    => void
  updateEnvelope:    (id: string, data: Partial<Pick<Envelope, 'name' | 'icon' | 'color' | 'allocated' | 'isActive'>>) => void
  deleteEnvelope:    (id: string)          => void
  updateBudget:      (income: number)      => void
  updateProfile:     (data: Partial<Profile>) => void

  // ── Mode management ───────────────────────────────────────────────────────
  saveToLocal:    () => void
  loadFromLocal:  () => boolean
  resetToDemo:    () => void
}

// ── Serialisation helpers ─────────────────────────────────────────────────────

function serialise(state: Pick<BudgetStore, 'profile' | 'budget' | 'envelopes' | 'transactions'>) {
  const monthKey = format(new Date(), 'yyyy-MM')
  return JSON.stringify({
    profile: state.profile,
    budgets: { [monthKey]: state.budget },
    envelopes: state.envelopes.map((e) => ({
      ...e,
      createdAt: e.createdAt.toISOString(),
    })),
    transactions: state.transactions.map((t) => ({
      ...t,
      transactedAt: t.transactedAt instanceof Date ? t.transactedAt.toISOString() : t.transactedAt,
      createdAt:    t.createdAt    instanceof Date ? t.createdAt.toISOString()    : t.createdAt,
    })),
  })
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function deserialise(raw: string): Partial<Pick<BudgetStore, 'profile' | 'budget' | 'envelopes' | 'transactions'>> | null {
  try {
    const data = JSON.parse(raw)
    const monthKey = format(new Date(), 'yyyy-MM')
    return {
      profile: data.profile ?? { ...DEMO_PROFILE },
      budget:  data.budgets?.[monthKey] ?? { ...DEMO_BUDGET },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      envelopes: (data.envelopes ?? []).map((e: any) => ({
        ...e,
        isActive: e.isActive ?? true,
        createdAt: new Date(e.createdAt),
      })),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transactions: (data.transactions ?? []).map((t: any) => ({
        ...t,
        transactedAt: new Date(t.transactedAt),
        createdAt:    new Date(t.createdAt),
      })),
    }
  } catch {
    return null
  }
}

// ── Store ─────────────────────────────────────────────────────────────────────

const LS_KEY = 'budgetdrop_v1'

function persist(get: () => BudgetStore) {
  if (typeof window === 'undefined') return
  const { profile, budget, envelopes, transactions } = get()
  localStorage.setItem(LS_KEY, serialise({ profile, budget, envelopes, transactions }))
}

export const useBudgetStore = create<BudgetStore>((set, get) => ({
  mode: 'demo',
  changeCount: 0,
  profile: { ...DEMO_PROFILE },
  budget: { ...DEMO_BUDGET },
  envelopes: getDemoEnvelopes(),
  transactions: getDemoTransactions(),

  // ── CRUD ────────────────────────────────────────────────────────────────────

  addTransaction: (tx) => {
    const newTx: Transaction = { ...tx, id: crypto.randomUUID(), createdAt: new Date() }
    set((s) => ({ transactions: [newTx, ...s.transactions] }))
    const { mode } = get()
    if (mode === 'demo')  set((s) => ({ changeCount: s.changeCount + 1 }))
    if (mode === 'local') persist(get)
  },

  deleteTransaction: (id) => {
    set((s) => ({ transactions: s.transactions.filter((t) => t.id !== id) }))
    const { mode } = get()
    if (mode === 'demo')  set((s) => ({ changeCount: s.changeCount + 1 }))
    if (mode === 'local') persist(get)
  },

  addEnvelope: (env) => {
    const newEnv: Envelope = {
      ...env,
      id: crypto.randomUUID(),
      sortOrder: get().envelopes.length,
      isActive: true,
      createdAt: new Date(),
    }
    set((s) => ({ envelopes: [...s.envelopes, newEnv] }))
    const { mode } = get()
    if (mode === 'demo')  set((s) => ({ changeCount: s.changeCount + 1 }))
    if (mode === 'local') persist(get)
  },

  updateEnvelope: (id, data) => {
    set((s) => ({
      envelopes: s.envelopes.map((e) => (e.id === id ? { ...e, ...data } : e)),
    }))
    const { mode } = get()
    if (mode === 'demo')  set((s) => ({ changeCount: s.changeCount + 1 }))
    if (mode === 'local') persist(get)
  },

  deleteEnvelope: (id) => {
    set((s) => ({
      envelopes:    s.envelopes.filter((e) => e.id !== id),
      transactions: s.transactions.filter((t) => t.envelopeId !== id),
    }))
    const { mode } = get()
    if (mode === 'demo')  set((s) => ({ changeCount: s.changeCount + 1 }))
    if (mode === 'local') persist(get)
  },

  updateBudget: (income) => {
    set((s) => ({ budget: { ...s.budget, totalIncome: income } }))
    const { mode } = get()
    if (mode === 'demo')  set((s) => ({ changeCount: s.changeCount + 1 }))
    if (mode === 'local') persist(get)
  },

  updateProfile: (data) => {
    set((s) => ({ profile: { ...s.profile, ...data } }))
    const { mode } = get()
    if (mode === 'local') persist(get)
  },

  // ── Mode management ─────────────────────────────────────────────────────────

  saveToLocal: () => {
    persist(get)
    set({ mode: 'local', changeCount: 0 })
  },

  loadFromLocal: () => {
    if (typeof window === 'undefined') return false
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return false
    const data = deserialise(raw)
    if (!data) return false
    set({ mode: 'local', changeCount: 0, ...data })
    return true
  },

  resetToDemo: () => {
    set({
      mode: 'demo',
      changeCount: 0,
      profile: { ...DEMO_PROFILE },
      budget: { ...DEMO_BUDGET },
      envelopes: getDemoEnvelopes(),
      transactions: getDemoTransactions(),
    })
  },
}))
