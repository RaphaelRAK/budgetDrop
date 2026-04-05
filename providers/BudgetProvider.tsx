'use client'

import { useEffect } from 'react'
import { useBudgetStore } from '@/lib/store'

/**
 * Runs once on mount.  If 'budgetdrop_v1' exists in localStorage the store
 * switches to 'local' mode and loads the saved data.  Otherwise the store
 * keeps its default demo state — nothing to do.
 */
const STORE_VERSION = 2

export function BudgetProvider({ children }: { children: React.ReactNode }) {
  const loadFromLocal = useBudgetStore((s) => s.loadFromLocal)

  useEffect(() => {
    // Wipe localStorage written by older versions of the app
    const storedVersion = Number(localStorage.getItem('budgetdrop_version') ?? 0)
    if (storedVersion < STORE_VERSION) {
      localStorage.removeItem('budgetdrop_v1')
      localStorage.setItem('budgetdrop_version', String(STORE_VERSION))
      return // stay in demo mode with fresh data
    }
    loadFromLocal()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return <>{children}</>
}
