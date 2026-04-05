'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'

const FRENCH_ERRORS: Record<string, string> = {
  'auth/email-already-in-use': 'Un compte existe déjà avec cet email.',
  'auth/invalid-email': 'Adresse email invalide.',
  'auth/weak-password': 'Le mot de passe doit contenir au moins 6 caractères.',
  'auth/network-request-failed': 'Erreur réseau. Vérifiez votre connexion.',
  'auth/popup-closed-by-user': 'Connexion Google annulée.',
}

function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code: string }).code
    return FRENCH_ERRORS[code] ?? 'Une erreur est survenue. Réessayez.'
  }
  return 'Une erreur est survenue. Réessayez.'
}

export default function SignUpPage() {
  const router = useRouter()
  const { signUpWithEmail, signInWithGoogle } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signUpWithEmail(email, password, name)
      router.push('/onboarding')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogle() {
    setError('')
    setGoogleLoading(true)
    try {
      await signInWithGoogle()
      router.push('/onboarding')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setGoogleLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[24px] font-bold tracking-[-0.4px] text-foreground">
          Créer un compte
        </h1>
        <p className="text-[14px] text-muted-foreground">
          Commencez à gérer votre budget par enveloppes
        </p>
      </div>

      {/* Google */}
      <button
        onClick={handleGoogle}
        disabled={googleLoading}
        className="w-full h-11 flex items-center justify-center gap-2.5 rounded-[14px] border border-border bg-background text-foreground text-[14px] font-medium transition-all duration-200 hover:bg-muted active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <svg width="17" height="17" viewBox="0 0 18 18" fill="none">
          <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4" />
          <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853" />
          <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05" />
          <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335" />
        </svg>
        {googleLoading ? 'Connexion...' : 'Continuer avec Google'}
      </button>

      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-border" />
        <span className="text-[12px] text-muted-foreground uppercase tracking-[0.06em] font-medium">ou</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      {/* Email form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-[13px] font-medium text-foreground">
            Prénom
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Votre prénom"
            required
            autoComplete="given-name"
            className="h-11 w-full px-3.5 rounded-[14px] bg-muted border border-transparent text-foreground text-[14px] placeholder:text-muted-foreground outline-none transition-all duration-200 focus:border-ring focus:bg-background"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-[13px] font-medium text-foreground">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="votre@email.com"
            required
            autoComplete="email"
            className="h-11 w-full px-3.5 rounded-[14px] bg-muted border border-transparent text-foreground text-[14px] placeholder:text-muted-foreground outline-none transition-all duration-200 focus:border-ring focus:bg-background"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-[13px] font-medium text-foreground">
            Mot de passe
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Au moins 6 caractères"
            required
            minLength={6}
            autoComplete="new-password"
            className="h-11 w-full px-3.5 rounded-[14px] bg-muted border border-transparent text-foreground text-[14px] placeholder:text-muted-foreground outline-none transition-all duration-200 focus:border-ring focus:bg-background"
          />
        </div>

        {error && (
          <p className="text-[13px] text-destructive bg-destructive/10 px-3.5 py-2.5 rounded-[10px]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 rounded-[14px] bg-primary text-primary-foreground text-[14px] font-semibold transition-all duration-200 hover:opacity-90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed mt-1"
        >
          {loading ? 'Création...' : 'Créer mon compte'}
        </button>
      </form>

      {/* Sign in link */}
      <p className="text-center text-[13px] text-muted-foreground">
        Déjà un compte ?{' '}
        <Link
          href="/sign-in"
          className="text-foreground font-semibold hover:underline underline-offset-4"
        >
          Se connecter
        </Link>
      </p>
    </div>
  )
}
