import { format, subDays } from 'date-fns'
import { saveLocalData } from './storage'
import type { LocalData } from './types'

export function seedDemoData(): void {
  const now = new Date()
  const monthKey = format(now, 'yyyy-MM')

  const demoData: LocalData = {
    profile: {
      name: 'vous',
      currency: 'EUR',
      firstVisitDate: now.toISOString(),
    },
    budgets: {
      [monthKey]: {
        totalIncome: 2000,
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      },
    },
    envelopes: [
      { id: 'env-1', name: 'Courses',   icon: '🛒', color: '#1B4FD8', allocated: 300, sortOrder: 0, isActive: true, createdAt: now.toISOString() },
      { id: 'env-2', name: 'Transport', icon: '🚇', color: '#0891B2', allocated: 100, sortOrder: 1, isActive: true, createdAt: now.toISOString() },
      { id: 'env-3', name: 'Sorties',   icon: '🎉', color: '#7C3AED', allocated: 150, sortOrder: 2, isActive: true, createdAt: now.toISOString() },
      { id: 'env-4', name: 'Épargne',   icon: '💰', color: '#16A34A', allocated: 200, sortOrder: 3, isActive: true, createdAt: now.toISOString() },
      { id: 'env-5', name: 'Loisirs',   icon: '🎮', color: '#DC2626', allocated: 100, sortOrder: 4, isActive: true, createdAt: now.toISOString() },
    ],
    transactions: [
      // Courses: 67 + 23 = 90 / 300 → 30 % normal
      { id: 'tx-1', envelopeId: 'env-1', envelopeName: 'Courses',   envelopeIcon: '🛒', amount: 67,  label: 'Auchan',            month: monthKey, transactedAt: subDays(now, 0).toISOString(), createdAt: now.toISOString() },
      { id: 'tx-2', envelopeId: 'env-1', envelopeName: 'Courses',   envelopeIcon: '🛒', amount: 23,  label: 'Monoprix',          month: monthKey, transactedAt: subDays(now, 1).toISOString(), createdAt: now.toISOString() },
      // Transport: 86 / 100 → 86 % warning
      { id: 'tx-3', envelopeId: 'env-2', envelopeName: 'Transport', envelopeIcon: '🚇', amount: 86,  label: 'Navigo mensuel',    month: monthKey, transactedAt: subDays(now, 1).toISOString(), createdAt: now.toISOString() },
      // Sorties: 45 + 12 = 57 / 150 → 38 % normal
      { id: 'tx-4', envelopeId: 'env-3', envelopeName: 'Sorties',   envelopeIcon: '🎉', amount: 45,  label: 'Restaurant',        month: monthKey, transactedAt: subDays(now, 2).toISOString(), createdAt: now.toISOString() },
      { id: 'tx-5', envelopeId: 'env-3', envelopeName: 'Sorties',   envelopeIcon: '🎉', amount: 12,  label: 'Cinéma',            month: monthKey, transactedAt: subDays(now, 3).toISOString(), createdAt: now.toISOString() },
      // Loisirs: 119 / 100 → 119 % danger
      { id: 'tx-6', envelopeId: 'env-5', envelopeName: 'Loisirs',   envelopeIcon: '🎮', amount: 119, label: 'PlayStation Store', month: monthKey, transactedAt: subDays(now, 4).toISOString(), createdAt: now.toISOString() },
    ],
  }

  saveLocalData(demoData)
}
