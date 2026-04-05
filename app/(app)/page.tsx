'use client'

import { useRouter } from 'next/navigation'
import { useBudgetStore } from '@/lib/store'
import { EnvelopeCard } from '@/components/EnvelopeCard'

function formatAmount(amount: number, currency = 'EUR'): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(amount)
}

export default function DashboardPage() {
  const router = useRouter()
  const { profile, budget, envelopes, transactions } = useBudgetStore()

  const activeEnvelopes = envelopes.filter((e) => e.isActive)
  const totalSpent = transactions.reduce((sum, t) => sum + t.amount, 0)
  const available = budget.totalIncome - totalSpent

  function getSpent(envelopeId: string): number {
    return transactions
      .filter((t) => t.envelopeId === envelopeId)
      .reduce((sum, t) => sum + t.amount, 0)
  }

  return (
    <div>
      {/* Blue header card */}
      <div style={{ backgroundColor: '#1B4FD8', borderRadius: '0 0 24px 24px', padding: '20px 16px 24px' }}>
        <p style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.8)', marginBottom: '6px', letterSpacing: '0.04em' }}>
          Bonjour {profile.name}
        </p>
        <p style={{ fontSize: '36px', fontWeight: '700', letterSpacing: '-0.5px', color: '#ffffff', lineHeight: 1.1, marginBottom: '6px' }}>
          {formatAmount(available, profile.currency)}
        </p>
        <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.7)', marginBottom: '12px' }}>
          disponible ce mois-ci
        </p>
        <div className="flex gap-2 flex-wrap">
          <span style={{ fontSize: '12px', color: '#ffffff', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: '6px', padding: '4px 10px' }}>
            Dépensé · {formatAmount(totalSpent, profile.currency)}
          </span>
          <span style={{ fontSize: '12px', color: '#ffffff', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: '6px', padding: '4px 10px' }}>
            Enveloppes · {activeEnvelopes.length} actives
          </span>
        </div>
      </div>

      {/* Envelopes section */}
      <div className="px-4 pt-6">
        <p style={{ fontSize: '10px', fontWeight: '600', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#94A3B8', marginBottom: '12px' }}>
          Mes enveloppes
        </p>

        {activeEnvelopes.length === 0 ? (
          <div className="text-center py-12" style={{ border: '0.5px dashed #E2E8F0', borderRadius: '18px' }}>
            <p style={{ fontSize: '16px', fontWeight: '600', color: '#1E293B', marginBottom: '6px' }}>
              Aucune enveloppe
            </p>
            <p style={{ fontSize: '14px', color: '#94A3B8', marginBottom: '20px' }}>
              Créez vos premières enveloppes budgétaires
            </p>
            <button
              onClick={() => router.push('/envelopes')}
              className="transition-all duration-200 active:scale-95"
              style={{ backgroundColor: '#1B4FD8', borderRadius: '28px', color: '#ffffff', fontSize: '14px', fontWeight: '600', padding: '10px 24px', border: 'none' }}
            >
              Créer une enveloppe
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3 pb-4">
            {activeEnvelopes.map((envelope) => (
              <EnvelopeCard
                key={envelope.id}
                envelope={envelope}
                spent={getSpent(envelope.id)}
                onClick={() => router.push(`/envelopes/${envelope.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
