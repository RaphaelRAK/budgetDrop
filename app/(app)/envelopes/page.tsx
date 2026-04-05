'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, X } from 'lucide-react'
import { useBudgetStore } from '@/lib/store'
import { EnvelopeCard } from '@/components/EnvelopeCard'
import { Header } from '@/components/Header'
import { toast } from 'sonner'

const EMOJI_OPTIONS = ['🏠', '🛒', '🚇', '🎉', '💪', '💊', '💰', '🍽️', '👕', '📱', '✈️', '🎬', '🐾', '🎓', '💆']
const COLOR_OPTIONS = ['#1B4FD8', '#16A34A', '#D97706', '#DC2626', '#7C3AED', '#0891B2', '#DB2777', '#EA580C']

interface AddEnvelopeSheetProps {
  open: boolean
  onClose: () => void
}

function AddEnvelopeSheet({ open, onClose }: AddEnvelopeSheetProps) {
  const addEnvelope = useBudgetStore((s) => s.addEnvelope)
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('🏠')
  const [color, setColor] = useState('#1B4FD8')
  const [allocated, setAllocated] = useState('')

  function handleAdd() {
    if (!name.trim()) { toast.error("Entrez un nom pour l'enveloppe"); return }
    const amount = parseFloat(allocated)
    if (isNaN(amount) || amount < 0) { toast.error('Montant invalide'); return }

    addEnvelope({ name: name.trim(), icon, color, allocated: amount })
    toast.success(`Enveloppe "${name.trim()}" créée`)
    setName(''); setIcon('🏠'); setColor('#1B4FD8'); setAllocated('')
    onClose()
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 transition-opacity duration-200" style={{ opacity: open ? 1 : 0, pointerEvents: open ? 'auto' : 'none' }} onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white overflow-y-auto" style={{ borderRadius: '24px 24px 0 0', maxWidth: '430px', margin: '0 auto', maxHeight: '90vh', transform: open ? 'translateY(0)' : 'translateY(100%)', transition: 'transform 200ms ease', paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="flex justify-center pt-3"><div style={{ width: '32px', height: '4px', borderRadius: '2px', backgroundColor: '#E2E8F0' }} /></div>
        <div className="flex items-center justify-between px-4 py-4">
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1E293B' }}>Nouvelle enveloppe</h2>
          <button onClick={onClose} className="p-1.5 rounded-[10px] hover:bg-[#F1F5F9]"><X size={18} color="#64748B" /></button>
        </div>

        <div className="px-4 flex flex-col gap-4 pb-8">
          <div>
            <label style={{ fontSize: '10px', fontWeight: '600', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#64748B', display: 'block', marginBottom: '6px' }}>Nom</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Courses, Loyer..." className="w-full px-4 py-3 outline-none" style={{ backgroundColor: '#F1F5F9', borderRadius: '14px', fontSize: '15px', color: '#1E293B', border: 'none' }} />
          </div>

          <div>
            <label style={{ fontSize: '10px', fontWeight: '600', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#64748B', display: 'block', marginBottom: '8px' }}>Icône</label>
            <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(8, 1fr)' }}>
              {EMOJI_OPTIONS.map((emoji) => (
                <button key={emoji} onClick={() => setIcon(emoji)} className="flex items-center justify-center transition-all duration-200 active:scale-95" style={{ height: '44px', borderRadius: '10px', fontSize: '22px', backgroundColor: icon === emoji ? '#EEF2FF' : '#F8FAFC', border: icon === emoji ? '1.5px solid #1B4FD8' : '0.5px solid #E2E8F0' }}>
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ fontSize: '10px', fontWeight: '600', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#64748B', display: 'block', marginBottom: '8px' }}>Couleur</label>
            <div className="flex gap-3 flex-wrap">
              {COLOR_OPTIONS.map((c) => (
                <button key={c} onClick={() => setColor(c)} style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: c, border: color === c ? '3px solid #1E293B' : '2px solid transparent' }} />
              ))}
            </div>
          </div>

          <div>
            <label style={{ fontSize: '10px', fontWeight: '600', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#64748B', display: 'block', marginBottom: '6px' }}>Budget mensuel (€)</label>
            <input type="number" value={allocated} onChange={(e) => setAllocated(e.target.value)} placeholder="0" inputMode="decimal" min="0" className="w-full px-4 py-3 outline-none" style={{ backgroundColor: '#F1F5F9', borderRadius: '14px', fontSize: '15px', color: '#1E293B', border: 'none' }} />
          </div>

          <button onClick={handleAdd} className="w-full py-4 font-semibold transition-all duration-200 active:scale-[0.98]" style={{ backgroundColor: '#1B4FD8', borderRadius: '28px', color: '#ffffff', fontSize: '15px', fontWeight: '600', border: 'none' }}>
            Ajouter
          </button>
        </div>
      </div>
    </>
  )
}

export default function EnvelopesPage() {
  const router = useRouter()
  const { envelopes, transactions } = useBudgetStore()
  const [showAdd, setShowAdd] = useState(false)

  function getSpent(envelopeId: string): number {
    return transactions.filter((t) => t.envelopeId === envelopeId).reduce((sum, t) => sum + t.amount, 0)
  }

  return (
    <div>
      <Header
        title="Mes enveloppes"
        rightElement={
          <button onClick={() => setShowAdd(true)} className="flex items-center justify-center w-9 h-9 transition-all duration-200 active:scale-95" style={{ backgroundColor: '#1B4FD8', borderRadius: '10px', border: 'none' }}>
            <Plus size={18} color="#ffffff" strokeWidth={2.5} />
          </button>
        }
      />

      <div className="p-4">
        {envelopes.length === 0 ? (
          <div className="text-center py-16" style={{ border: '0.5px dashed #E2E8F0', borderRadius: '18px' }}>
            <p style={{ fontSize: '16px', fontWeight: '600', color: '#1E293B', marginBottom: '6px' }}>Aucune enveloppe</p>
            <p style={{ fontSize: '14px', color: '#94A3B8', marginBottom: '20px' }}>Créez votre première enveloppe budgétaire</p>
            <button onClick={() => setShowAdd(true)} style={{ backgroundColor: '#1B4FD8', borderRadius: '28px', color: '#ffffff', fontSize: '14px', fontWeight: '600', padding: '10px 24px', border: 'none' }}>
              Créer une enveloppe
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {envelopes.map((envelope) => (
              <EnvelopeCard key={envelope.id} envelope={envelope} spent={getSpent(envelope.id)} onClick={() => router.push(`/envelopes/${envelope.id}`)} />
            ))}
          </div>
        )}
      </div>

      <AddEnvelopeSheet open={showAdd} onClose={() => setShowAdd(false)} />
    </div>
  )
}
