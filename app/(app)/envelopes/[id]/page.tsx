'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Pencil, Trash2, X } from 'lucide-react'
import { useBudgetStore } from '@/lib/store'
import { TransactionRow } from '@/components/TransactionRow'
import { Header } from '@/components/Header'
import type { Envelope } from '@/lib/types'
import { toast } from 'sonner'

const EMOJI_OPTIONS = ['🏠', '🛒', '🚇', '🎉', '💪', '💊', '💰', '🍽️', '👕', '📱', '✈️', '🎬', '🐾', '🎓', '💆']
const COLOR_OPTIONS = ['#1B4FD8', '#16A34A', '#D97706', '#DC2626', '#7C3AED', '#0891B2', '#DB2777', '#EA580C']

function formatAmount(amount: number): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount)
}

interface EditSheetProps {
  open: boolean
  onClose: () => void
  envelope: Envelope
}

function EditSheet({ open, onClose, envelope }: EditSheetProps) {
  const updateEnvelope = useBudgetStore((s) => s.updateEnvelope)
  const [name, setName] = useState(envelope.name)
  const [icon, setIcon] = useState(envelope.icon)
  const [color, setColor] = useState(envelope.color)
  const [allocated, setAllocated] = useState(String(envelope.allocated))

  function handleSave() {
    if (!name.trim()) { toast.error('Entrez un nom'); return }
    const amount = parseFloat(allocated)
    if (isNaN(amount) || amount < 0) { toast.error('Montant invalide'); return }

    updateEnvelope(envelope.id, { name: name.trim(), icon, color, allocated: amount })
    toast.success('Enveloppe mise à jour')
    onClose()
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 transition-opacity duration-200" style={{ opacity: open ? 1 : 0, pointerEvents: open ? 'auto' : 'none' }} onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white overflow-y-auto" style={{ borderRadius: '24px 24px 0 0', maxWidth: '430px', margin: '0 auto', maxHeight: '90vh', transform: open ? 'translateY(0)' : 'translateY(100%)', transition: 'transform 200ms ease', paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="flex justify-center pt-3">
          <div style={{ width: '32px', height: '4px', borderRadius: '2px', backgroundColor: '#E2E8F0' }} />
        </div>
        <div className="flex items-center justify-between px-4 py-4">
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1E293B' }}>Modifier l&apos;enveloppe</h2>
          <button onClick={onClose} className="p-1.5 rounded-[10px] hover:bg-[#F1F5F9]"><X size={18} color="#64748B" /></button>
        </div>
        <div className="px-4 flex flex-col gap-4 pb-8">
          <div>
            <label style={{ fontSize: '10px', fontWeight: '600', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#64748B', display: 'block', marginBottom: '6px' }}>Nom</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-3 outline-none" style={{ backgroundColor: '#F1F5F9', borderRadius: '14px', fontSize: '15px', color: '#1E293B', border: 'none' }} />
          </div>
          <div>
            <label style={{ fontSize: '10px', fontWeight: '600', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#64748B', display: 'block', marginBottom: '8px' }}>Icône</label>
            <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(8, 1fr)' }}>
              {EMOJI_OPTIONS.map((emoji) => (
                <button key={emoji} onClick={() => setIcon(emoji)} className="flex items-center justify-center" style={{ height: '44px', borderRadius: '10px', fontSize: '22px', backgroundColor: icon === emoji ? '#EEF2FF' : '#F8FAFC', border: icon === emoji ? '1.5px solid #1B4FD8' : '0.5px solid #E2E8F0' }}>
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
            <input type="number" value={allocated} onChange={(e) => setAllocated(e.target.value)} inputMode="decimal" min="0" className="w-full px-4 py-3 outline-none" style={{ backgroundColor: '#F1F5F9', borderRadius: '14px', fontSize: '15px', color: '#1E293B', border: 'none' }} />
          </div>
          <button onClick={handleSave} className="w-full py-4 font-semibold transition-all duration-200 active:scale-[0.98]" style={{ backgroundColor: '#1B4FD8', borderRadius: '28px', color: '#ffffff', fontSize: '15px', fontWeight: '600', border: 'none' }}>
            Enregistrer
          </button>
        </div>
      </div>
    </>
  )
}

interface DeleteDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  envelopeName: string
}

function DeleteDialog({ open, onClose, onConfirm, envelopeName }: DeleteDialogProps) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white w-full max-w-[320px] p-6" style={{ borderRadius: '18px', border: '0.5px solid #E2E8F0' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1E293B', marginBottom: '8px' }}>Supprimer l&apos;enveloppe ?</h3>
        <p style={{ fontSize: '14px', color: '#64748B', marginBottom: '20px' }}>
          Supprimer &ldquo;{envelopeName}&rdquo; ? Cette action est irréversible.
        </p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3" style={{ backgroundColor: '#F1F5F9', borderRadius: '14px', fontSize: '14px', fontWeight: '600', color: '#1E293B', border: 'none' }}>
            Annuler
          </button>
          <button onClick={onConfirm} className="flex-1 py-3" style={{ backgroundColor: '#DC2626', borderRadius: '14px', fontSize: '14px', fontWeight: '600', color: '#ffffff', border: 'none' }}>
            Supprimer
          </button>
        </div>
      </div>
    </div>
  )
}

export default function EnvelopeDetailPage() {
  const params = useParams()
  const id = params.id as string
  const router = useRouter()

  const deleteEnvelope = useBudgetStore((s) => s.deleteEnvelope)
  const envelope = useBudgetStore((s) => s.envelopes.find((e) => e.id === id)) ?? null
  const envelopeTransactions = useBudgetStore((s) => s.transactions.filter((t) => t.envelopeId === id))

  const [showEdit, setShowEdit] = useState(false)
  const [showDelete, setShowDelete] = useState(false)

  const spent = envelopeTransactions.reduce((sum, t) => sum + t.amount, 0)
  const remaining = (envelope?.allocated ?? 0) - spent
  const percentage = envelope?.allocated ? Math.min((spent / envelope.allocated) * 100, 100) : 0

  function handleDelete() {
    if (!envelope) return
    deleteEnvelope(envelope.id)
    toast.success('Enveloppe supprimée')
    router.push('/envelopes')
  }

  if (!envelope) {
    return (
      <div>
        <Header title="Introuvable" showBack />
        <div className="p-4 text-center">
          <p style={{ color: '#94A3B8', fontSize: '14px' }}>Enveloppe introuvable</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <Header
        title={envelope.name}
        showBack
        rightElement={
          <div className="flex gap-2">
            <button onClick={() => setShowEdit(true)} className="p-2 rounded-[14px] hover:bg-[#F1F5F9]">
              <Pencil size={16} color="#64748B" />
            </button>
            <button onClick={() => setShowDelete(true)} className="p-2 rounded-[14px] hover:bg-[#FEE2E2]">
              <Trash2 size={16} color="#DC2626" />
            </button>
          </div>
        }
      />

      <div className="p-4">
        {/* Hero */}
        <div className="bg-white p-5 mb-4" style={{ border: '0.5px solid #E2E8F0', borderRadius: '18px' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center justify-center" style={{ width: '56px', height: '56px', borderRadius: '14px', backgroundColor: envelope.color + '26', fontSize: '28px' }}>
              {envelope.icon}
            </div>
            <div>
              <p style={{ fontSize: '20px', fontWeight: '700', color: '#1E293B' }}>{envelope.name}</p>
              <p style={{ fontSize: '13px', color: '#94A3B8' }}>Budget mensuel : {formatAmount(envelope.allocated)}</p>
            </div>
          </div>
          <div className="w-full overflow-hidden mb-2" style={{ height: '8px', borderRadius: '4px', backgroundColor: '#F1F5F9' }}>
            <div style={{ width: `${percentage}%`, height: '100%', borderRadius: '4px', backgroundColor: spent > envelope.allocated ? '#DC2626' : spent / envelope.allocated >= 0.8 ? '#D97706' : '#1B4FD8', transition: 'width 200ms ease' }} />
          </div>
          <div className="flex justify-between">
            <span style={{ fontSize: '13px', color: '#94A3B8' }}>{formatAmount(spent)} dépensé</span>
            <span style={{ fontSize: '13px', fontWeight: '600', color: remaining < 0 ? '#DC2626' : '#1B4FD8' }}>
              {formatAmount(remaining)} restant
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-3 mb-6" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="bg-white p-4" style={{ border: '0.5px solid #E2E8F0', borderRadius: '14px' }}>
            <p style={{ fontSize: '10px', fontWeight: '600', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#94A3B8', marginBottom: '6px' }}>Dépensé</p>
            <p style={{ fontSize: '20px', fontWeight: '700', color: '#1E293B' }}>{formatAmount(spent)}</p>
          </div>
          <div className="bg-white p-4" style={{ border: '0.5px solid #E2E8F0', borderRadius: '14px' }}>
            <p style={{ fontSize: '10px', fontWeight: '600', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#94A3B8', marginBottom: '6px' }}>Transactions</p>
            <p style={{ fontSize: '20px', fontWeight: '700', color: '#1E293B' }}>{envelopeTransactions.length}</p>
          </div>
        </div>

        {/* Transactions */}
        <p style={{ fontSize: '10px', fontWeight: '600', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#94A3B8', marginBottom: '8px' }}>
          Transactions ce mois
        </p>

        {envelopeTransactions.length === 0 ? (
          <div className="text-center py-10" style={{ border: '0.5px dashed #E2E8F0', borderRadius: '14px' }}>
            <p style={{ fontSize: '14px', color: '#94A3B8' }}>Aucune transaction ce mois-ci</p>
          </div>
        ) : (
          <div>
            {envelopeTransactions.map((tx) => (
              <TransactionRow key={tx.id} transaction={tx} />
            ))}
          </div>
        )}
      </div>

      <EditSheet open={showEdit} onClose={() => setShowEdit(false)} envelope={envelope} />
      <DeleteDialog open={showDelete} onClose={() => setShowDelete(false)} onConfirm={handleDelete} envelopeName={envelope.name} />
    </div>
  )
}
