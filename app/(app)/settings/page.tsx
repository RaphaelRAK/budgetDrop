'use client'

import { useState } from 'react'
import { format, addMonths } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useBudgetStore } from '@/lib/store'
import { Header } from '@/components/Header'
import { ThemeToggle } from '@/components/ThemeToggle'
import { toast } from 'sonner'

const CURRENCIES = [
  { code: 'EUR', label: 'Euro (€)' },
  { code: 'USD', label: 'Dollar ($)' },
  { code: 'GBP', label: 'Livre sterling (£)' },
  { code: 'CHF', label: 'Franc suisse (CHF)' },
]

interface NewMonthDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  monthName: string
}

function NewMonthDialog({ open, onClose, onConfirm, monthName }: NewMonthDialogProps) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white w-full max-w-[320px] p-6" style={{ borderRadius: '18px', border: '0.5px solid #E2E8F0' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1E293B', marginBottom: '8px' }}>
          Commencer {monthName} ?
        </h3>
        <p style={{ fontSize: '14px', color: '#64748B', marginBottom: '20px' }}>
          Vos enveloppes seront conservées et un nouveau budget sera créé.
        </p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3" style={{ backgroundColor: '#F1F5F9', borderRadius: '14px', fontSize: '14px', fontWeight: '600', color: '#1E293B', border: 'none' }}>
            Annuler
          </button>
          <button onClick={onConfirm} className="flex-1 py-3" style={{ backgroundColor: '#D97706', borderRadius: '14px', fontSize: '14px', fontWeight: '600', color: '#ffffff', border: 'none' }}>
            Confirmer
          </button>
        </div>
      </div>
    </div>
  )
}

export default function SettingsPage() {
  const { profile, updateProfile, updateBudget } = useBudgetStore()
  const [showNewMonth, setShowNewMonth] = useState(false)

  const nextMonth = addMonths(new Date(), 1)
  const nextMonthLabel = format(nextMonth, 'MMMM yyyy', { locale: fr })

  const initials = profile.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?'

  function handleCurrencyChange(newCurrency: string) {
    updateProfile({ currency: newCurrency })
    toast.success('Devise mise à jour')
  }

  function handleNewMonth() {
    updateBudget(0)
    toast.success(`${nextMonthLabel} est prêt !`)
    setShowNewMonth(false)
  }

  const sectionLabel = {
    fontSize: '10px',
    fontWeight: '600' as const,
    letterSpacing: '0.08em',
    textTransform: 'uppercase' as const,
    color: '#94A3B8',
    marginBottom: '8px',
    paddingLeft: '4px',
  }

  return (
    <div>
      <Header title="Réglages" rightElement={<ThemeToggle />} />

      <div className="px-4 pt-4 pb-8 flex flex-col gap-6">
        {/* Profile */}
        <div>
          <p style={sectionLabel}>Profil</p>
          <div className="bg-white p-4 flex items-center gap-4" style={{ border: '0.5px solid #E2E8F0', borderRadius: '18px' }}>
            <div className="flex items-center justify-center flex-shrink-0" style={{ width: '52px', height: '52px', borderRadius: '50%', backgroundColor: '#EEF2FF' }}>
              <span style={{ fontSize: '18px', fontWeight: '700', color: '#1B4FD8' }}>{initials}</span>
            </div>
            <div>
              <p style={{ fontSize: '16px', fontWeight: '600', color: '#1E293B' }}>{profile.name}</p>
              <p style={{ fontSize: '13px', color: '#94A3B8' }}>Mode local</p>
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div>
          <p style={sectionLabel}>Préférences</p>
          <div className="bg-white" style={{ border: '0.5px solid #E2E8F0', borderRadius: '18px', overflow: 'hidden' }}>
            {/* Apparence */}
            <div className="flex items-center justify-between px-4 py-3.5" style={{ borderBottom: '0.5px solid #E2E8F0' }}>
              <p style={{ fontSize: '14px', fontWeight: '500', color: '#1E293B' }}>Apparence</p>
              <ThemeToggle />
            </div>

            <div className="p-4">
              <p style={{ fontSize: '13px', fontWeight: '600', color: '#64748B', marginBottom: '8px' }}>Devise</p>
              <div className="grid gap-2">
                {CURRENCIES.map((c) => (
                  <button
                    key={c.code}
                    onClick={() => handleCurrencyChange(c.code)}
                    className="flex items-center justify-between px-4 py-3 transition-all duration-200"
                    style={{
                      borderRadius: '10px',
                      backgroundColor: profile.currency === c.code ? '#EEF2FF' : '#F8FAFC',
                      border: profile.currency === c.code ? '1px solid #1B4FD8' : '0.5px solid #E2E8F0',
                    }}
                  >
                    <span style={{ fontSize: '14px', color: '#1E293B' }}>{c.label}</span>
                    {profile.currency === c.code && (
                      <span style={{ fontSize: '16px', color: '#1B4FD8' }}>✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* New month */}
        <div>
          <p style={sectionLabel}>Budget</p>
          <button
            onClick={() => setShowNewMonth(true)}
            className="w-full py-4 flex items-center justify-between px-4 transition-all duration-200 active:scale-[0.98]"
            style={{ backgroundColor: '#FFFBEB', borderRadius: '14px', border: '0.5px solid #D97706' }}
          >
            <div className="text-left">
              <p style={{ fontSize: '14px', fontWeight: '600', color: '#D97706' }}>Commencer un nouveau mois</p>
              <p style={{ fontSize: '12px', color: '#92400E' }}>Préparer {nextMonthLabel}</p>
            </div>
            <span style={{ fontSize: '18px' }}>📅</span>
          </button>
        </div>

        {/* Version */}
        <p style={{ fontSize: '12px', color: '#94A3B8', textAlign: 'center' }}>v1.0.0</p>
      </div>

      <NewMonthDialog
        open={showNewMonth}
        onClose={() => setShowNewMonth(false)}
        onConfirm={handleNewMonth}
        monthName={nextMonthLabel}
      />
    </div>
  )
}
