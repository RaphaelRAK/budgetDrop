'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

interface HeaderProps {
  title: string
  showBack?: boolean
  rightElement?: React.ReactNode
}

export function Header({ title, showBack = false, rightElement }: HeaderProps) {
  const router = useRouter()

  return (
    <header
      className="sticky top-0 z-30 bg-white flex items-center px-4"
      style={{ borderBottom: '0.5px solid #E2E8F0', height: '56px' }}
    >
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-3 flex-1">
          {showBack && (
            <button
              onClick={() => router.back()}
              className="flex items-center justify-center w-8 h-8 rounded-input transition-colors duration-200 hover:bg-[#F1F5F9] -ml-1"
              aria-label="Retour"
            >
              <ArrowLeft size={20} style={{ color: '#1E293B' }} />
            </button>
          )}
          <h1
            style={{
              fontSize: '22px',
              fontWeight: '700',
              color: '#1E293B',
              lineHeight: 1.2,
            }}
          >
            {title}
          </h1>
        </div>
        {rightElement && <div className="flex items-center">{rightElement}</div>}
      </div>
    </header>
  )
}
