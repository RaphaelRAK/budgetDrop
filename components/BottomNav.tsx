'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Archive, Clock, Settings } from 'lucide-react'

const navItems = [
  { href: '/', label: 'Accueil', icon: Home },
  { href: '/envelopes', label: 'Enveloppes', icon: Archive },
  { href: '/transactions', label: 'Historique', icon: Clock },
  { href: '/settings', label: 'Réglages', icon: Settings },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bg-white"
      style={{ borderTop: '0.5px solid #E2E8F0', height: '60px' }}
    >
      <div className="max-w-[430px] mx-auto h-full flex items-center justify-around px-2">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || (href !== '/' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors duration-200"
            >
              <Icon
                size={20}
                style={{ color: isActive ? '#1B4FD8' : '#94A3B8' }}
                strokeWidth={isActive ? 2.5 : 1.8}
              />
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: '600',
                  letterSpacing: '0.04em',
                  color: isActive ? '#1B4FD8' : '#94A3B8',
                }}
              >
                {label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
