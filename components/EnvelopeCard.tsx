'use client'

import type { Envelope } from '@/lib/types'

interface EnvelopeCardProps {
  envelope: Envelope
  spent: number
  onClick?: () => void
}

function hexToRgba(hex: string, alpha: number): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return `rgba(27, 79, 216, ${alpha})`
  const r = parseInt(result[1], 16)
  const g = parseInt(result[2], 16)
  const b = parseInt(result[3], 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function formatAmount(amount: number): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount)
}

export function EnvelopeCard({ envelope, spent, onClick }: EnvelopeCardProps) {
  const remaining = envelope.allocated - spent
  const percentage = envelope.allocated > 0 ? (spent / envelope.allocated) * 100 : 0
  const cappedPercentage = Math.min(percentage, 100)

  const isWarning = percentage >= 80 && percentage <= 100
  const isDanger = percentage > 100

  let progressColor = '#1B4FD8'
  let amountColor = '#1B4FD8'
  if (isWarning) {
    progressColor = '#D97706'
    amountColor = '#D97706'
  }
  if (isDanger) {
    progressColor = '#DC2626'
    amountColor = '#DC2626'
  }

  return (
    <div
      onClick={onClick}
      className="bg-white cursor-pointer transition-all duration-200 active:scale-[0.98]"
      style={{
        border: '0.5px solid #E2E8F0',
        borderRadius: '18px',
        padding: '16px',
      }}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div
          className="flex items-center justify-center flex-shrink-0"
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '10px',
            backgroundColor: hexToRgba(envelope.color, 0.15),
            fontSize: '22px',
          }}
        >
          {envelope.icon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <span
              className="truncate"
              style={{ fontSize: '14px', fontWeight: '600', color: '#1E293B' }}
            >
              {envelope.name}
            </span>
            <div className="flex items-center gap-1 ml-2 flex-shrink-0">
              {isWarning && (
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: '600',
                    color: '#D97706',
                    backgroundColor: '#FEF3C7',
                    borderRadius: '6px',
                    padding: '2px 6px',
                  }}
                >
                  Attention
                </span>
              )}
              {isDanger && (
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: '600',
                    color: '#DC2626',
                    backgroundColor: '#FEE2E2',
                    borderRadius: '6px',
                    padding: '2px 6px',
                  }}
                >
                  Dépassé
                </span>
              )}
            </div>
          </div>

          {/* Progress bar */}
          <div
            className="w-full overflow-hidden mb-1.5"
            style={{ height: '4px', borderRadius: '2px', backgroundColor: '#F1F5F9' }}
          >
            <div
              style={{
                width: `${cappedPercentage}%`,
                height: '100%',
                borderRadius: '2px',
                backgroundColor: progressColor,
                transition: 'width 200ms ease',
              }}
            />
          </div>

          <div className="flex items-center justify-between">
            <span style={{ fontSize: '12px', color: '#94A3B8' }}>
              {formatAmount(spent)} dépensé
            </span>
            <div className="flex items-center gap-1.5">
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: amountColor,
                }}
              >
                {formatAmount(remaining)}
              </span>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: '600',
                  color: amountColor,
                  backgroundColor: isDanger ? '#FEE2E2' : isWarning ? '#FEF3C7' : '#EEF2FF',
                  borderRadius: '6px',
                  padding: '1px 5px',
                }}
              >
                {Math.round(percentage)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
