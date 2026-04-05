# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

BudgetDrop is a mobile-first PWA for digital envelope budgeting (French UI). Users set a monthly income, create named envelopes with allocated amounts, and log expenses quickly. No bank connections or CSV imports.

## Prerequisites

Before running the app, create a Firebase project at console.firebase.google.com with Firestore and Authentication (Email/Password + Google) enabled, then create `.env.local`:

```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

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
- **Firebase**: Firestore (realtime data) + Authentication (email/password + Google)
- **Tailwind CSS** with custom design tokens
- **shadcn/ui** component base
- **Zustand** for optimistic UI state
- **date-fns** for date handling
- **Vercel** for deployment

### App Structure

```
app/
  (auth)/sign-in, sign-up     → Unauthenticated routes
  (app)/                      → AuthGuard-protected routes with BottomNav + FAB
    page.tsx                  → Dashboard (main view)
    envelopes/[id]/           → Envelope detail
    transactions/             → Full history with month picker
    settings/                 → Profile, currency, new month
    onboarding/               → First-launch wizard
lib/
  firebase.ts                 → Firebase init, exports `auth` and `db`
  auth-context.tsx            → AuthContext: user, loading, sign-in/out methods
  firestore.ts                → All typed Firestore helper functions
hooks/
  useEnvelopes.ts             → onSnapshot listener for /envelopes
  useTransactions.ts          → onSnapshot listener for /transactions (current month)
  useBudget.ts                → Current month budget document
components/
  QuickAddSheet.tsx           → Core feature: bottom sheet for fast expense entry
  EnvelopeCard.tsx, TransactionRow.tsx, BottomNav.tsx, Header.tsx
  ui/                         → shadcn/ui components
public/
  manifest.json, sw.js        → PWA config
```

### Firestore Data Model

All data is scoped under `/users/{userId}/`:

```
/users/{userId}                         → name, currency (default "EUR"), createdAt
/users/{userId}/envelopes/{id}          → name, icon (emoji), color, allocated, sortOrder, isActive, createdAt
/users/{userId}/budgets/{YYYY-MM}       → totalIncome, month, year, createdAt
/users/{userId}/transactions/{id}       → envelopeId, envelopeName (denormalized), envelopeIcon (denormalized),
                                           amount, label, note?, month ("YYYY-MM"), transactedAt, createdAt
```

Required Firestore indexes:
- `transactions`: `userId + month + transactedAt (desc)`
- `transactions`: `userId + envelopeId + month`

Security rules: users can only read/write their own data (`request.auth.uid == userId`).

### Key Behaviors

- **Month key format**: `"YYYY-MM"` (e.g., `"2026-04"`)
- **Envelope remaining** = `allocated − sum(transactions for envelope this month)`
- **Available** = `totalIncome − sum(all transactions this month)`
- **Optimistic UI** in QuickAddSheet: update Zustand immediately, write to Firestore in background
- **Onboarding**: detect first launch by checking if `/users/{userId}` doc exists; 3-step wizard
- **New month**: copies active envelopes, creates new budget doc; past transactions stay in history
- **Envelope states**: Normal (<80% spent) → blue; Warning (80–100%) → orange; Danger (>100%) → red with negative remaining

### Design System

**Colors**: Primary `#1B4FD8`, Primary light `#EEF2FF`, Success `#16A34A`, Warning `#D97706`, Danger `#DC2626`, Background `#F8FAFC`, Text `#1E293B`

**Typography** (Inter): Display 32px/700, Title 22px/700, Body medium 15px/600, Body 14px/400, Caption 12px/400, Label 10px/600 uppercase

**Border radius tokens**: 6px (badges), 10px (icon containers), 14px (inputs/buttons), 18px (cards), 28px (primary CTA)

**Layout rules**:
- Mobile-first, max-width 430px, centered on desktop
- No drop shadows — use borders (`0.5px #E2E8F0`) and background color differences only
- All transitions: 200ms ease
- Bottom nav: fixed, 60px height, 4 items (Home, Enveloppes, Historique, Réglages)
- FAB: fixed bottom-right (80px, 20px), 56×56px, border-radius 18px, bg `#1B4FD8`
- Primary buttons: full width, 52px height, border-radius 28px
- Inputs: bg `#F1F5F9`, no border, border-radius 14px, focus ring 2px `#1B4FD8`
- Skeleton loaders: `#F1F5F9` animated pulse (never blank white during loading)
- All UI text in French
