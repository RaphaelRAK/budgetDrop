# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

BudgetDrop is a mobile-first PWA for digital envelope budgeting (French UI). Users set a monthly income, create named envelopes with allocated amounts, and log expenses quickly. No bank connections or CSV imports.

## Commands

```bash
npm run dev        # Start dev server
npm run build      # Production build
npm run lint       # ESLint
npm start          # Start production server
```

## Architecture

### Tech Stack
- **Next.js 14** (App Router)
- **Zustand** for all app state (single store in `lib/store.ts`)
- **Tailwind CSS** with custom design tokens (no CSS modules)
- **shadcn/ui** component base
- **date-fns** for date handling
- **Firebase** SDK present but only partially wired up (see Store Modes below)

### Store Modes (`lib/store.ts`)

The entire app runs through a single Zustand store (`useBudgetStore`) with three modes:

| Mode | Description |
|------|-------------|
| `demo` | Default on first visit. Pre-populated with `lib/demo-data.ts`. Changes tracked via `changeCount`. |
| `local` | User saved data. Persists to `localStorage` key `budgetdrop_v1`. |
| `firebase` | Prepared in types but not yet active in the store. |

**Data flow on load**: `BudgetProvider` (`providers/BudgetProvider.tsx`) runs once on mount — checks `budgetdrop_version` in localStorage (current: `2`) to handle migrations, then calls `loadFromLocal()`. If no saved data exists, the app stays in demo mode.

**Demo → Local transition**: `DemoBanner` appears after the first change in demo mode. Clicking "Sauvegarder" calls `saveToLocal()`, which writes to localStorage and switches mode to `local`.

### App Structure

```
app/
  (auth)/sign-in, sign-up     → Auth routes (exist, not currently enforced)
  (app)/                      → Main app routes wrapped in BudgetProvider
    layout.tsx                → Wraps children with BudgetProvider, BottomNav, FAB, DemoBanner
    page.tsx                  → Dashboard
    envelopes/                → Envelope list and [id] detail
    transactions/             → Full transaction history with month filter
    settings/                 → Profile, currency, income
    onboarding/               → First-launch wizard
lib/
  store.ts                    → Single Zustand store: all CRUD, mode management, serialisation
  types.ts                    → All TypeScript interfaces (Envelope, Transaction, Budget, etc.)
  demo-data.ts                → Seed data for demo mode
  firebase.ts                 → Firebase init (exports `auth` and `db`, not yet used by store)
  firestore.ts                → Firestore helper functions (prepared, not yet called by store)
  storage.ts                  → LocalStorage helpers
providers/
  BudgetProvider.tsx          → Handles localStorage hydration on mount + version migration
components/
  QuickAddSheet.tsx           → Core feature: bottom sheet for fast expense entry
  DemoBanner.tsx              → Sticky bar above BottomNav prompting demo users to save
  ui/                         → shadcn/ui components
```

### Firestore Data Model (prepared, not yet active)

All data is scoped under `/users/{userId}/`:

```
/users/{userId}                         → name, currency (default "EUR"), createdAt
/users/{userId}/envelopes/{id}          → name, icon (emoji), color, allocated, sortOrder, isActive, createdAt
/users/{userId}/budgets/{YYYY-MM}       → totalIncome, month, year, createdAt
/users/{userId}/transactions/{id}       → envelopeId, envelopeName, envelopeIcon (denormalized),
                                           amount, label, note?, month ("YYYY-MM"), transactedAt, createdAt
```

### Key Behaviors

- **Envelope remaining** = `allocated − sum(transactions for that envelope)`
- **Available** = `totalIncome − sum(all transactions)`
- **Month key format**: `"YYYY-MM"` (e.g., `"2026-04"`)
- **Envelope states**: Normal (<80% spent) → blue; Warning (80–100%) → orange; Danger (>100%) → red
- **Store version**: `STORE_VERSION = 2` in BudgetProvider. Increment this to wipe old localStorage data on next load.

### Design System

**Colors**: Primary `#1B4FD8`, Primary light `#EEF2FF`, Success `#16A34A`, Warning `#D97706`, Danger `#DC2626`, Background `#F8FAFC`, Text `#1E293B`

**Typography** (Inter): Display 32px/700, Title 22px/700, Body medium 15px/600, Body 14px/400, Caption 12px/400, Label 10px/600 uppercase

**Border radius tokens**: 6px (badges), 10px (icon containers), 14px (inputs/buttons), 18px (cards), 28px (primary CTA)

**Layout rules**:
- Mobile-first, max-width 430px, centered on desktop
- No drop shadows — use borders (`0.5px #E2E8F0`) and background color differences only
- All transitions: 200ms ease
- Bottom nav: fixed, 60px height, 4 items (Home, Enveloppes, Historique, Réglages)
- FAB: fixed, 56×56px, border-radius 18px, bg `#1B4FD8`; positioned above DemoBanner + BottomNav
- Primary buttons: full width, 52px height, border-radius 28px
- Inputs: bg `#F1F5F9`, no border, border-radius 14px, focus ring 2px `#1B4FD8`
- Skeleton loaders: `#F1F5F9` animated pulse (never blank white during loading)
- All UI text in French
