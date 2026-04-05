import { ThemeToggle } from '@/components/ThemeToggle'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left panel — decorative, hidden on mobile */}
      <div className="hidden lg:flex flex-col bg-zinc-900 dark:bg-zinc-950 p-12 relative overflow-hidden">
        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        {/* Glow accent */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

        {/* Wordmark */}
        <div className="relative z-10 flex items-center gap-2.5">
          <div
            className="flex items-center justify-center w-8 h-8 rounded-[10px] bg-blue-600"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M2 4C2 2.895 2.895 2 4 2h3v5H2V4zM2 8h5v6H4c-1.105 0-2-.895-2-2V8zM8 2h4c1.105 0 2 .895 2 2v1H8V2zM8 6h6v4H8V6zM8 11h6v1c0 1.105-.895 2-2 2H8v-3z"
                fill="white"
              />
            </svg>
          </div>
          <span className="text-white font-semibold text-[15px] tracking-[-0.2px]">BudgetDrop</span>
        </div>

        {/* Center content */}
        <div className="relative z-10 flex-1 flex flex-col justify-center">
          <blockquote className="space-y-6">
            <p className="text-white/90 text-[22px] font-semibold leading-[1.4] tracking-[-0.3px]">
              &ldquo;Enfin un outil qui me permet de savoir exactement où part mon argent, sans me noyer dans les données.&rdquo;
            </p>
            <footer className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center">
                <span className="text-white text-[13px] font-semibold">ML</span>
              </div>
              <div>
                <p className="text-white text-[14px] font-medium">Marie L.</p>
                <p className="text-white/40 text-[12px]">Utilisatrice BudgetDrop</p>
              </div>
            </footer>
          </blockquote>
        </div>

        {/* Bottom stat */}
        <div className="relative z-10 flex gap-8">
          <div>
            <p className="text-white text-[20px] font-bold tracking-[-0.4px]">3 sec</p>
            <p className="text-white/40 text-[12px] mt-0.5">pour saisir une dépense</p>
          </div>
          <div>
            <p className="text-white text-[20px] font-bold tracking-[-0.4px]">100%</p>
            <p className="text-white/40 text-[12px] mt-0.5">sans connexion bancaire</p>
          </div>
          <div>
            <p className="text-white text-[20px] font-bold tracking-[-0.4px]">Gratuit</p>
            <p className="text-white/40 text-[12px] mt-0.5">pour toujours</p>
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex flex-col bg-background">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-4">
          {/* Mobile wordmark only */}
          <div className="flex lg:hidden items-center gap-2">
            <div className="flex items-center justify-center w-7 h-7 rounded-[8px] bg-blue-600">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                <path
                  d="M2 4C2 2.895 2.895 2 4 2h3v5H2V4zM2 8h5v6H4c-1.105 0-2-.895-2-2V8zM8 2h4c1.105 0 2 .895 2 2v1H8V2zM8 6h6v4H8V6zM8 11h6v1c0 1.105-.895 2-2 2H8v-3z"
                  fill="white"
                />
              </svg>
            </div>
            <span className="font-semibold text-[14px] text-foreground tracking-[-0.2px]">BudgetDrop</span>
          </div>
          <div className="hidden lg:block" />
          <ThemeToggle />
        </div>

        {/* Form centered */}
        <div className="flex-1 flex items-center justify-center px-6 py-8">
          <div className="w-full max-w-[360px]">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
