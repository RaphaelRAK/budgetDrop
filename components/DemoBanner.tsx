'use client'

import { useBudgetStore } from '@/lib/store'

export function DemoBanner() {
  const { mode, changeCount, saveToLocal } = useBudgetStore()

  if (mode !== 'demo' || changeCount === 0) return null

  return (
    <div
      className="fixed z-20 flex items-center justify-between px-4"
      style={{
        bottom: '60px',       // sits directly above the BottomNav
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: '430px',
        height: '48px',
        backgroundColor: '#1E293B',
        borderTop: '0.5px solid rgba(255,255,255,0.08)',
      }}
    >
      <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.3 }}>
        Rechargement = données perdues
      </p>
      <button
        onClick={saveToLocal}
        className="flex items-center gap-1.5 transition-opacity duration-200 hover:opacity-80 active:scale-95"
        style={{
          backgroundColor: '#1B4FD8',
          borderRadius: '20px',
          padding: '6px 14px',
          fontSize: '12px',
          fontWeight: '600',
          color: '#ffffff',
          border: 'none',
          whiteSpace: 'nowrap',
        }}
      >
        Sauvegarder →
      </button>
    </div>
  )
}
