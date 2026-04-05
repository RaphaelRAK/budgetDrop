export interface User {
  id: string
  name: string
  currency: string
  createdAt: Date
}

export interface Envelope {
  id: string
  name: string
  icon: string
  color: string
  allocated: number
  sortOrder: number
  isActive: boolean
  createdAt: Date
}

export interface NewEnvelope {
  name: string
  icon: string
  color: string
  allocated: number
  sortOrder: number
  isActive: boolean
}

export interface Transaction {
  id: string
  envelopeId: string
  envelopeName: string
  envelopeIcon: string
  amount: number
  label: string
  note?: string
  month: string
  transactedAt: Date
  createdAt: Date
}

export interface NewTransaction {
  envelopeId: string
  envelopeName: string
  envelopeIcon: string
  amount: number
  label: string
  note?: string
  month: string
  transactedAt: Date
}

export interface Budget {
  totalIncome: number
  month: number
  year: number
  createdAt: Date
}

export interface BudgetData {
  totalIncome: number
  month: number
  year: number
}

// ── LocalStorage types (dates serialised as ISO strings) ──────────────────────

export interface LocalProfile {
  name: string
  currency: string
  firstVisitDate: string
}

export interface LocalBudgetEntry {
  totalIncome: number
  month: number
  year: number
}

export interface StoredEnvelope extends Omit<Envelope, 'createdAt'> {
  createdAt: string
}

export interface StoredTransaction extends Omit<Transaction, 'transactedAt' | 'createdAt'> {
  transactedAt: string
  createdAt: string
}

export interface LocalData {
  profile: LocalProfile
  budgets: Record<string, LocalBudgetEntry>
  envelopes: StoredEnvelope[]
  transactions: StoredTransaction[]
}
