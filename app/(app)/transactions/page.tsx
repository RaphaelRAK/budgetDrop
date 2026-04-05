'use client'

import { useState } from 'react'
import { format, isToday, isYesterday, addMonths, subMonths, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useBudgetStore } from '@/lib/store'
import { TransactionRow } from '@/components/TransactionRow'
import type { Transaction } from '@/lib/types'

function getGroupLabel(date: Date): string {
  if (isToday(date)) return "Aujourd'hui"
  if (isYesterday(date)) return 'Hier'
  return format(date, 'dd MMMM', { locale: fr })
}

function groupTransactionsByDay(transactions: Transaction[]): Array<{ label: string; transactions: Transaction[] }> {
  const groups: Map<string, Transaction[]> = new Map()
  for (const tx of transactions) {
    const key = format(tx.transactedAt, 'yyyy-MM-dd')
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(tx)
  }
  return Array.from(groups.entries()).map(([key, txs]) => ({
    label: getGroupLabel(parseISO(key)),
    transactions: txs,
  }))
}

export default function TransactionsPage() {
  const transactions = useBudgetStore((s) => s.transactions)
  const [currentDate, setCurrentDate] = useState(new Date())
  const currentMonth = format(currentDate, 'yyyy-MM')

  const monthTransactions = transactions.filter((t) => t.month === currentMonth)
  const groups = groupTransactionsByDay(monthTransactions)

  const monthLabel = format(currentDate, 'MMMM yyyy', { locale: fr })
  const isCurrentMonth = format(new Date(), 'yyyy-MM') === currentMonth

  return (
    <div>
      {/* Month picker header */}
      <div
        className="sticky top-0 z-30 bg-white flex items-center justify-between px-4"
        style={{ borderBottom: '0.5px solid #E2E8F0', height: '56px' }}
      >
        <button
          onClick={() => setCurrentDate((d) => subMonths(d, 1))}
          className="p-2 rounded-input hover:bg-[#F1F5F9] transition-colors duration-200"
        >
          <ChevronLeft size={20} color="#1E293B" />
        </button>

        <h1
          style={{
            fontSize: '16px',
            fontWeight: '700',
            color: '#1E293B',
            textTransform: 'capitalize',
          }}
        >
          {monthLabel}
        </h1>

        <button
          onClick={() => setCurrentDate((d) => addMonths(d, 1))}
          disabled={isCurrentMonth}
          className="p-2 rounded-input hover:bg-[#F1F5F9] transition-colors duration-200 disabled:opacity-30"
        >
          <ChevronRight size={20} color="#1E293B" />
        </button>
      </div>

      <div className="px-4 pt-4">
        {groups.length === 0 ? (
          <div className="text-center py-20">
            <p style={{ fontSize: '48px', marginBottom: '12px' }}>📭</p>
            <p style={{ fontSize: '16px', fontWeight: '600', color: '#1E293B', marginBottom: '6px' }}>
              Aucune dépense ce mois-ci
            </p>
            <p style={{ fontSize: '14px', color: '#94A3B8' }}>
              Ajoutez une dépense en appuyant sur &ldquo;+&rdquo;
            </p>
          </div>
        ) : (
          <div className="pb-4">
            {groups.map((group) => (
              <div key={group.label} className="mb-4">
                <p
                  style={{
                    fontSize: '10px',
                    fontWeight: '600',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: '#94A3B8',
                    marginBottom: '4px',
                    paddingTop: '8px',
                  }}
                >
                  {group.label}
                </p>
                {group.transactions.map((tx) => (
                  <TransactionRow key={tx.id} transaction={tx} />
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
