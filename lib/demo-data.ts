import { format, subDays } from 'date-fns'
import type { Envelope, Transaction } from './types'

// Computed at module load — stable for the lifetime of the process
const TODAY = new Date()
const MONTH = format(TODAY, 'yyyy-MM')

// ── Raw shape (no createdAt, transactedAt as ISO string) ──────────────────────

const RAW_ENVELOPES = [
  { id: 'env-1', name: 'Loyer',     icon: '🏠', color: '#1B4FD8', allocated: 750, sortOrder: 0, isActive: true },
  { id: 'env-2', name: 'Courses',   icon: '🛒', color: '#1B4FD8', allocated: 300, sortOrder: 1, isActive: true },
  { id: 'env-3', name: 'Transport', icon: '🚇', color: '#0891B2', allocated: 100, sortOrder: 2, isActive: true },
  { id: 'env-4', name: 'Sorties',   icon: '🎉', color: '#7C3AED', allocated: 150, sortOrder: 3, isActive: true },
  { id: 'env-5', name: 'Épargne',   icon: '💰', color: '#16A34A', allocated: 200, sortOrder: 4, isActive: true },
  { id: 'env-6', name: 'Loisirs',   icon: '🎮', color: '#DC2626', allocated: 100, sortOrder: 5, isActive: true },
]

// Expected states:
// Loyer     750/750  → 100% (full, blue)
// Courses   212/300  → 71%  (normal, blue)   87+34+91
// Transport  86/100  → 86%  (warning, orange)
// Sorties    57/150  → 38%  (normal, blue)   38+19
// Épargne     0/200  → 0%   (empty)
// Loisirs   119/100  → 119% (danger, red)    79+40
const RAW_TRANSACTIONS = [
  { id: 'tx-1', envelopeId: 'env-1', envelopeName: 'Loyer',     envelopeIcon: '🏠', amount: 750, label: 'Virement loyer',   month: MONTH, transactedAt: subDays(TODAY, 2).toISOString() },
  { id: 'tx-2', envelopeId: 'env-2', envelopeName: 'Courses',   envelopeIcon: '🛒', amount: 87,  label: 'Auchan',           month: MONTH, transactedAt: subDays(TODAY, 1).toISOString() },
  { id: 'tx-3', envelopeId: 'env-2', envelopeName: 'Courses',   envelopeIcon: '🛒', amount: 34,  label: 'Monoprix',         month: MONTH, transactedAt: subDays(TODAY, 3).toISOString() },
  { id: 'tx-4', envelopeId: 'env-2', envelopeName: 'Courses',   envelopeIcon: '🛒', amount: 91,  label: 'Carrefour',        month: MONTH, transactedAt: subDays(TODAY, 6).toISOString() },
  { id: 'tx-5', envelopeId: 'env-3', envelopeName: 'Transport', envelopeIcon: '🚇', amount: 86,  label: 'Navigo mensuel',   month: MONTH, transactedAt: subDays(TODAY, 5).toISOString() },
  { id: 'tx-6', envelopeId: 'env-4', envelopeName: 'Sorties',   envelopeIcon: '🎉', amount: 38,  label: 'ReZinc',           month: MONTH, transactedAt: subDays(TODAY, 2).toISOString() },
  { id: 'tx-7', envelopeId: 'env-4', envelopeName: 'Sorties',   envelopeIcon: '🎉', amount: 19,  label: 'Cinéma UGC',       month: MONTH, transactedAt: subDays(TODAY, 4).toISOString() },
  { id: 'tx-8', envelopeId: 'env-6', envelopeName: 'Loisirs',   envelopeIcon: '🎮', amount: 79,  label: 'PlayStation Store',month: MONTH, transactedAt: subDays(TODAY, 3).toISOString() },
  { id: 'tx-9', envelopeId: 'env-6', envelopeName: 'Loisirs',   envelopeIcon: '🎮', amount: 40,  label: 'Netflix + Spotify',month: MONTH, transactedAt: subDays(TODAY, 7).toISOString() },
]

// ── Hydrated (Date objects, ready for the store) ──────────────────────────────

export const DEMO_PROFILE = { name: 'vous', currency: 'EUR' } as const

export const DEMO_BUDGET = {
  totalIncome: 2200,
  month: TODAY.getMonth() + 1,
  year: TODAY.getFullYear(),
} as const

/** Returns fresh Date instances every call — safe to mutate in the store */
export function getDemoEnvelopes(): Envelope[] {
  return RAW_ENVELOPES.map((e) => ({ ...e, createdAt: new Date() }))
}

export function getDemoTransactions(): Transaction[] {
  return RAW_TRANSACTIONS.map((t) => ({
    ...t,
    transactedAt: new Date(t.transactedAt),
    createdAt: new Date(),
  }))
}
