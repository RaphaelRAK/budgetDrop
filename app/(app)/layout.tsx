'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { BottomNav } from '@/components/BottomNav'
import { QuickAddSheet } from '@/components/QuickAddSheet'
import { DemoBanner } from '@/components/DemoBanner'
import { BudgetProvider } from '@/providers/BudgetProvider'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [quickAddOpen, setQuickAddOpen] = useState(false)

  return (
    <BudgetProvider>
      <div className="min-h-screen bg-background">
        <main
          className="bg-background"
          style={{ maxWidth: '430px', margin: '0 auto', minHeight: '100vh', paddingBottom: '60px' }}
        >
          {children}
        </main>

        {/* FAB */}
        <div
          className="fixed z-30"
          style={{
            bottom: '116px', // 60px nav + 48px banner + 8px gap (banner may be hidden but gap is fine)
            left: '50%',
            transform: 'translateX(-50%)',
            maxWidth: '430px',
            width: '100%',
            display: 'flex',
            justifyContent: 'flex-end',
            paddingRight: '20px',
          }}
        >
          <button
            onClick={() => setQuickAddOpen(true)}
            className="flex items-center justify-center transition-all duration-200 active:scale-95"
            style={{ width: '56px', height: '56px', borderRadius: '18px', backgroundColor: '#1B4FD8', border: 'none' }}
            aria-label="Ajouter une dépense"
          >
            <Plus size={24} color="#ffffff" strokeWidth={2.5} />
          </button>
        </div>

        <DemoBanner />
        <BottomNav />
        <QuickAddSheet open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
      </div>
    </BudgetProvider>
  )
}
