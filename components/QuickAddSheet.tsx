'use client'

import { useState, useEffect, useCallback } from 'react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { useBudgetStore } from '@/lib/store'

interface QuickAddSheetProps {
  open: boolean
  onClose: () => void
}

function formatAmount(amount: number): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount)
}

export function QuickAddSheet({ open, onClose }: QuickAddSheetProps) {
  const { envelopes, transactions, addTransaction } = useBudgetStore()

  const [amountStr, setAmountStr] = useState('0')
  const [selectedEnvelopeId, setSelectedEnvelopeId] = useState<string>('')
  const [label, setLabel] = useState('')

  const activeEnvelopes = envelopes.filter((e) => e.isActive)

  useEffect(() => {
    if (open) {
      setAmountStr('0')
      setLabel('')
      if (activeEnvelopes.length > 0 && !selectedEnvelopeId) {
        setSelectedEnvelopeId(activeEnvelopes[0].id)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const handleNumpad = useCallback((key: string) => {
    if (key === 'backspace') {
      setAmountStr((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)))
      return
    }
    if (key === '.') {
      setAmountStr((prev) => (prev.includes('.') ? prev : prev + '.'))
      return
    }
    setAmountStr((prev) => {
      if (prev === '0') return key
      if (prev.includes('.')) {
        const parts = prev.split('.')
        if (parts[1].length >= 2) return prev
      }
      return prev + key
    })
  }, [])

  const handleConfirm = () => {
    const amount = parseFloat(amountStr)
    if (isNaN(amount) || amount <= 0) { toast.error('Montant invalide'); return }
    if (!selectedEnvelopeId) { toast.error('Sélectionnez une enveloppe'); return }

    const envelope = activeEnvelopes.find((e) => e.id === selectedEnvelopeId)
    if (!envelope) return

    const currentMonth = format(new Date(), 'yyyy-MM')
    const spent = transactions
      .filter((t) => t.envelopeId === selectedEnvelopeId)
      .reduce((sum, t) => sum + t.amount, 0)
    const remaining = envelope.allocated - spent - amount

    addTransaction({
      envelopeId: envelope.id,
      envelopeName: envelope.name,
      envelopeIcon: envelope.icon,
      amount,
      label: label || 'Dépense',
      month: currentMonth,
      transactedAt: new Date(),
    })

    toast.success(
      `−${formatAmount(amount)} · Il reste ${formatAmount(remaining)} dans ${envelope.name}`,
    )
    onClose()
  }

  const numpadKeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓']

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40 transition-opacity duration-200"
        style={{ opacity: open ? 1 : 0, pointerEvents: open ? 'auto' : 'none' }}
        onClick={onClose}
      />

      {/* Sheet */}
      <div
        className="fixed bottom-0 left-0 right-0 z-50 bg-white"
        style={{
          borderRadius: '24px 24px 0 0',
          maxWidth: '430px',
          margin: '0 auto',
          transform: open ? 'translateY(0)' : 'translateY(100%)',
          transition: 'transform 200ms ease',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div style={{ width: '32px', height: '4px', borderRadius: '2px', backgroundColor: '#E2E8F0' }} />
        </div>

        {/* Amount display */}
        <div className="text-center py-4 px-4">
          <span style={{ fontSize: '40px', fontWeight: '700', letterSpacing: '-0.5px', color: '#1E293B' }}>
            € {amountStr === '0' ? '0' : parseFloat(amountStr) || amountStr}
          </span>
        </div>

        {/* Envelope selector */}
        <div className="px-4 mb-3">
          {activeEnvelopes.length === 0 ? (
            <p style={{ fontSize: '13px', color: '#94A3B8', textAlign: 'center', padding: '8px 0' }}>
              Créez d&apos;abord une enveloppe
            </p>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
              {activeEnvelopes.map((env) => (
                <button
                  key={env.id}
                  onClick={() => setSelectedEnvelopeId(env.id)}
                  className="flex items-center gap-1.5 flex-shrink-0 px-3 py-1.5 transition-all duration-200"
                  style={{
                    borderRadius: '20px',
                    backgroundColor: selectedEnvelopeId === env.id ? '#1B4FD8' : '#F1F5F9',
                    color: selectedEnvelopeId === env.id ? '#ffffff' : '#1E293B',
                    fontSize: '13px',
                    fontWeight: '500',
                    border: 'none',
                  }}
                >
                  <span>{env.icon}</span>
                  <span>{env.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Label input */}
        <div className="px-4 mb-3">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Description (optionnel)"
            className="w-full px-4 py-3 outline-none"
            style={{ backgroundColor: '#F1F5F9', borderRadius: '14px', fontSize: '14px', color: '#1E293B', border: 'none' }}
          />
        </div>

        {/* Numpad */}
        <div className="grid gap-2 px-4 pb-4" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          {numpadKeys.map((key) => {
            const isBackspace = key === '⌫'
            const isConfirm = key === '✓'
            return (
              <button
                key={key}
                onClick={() => {
                  if (isConfirm) handleConfirm()
                  else if (isBackspace) handleNumpad('backspace')
                  else handleNumpad(key)
                }}
                className="flex items-center justify-center transition-all duration-200 active:scale-95"
                style={{
                  height: '56px',
                  borderRadius: '14px',
                  fontSize: isConfirm || isBackspace ? '20px' : '22px',
                  fontWeight: '600',
                  backgroundColor: isConfirm ? '#16A34A' : isBackspace ? '#F1F5F9' : '#F8FAFC',
                  color: isConfirm ? '#ffffff' : '#1E293B',
                  border: isConfirm || isBackspace ? 'none' : '0.5px solid #E2E8F0',
                }}
              >
                {key}
              </button>
            )
          })}
        </div>
      </div>
    </>
  )
}
