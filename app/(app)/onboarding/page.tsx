'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, X, Sparkles } from 'lucide-react'
import { initLocalData, addEnvelope } from '@/lib/storage'
import { seedDemoData } from '@/lib/seed'
import { toast } from 'sonner'

const PRESET_ENVELOPES = [
  { icon: '🏠', name: 'Loyer',     color: '#1B4FD8', defaultAmount: 800 },
  { icon: '🛒', name: 'Courses',   color: '#16A34A', defaultAmount: 400 },
  { icon: '🚇', name: 'Transport', color: '#0891B2', defaultAmount: 100 },
  { icon: '🎉', name: 'Sorties',   color: '#7C3AED', defaultAmount: 150 },
  { icon: '💪', name: 'Sport',     color: '#EA580C', defaultAmount: 50  },
  { icon: '💊', name: 'Santé',     color: '#DC2626', defaultAmount: 80  },
  { icon: '💰', name: 'Épargne',   color: '#D97706', defaultAmount: 200 },
]

interface SelectedEnvelope {
  icon: string; name: string; color: string; allocated: number
}
interface CustomEnvelope {
  icon: string; name: string; color: string; allocated: number
}

function ProgressDots({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex gap-2 justify-center mb-8">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          style={{
            width: i === step ? '24px' : '8px',
            height: '8px',
            borderRadius: '4px',
            backgroundColor: i <= step ? '#1B4FD8' : '#E2E8F0',
            transition: 'all 200ms ease',
          }}
        />
      ))}
    </div>
  )
}

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [income, setIncome] = useState('')
  const [selectedEnvelopes, setSelectedEnvelopes] = useState<Map<string, SelectedEnvelope>>(new Map())
  const [customEnvelopes, setCustomEnvelopes] = useState<CustomEnvelope[]>([])
  const [showCustomForm, setShowCustomForm] = useState(false)
  const [customName, setCustomName] = useState('')
  const [customAmount, setCustomAmount] = useState('')
  const [saving, setSaving] = useState(false)

  function togglePreset(preset: typeof PRESET_ENVELOPES[0]) {
    const next = new Map(selectedEnvelopes)
    if (next.has(preset.name)) {
      next.delete(preset.name)
    } else {
      next.set(preset.name, { ...preset, allocated: preset.defaultAmount })
    }
    setSelectedEnvelopes(next)
  }

  function updatePresetAmount(name: string, amount: string) {
    const next = new Map(selectedEnvelopes)
    const env = next.get(name)
    if (env) next.set(name, { ...env, allocated: parseFloat(amount) || 0 })
    setSelectedEnvelopes(next)
  }

  function addCustom() {
    if (!customName.trim()) return
    setCustomEnvelopes((prev) => [
      ...prev,
      { icon: '📦', name: customName.trim(), color: '#1B4FD8', allocated: parseFloat(customAmount) || 0 },
    ])
    setCustomName('')
    setCustomAmount('')
    setShowCustomForm(false)
  }

  function handleDemo() {
    seedDemoData()
    toast.success('Données de démonstration chargées !')
    router.push('/')
  }

  function handleFinish() {
    setSaving(true)
    try {
      const incomeAmount = parseFloat(income) || 0

      // Always use localStorage — Firebase is only written on explicit migration
      initLocalData(incomeAmount)

      const allEnvelopes = [
        ...Array.from(selectedEnvelopes.values()),
        ...customEnvelopes,
      ]
      allEnvelopes.forEach((env, i) => {
        addEnvelope({
          name: env.name,
          icon: env.icon,
          color: env.color,
          allocated: env.allocated,
          sortOrder: i,
          isActive: true,
        })
      })

      toast.success('Bienvenue sur BudgetDrop !')
      router.push('/')
    } catch (err) {
      console.error(err)
      toast.error('Erreur lors de la configuration')
    } finally {
      setSaving(false)
    }
  }

  const allSelectedEnvelopes = [
    ...Array.from(selectedEnvelopes.values()),
    ...customEnvelopes,
  ]

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#F8FAFC' }}>
      <div className="w-full max-w-[430px]">
        <ProgressDots step={step} total={3} />

        {/* ── Step 0: Income ──────────────────────────────────────────────── */}
        {step === 0 && (
          <div className="flex flex-col">
            <div className="text-center mb-8">
              <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1E293B', marginBottom: '8px' }}>
                Quel est votre revenu mensuel ?
              </h1>
              <p style={{ fontSize: '14px', color: '#94A3B8' }}>
                Votre salaire net ou toute autre entrée d&apos;argent mensuelle.
              </p>
            </div>

            <div className="relative mb-6">
              <input
                type="number"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                placeholder="0"
                inputMode="numeric"
                className="w-full px-4 py-5 outline-none pr-12"
                style={{
                  backgroundColor: '#F1F5F9',
                  borderRadius: '14px',
                  fontSize: '28px',
                  fontWeight: '700',
                  color: '#1E293B',
                  border: 'none',
                  textAlign: 'center',
                }}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2" style={{ fontSize: '22px', color: '#94A3B8', fontWeight: '600' }}>
                €
              </span>
            </div>

            <button
              onClick={() => setStep(1)}
              disabled={!income || parseFloat(income) <= 0}
              className="w-full py-4 font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-40 mb-3"
              style={{ backgroundColor: '#1B4FD8', borderRadius: '28px', color: '#ffffff', fontSize: '16px', fontWeight: '600', border: 'none' }}
            >
              Continuer →
            </button>

            {/* Demo button */}
            <button
              onClick={handleDemo}
              className="w-full py-3.5 flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98]"
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '28px',
                border: '0.5px solid #E2E8F0',
                fontSize: '14px',
                fontWeight: '600',
                color: '#64748B',
              }}
            >
              <Sparkles size={15} strokeWidth={2} />
              Voir une démo
            </button>
          </div>
        )}

        {/* ── Step 1: Envelopes ────────────────────────────────────────────── */}
        {step === 1 && (
          <div className="flex flex-col">
            <div className="text-center mb-6">
              <h1 style={{ fontSize: '22px', fontWeight: '700', color: '#1E293B', marginBottom: '8px' }}>
                Créez vos premières enveloppes
              </h1>
              <p style={{ fontSize: '14px', color: '#94A3B8' }}>
                Sélectionnez les catégories qui vous correspondent.
              </p>
            </div>

            <div className="flex flex-col gap-2 mb-4">
              {PRESET_ENVELOPES.map((preset) => {
                const selected = selectedEnvelopes.has(preset.name)
                const env = selectedEnvelopes.get(preset.name)
                return (
                  <div key={preset.name}>
                    <button
                      onClick={() => togglePreset(preset)}
                      className="w-full flex items-center gap-3 px-4 py-3 transition-all duration-200"
                      style={{
                        borderRadius: selected ? '14px 14px 0 0' : '14px',
                        backgroundColor: selected ? '#EEF2FF' : '#F8FAFC',
                        border: selected ? '1px solid #1B4FD8' : '0.5px solid #E2E8F0',
                        borderBottom: selected ? 'none' : undefined,
                      }}
                    >
                      <span style={{ fontSize: '22px' }}>{preset.icon}</span>
                      <span style={{ fontSize: '15px', fontWeight: '600', color: '#1E293B', flex: 1, textAlign: 'left' }}>
                        {preset.name}
                      </span>
                      <div style={{ width: '22px', height: '22px', borderRadius: '50%', backgroundColor: selected ? '#1B4FD8' : '#E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 200ms ease' }}>
                        {selected && <span style={{ color: 'white', fontSize: '13px', fontWeight: '700' }}>✓</span>}
                      </div>
                    </button>

                    {selected && env && (
                      <div className="px-4 pb-3 pt-2 flex items-center gap-3" style={{ backgroundColor: '#EEF2FF', borderRadius: '0 0 14px 14px', border: '1px solid #1B4FD8', borderTop: 'none' }}>
                        <label style={{ fontSize: '12px', color: '#64748B', whiteSpace: 'nowrap' }}>Montant :</label>
                        <input
                          type="number"
                          value={env.allocated || ''}
                          onChange={(e) => updatePresetAmount(preset.name, e.target.value)}
                          placeholder="0"
                          inputMode="numeric"
                          className="flex-1 px-3 py-1.5 outline-none"
                          style={{ backgroundColor: '#ffffff', borderRadius: '8px', fontSize: '14px', fontWeight: '600', color: '#1E293B', border: 'none' }}
                        />
                        <span style={{ fontSize: '13px', color: '#64748B' }}>€/mois</span>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {customEnvelopes.map((env, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3 mb-2" style={{ backgroundColor: '#EEF2FF', borderRadius: '14px', border: '1px solid #1B4FD8' }}>
                <span style={{ fontSize: '22px' }}>{env.icon}</span>
                <span style={{ fontSize: '15px', fontWeight: '600', color: '#1E293B', flex: 1 }}>{env.name}</span>
                <span style={{ fontSize: '14px', color: '#1B4FD8', fontWeight: '600' }}>{env.allocated} €</span>
                <button onClick={() => setCustomEnvelopes((prev) => prev.filter((_, j) => j !== i))}>
                  <X size={16} color="#64748B" />
                </button>
              </div>
            ))}

            {showCustomForm ? (
              <div className="mb-4 p-4" style={{ backgroundColor: '#F8FAFC', borderRadius: '14px', border: '0.5px solid #E2E8F0' }}>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Nom de l'enveloppe"
                  className="w-full px-3 py-2.5 outline-none mb-2"
                  style={{ backgroundColor: '#F1F5F9', borderRadius: '10px', fontSize: '14px', color: '#1E293B', border: 'none' }}
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    placeholder="Montant (€)"
                    inputMode="numeric"
                    className="flex-1 px-3 py-2.5 outline-none"
                    style={{ backgroundColor: '#F1F5F9', borderRadius: '10px', fontSize: '14px', color: '#1E293B', border: 'none' }}
                  />
                  <button onClick={addCustom} style={{ backgroundColor: '#1B4FD8', borderRadius: '10px', color: 'white', padding: '0 16px', fontSize: '14px', fontWeight: '600', border: 'none' }}>
                    Ajouter
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowCustomForm(true)}
                className="flex items-center gap-2 py-3 mb-4 transition-all duration-200"
                style={{ fontSize: '14px', color: '#1B4FD8', fontWeight: '600', background: 'none', border: 'none' }}
              >
                <Plus size={16} color="#1B4FD8" />
                Ajouter une enveloppe personnalisée
              </button>
            )}

            <button
              onClick={() => setStep(2)}
              className="w-full py-4 font-semibold transition-all duration-200 active:scale-[0.98]"
              style={{ backgroundColor: '#1B4FD8', borderRadius: '28px', color: '#ffffff', fontSize: '16px', fontWeight: '600', border: 'none' }}
            >
              Continuer →
            </button>
          </div>
        )}

        {/* ── Step 2: Summary ──────────────────────────────────────────────── */}
        {step === 2 && (
          <div className="flex flex-col">
            <div className="text-center mb-6">
              <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1E293B', marginBottom: '8px' }}>
                Tout est prêt !
              </h1>
              <p style={{ fontSize: '14px', color: '#94A3B8' }}>
                Voici un résumé de votre configuration.
              </p>
            </div>

            <div className="bg-white p-4 mb-4" style={{ border: '0.5px solid #E2E8F0', borderRadius: '18px' }}>
              <div className="flex items-center justify-between py-3" style={{ borderBottom: '0.5px solid #E2E8F0' }}>
                <span style={{ fontSize: '14px', color: '#64748B' }}>Revenu mensuel</span>
                <span style={{ fontSize: '16px', fontWeight: '700', color: '#1B4FD8' }}>
                  {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(parseFloat(income) || 0)}
                </span>
              </div>

              {allSelectedEnvelopes.length > 0 ? (
                allSelectedEnvelopes.map((env, i) => (
                  <div key={i} className="flex items-center gap-3 py-2.5" style={{ borderBottom: i < allSelectedEnvelopes.length - 1 ? '0.5px solid #F1F5F9' : 'none' }}>
                    <span style={{ fontSize: '18px' }}>{env.icon}</span>
                    <span style={{ fontSize: '14px', color: '#1E293B', flex: 1 }}>{env.name}</span>
                    <span style={{ fontSize: '14px', fontWeight: '600', color: '#1E293B' }}>
                      {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(env.allocated)}
                    </span>
                  </div>
                ))
              ) : (
                <p style={{ fontSize: '14px', color: '#94A3B8', padding: '12px 0', textAlign: 'center' }}>
                  Aucune enveloppe sélectionnée
                </p>
              )}
            </div>

            <button
              onClick={handleFinish}
              disabled={saving}
              className="w-full py-4 font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-60"
              style={{ backgroundColor: '#1B4FD8', borderRadius: '28px', color: '#ffffff', fontSize: '16px', fontWeight: '600', border: 'none' }}
            >
              {saving ? 'Configuration...' : "C'est parti !"}
            </button>

            <button
              onClick={() => setStep(1)}
              className="mt-3 py-3 text-center transition-all duration-200"
              style={{ fontSize: '14px', color: '#64748B', background: 'none', border: 'none' }}
            >
              ← Modifier les enveloppes
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
