'use client'

import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import type { Transaction } from '@/lib/types'

interface TransactionRowProps {
  transaction: Transaction
  onDelete?: () => void
}

function formatAmount(amount: number): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount)
}

export function TransactionRow({ transaction, onDelete }: TransactionRowProps) {
  return (
    <div
      className="flex items-center gap-3 py-3"
      style={{ borderBottom: '0.5px solid #E2E8F0' }}
    >
      {/* Icon */}
      <div
        className="flex items-center justify-center flex-shrink-0"
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '10px',
          backgroundColor: '#EEF2FF',
          fontSize: '20px',
        }}
      >
        {transaction.envelopeIcon}
      </div>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        <p
          className="truncate"
          style={{ fontSize: '14px', fontWeight: '500', color: '#1E293B' }}
        >
          {transaction.label}
        </p>
        <span
          style={{
            fontSize: '10px',
            fontWeight: '600',
            color: '#1B4FD8',
            backgroundColor: '#EEF2FF',
            borderRadius: '6px',
            padding: '1px 6px',
            display: 'inline-block',
            marginTop: '2px',
          }}
        >
          {transaction.envelopeName}
        </span>
      </div>

      {/* Amount + time */}
      <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
        <span style={{ fontSize: '15px', fontWeight: '600', color: '#1E293B' }}>
          −{formatAmount(transaction.amount)}
        </span>
        <span style={{ fontSize: '12px', color: '#94A3B8' }}>
          {format(transaction.transactedAt, 'HH:mm', { locale: fr })}
        </span>
        {onDelete && (
          <button
            onClick={onDelete}
            className="text-danger hover:opacity-80 transition-opacity"
            style={{ fontSize: '10px', color: '#DC2626', marginTop: '2px' }}
          >
            Supprimer
          </button>
        )}
      </div>
    </div>
  )
}
