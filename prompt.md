Build a mobile-first PWA SaaS app called BudgetDrop. A digital envelope budgeting app — no bank connection, no CSV import. The user sets their monthly budget, creates envelopes, and logs expenses in 3 seconds.

## Design system (strictly follow this)

Colors:
- Primary: #1B4FD8
- Primary light: #EEF2FF
- Primary dark: #0F2E8A
- Success: #16A34A
- Warning: #D97706
- Danger: #DC2626
- Background: #F8FAFC
- Text: #1E293B

Typography (Inter or system font):
- Display: 32px / 700 / tracking -0.5px → balances & main amounts
- Title: 22px / 700 → envelope names, section titles
- Body medium: 15px / 600 → buttons, important labels
- Body: 14px / 400 → transactions, descriptions
- Caption: 12px / 400 → dates, metadata
- Label: 10px / 600 / uppercase / tracking 0.08em → section headers

Border radius tokens:
- 6px → tags & badges
- 10px → icon containers
- 14px → inputs & buttons
- 18px → cards
- 28px → primary CTA buttons

Spacing scale: 4, 8, 12, 16, 20, 24, 32px

## Tech stack

- Next.js 14 (App Router)
- Tailwind CSS with custom design tokens above
- shadcn/ui as component base
- Firebase (Firestore + Authentication)
- Zustand for client state
- date-fns for date handling
- Vercel for deployment

## Firebase setup

### Authentication
Use Firebase Auth with the following providers:
- Email/password
- Google Sign-In

Create a `lib/firebase.ts` file that initializes the Firebase app and exports `auth` and `db` (Firestore instance).

Create an `AuthContext` that:
- Wraps the entire app
- Exposes `user`, `loading`, `signInWithGoogle()`, `signInWithEmail()`, `signUpWithEmail()`, `signOut()`
- Redirects unauthenticated users to /sign-in

### Firestore data model

All documents are scoped under the authenticated user's UID.

/users/{userId}
name: string
currency: string (default: "EUR")
createdAt: timestamp
/users/{userId}/envelopes/{envelopeId}
name: string
icon: string (emoji, default: "💰")
color: string (default: "#1B4FD8")
allocated: number
sortOrder: number
isActive: boolean
createdAt: timestamp
/users/{userId}/budgets/{YYYY-MM}
totalIncome: number
month: number
year: number
createdAt: timestamp
/users/{userId}/transactions/{transactionId}
envelopeId: string
envelopeName: string (denormalized for display)
envelopeIcon: string (denormalized)
amount: number
label: string
note: string (optional)
month: string (format: "YYYY-MM", for easy filtering)
transactedAt: timestamp
createdAt: timestamp

### Firestore security rules
rules_version = '2';
service cloud.firestore {
match /databases/{database}/documents {
match /users/{userId}/{document=**} {
allow read, write: if request.auth != null && request.auth.uid == userId;
}
}
}

### Firestore indexes needed
- transactions: userId + month + transactedAt (desc)
- transactions: userId + envelopeId + month

## App structure
app/
(auth)/
sign-in/page.tsx
sign-up/page.tsx
(app)/
layout.tsx        → BottomNav + FAB + AuthGuard
page.tsx          → Dashboard
envelopes/
page.tsx        → Envelopes list
[id]/page.tsx   → Envelope detail
transactions/
page.tsx        → Full history
settings/
page.tsx        → Profile + preferences
onboarding/
page.tsx          → First launch setup
lib/
firebase.ts         → Firebase init
auth-context.tsx    → Auth provider
firestore.ts        → All Firestore helpers (getEnvelopes, addTransaction, etc.)
hooks/
useEnvelopes.ts     → Realtime envelopes listener
useTransactions.ts  → Realtime transactions listener
useBudget.ts        → Current month budget
components/
ui/                 → shadcn components
EnvelopeCard.tsx
TransactionRow.tsx
QuickAddSheet.tsx   → Bottom sheet for quick expense entry
BottomNav.tsx
Header.tsx

## Firestore helpers (lib/firestore.ts)

Create typed helper functions for all data operations:
```typescript
// Envelopes
getEnvelopes(userId: string): Promise<Envelope[]>
addEnvelope(userId: string, data: NewEnvelope): Promise<string>
updateEnvelope(userId: string, envelopeId: string, data: Partial<Envelope>): Promise<void>
deleteEnvelope(userId: string, envelopeId: string): Promise<void>

// Transactions
addTransaction(userId: string, data: NewTransaction): Promise<string>
getTransactions(userId: string, month: string): Promise<Transaction[]>
deleteTransaction(userId: string, transactionId: string): Promise<void>

// Budget
getBudget(userId: string, monthKey: string): Promise<Budget | null>
setBudget(userId: string, monthKey: string, data: BudgetData): Promise<void>

// Computed
getEnvelopeSpent(userId: string, envelopeId: string, month: string): Promise<number>
```

## Realtime hooks

Use Firestore `onSnapshot` for realtime listeners:
```typescript
// useEnvelopes.ts
// Subscribes to /users/{userId}/envelopes
// Returns { envelopes, loading, error }

// useTransactions.ts  
// Subscribes to /users/{userId}/transactions where month == currentMonth
// Returns { transactions, loading, error }
```

## Pages to build

### 1. Dashboard (home)
- Blue header card: "Bonjour [name] 👋", total available (income − total spent), large display
- Pills: "Dépensé · X €" and "Enveloppes · N actives"
- Envelopes list below: each EnvelopeCard shows icon, name, remaining (colored by state), progress bar, % tag
- Envelope states:
  - Normal (< 80%): blue progress bar, blue remaining
  - Warning (80–100%): orange progress bar, orange remaining, "Attention" tag
  - Danger (> 100%): red progress bar, red remaining, negative amount, "Dépassé" tag
- FAB bottom-right opens QuickAddSheet
- Realtime: balances update instantly via onSnapshot

### 2. QuickAddSheet (bottom sheet — #1 feature)
- Triggered by FAB, slides up with smooth animation (200ms ease)
- Dark overlay behind
- Layout top to bottom:
  - Handle bar at top
  - Large amount display: "€ 0" → updates as user types
  - Custom numpad: 1-9, backspace (⌫), 0, confirm (✓ green)
  - Envelope selector: horizontal scroll of chips (icon + name), one selected at a time
  - Optional label: text input, placeholder "Description (optionnel)"
  - On confirm:
    - Optimistic update: update Zustand state immediately
    - Write to Firestore in background
    - Close sheet
    - Show toast: "−X € · Il reste Y € dans [envelope]"
- Keyboard: custom numpad only, never system keyboard for amount

### 3. Envelopes page
- Section header "Mes enveloppes"
- Grid (2 columns) of envelope cards
- Each card: icon (large), name, allocated amount, remaining, mini progress bar
- "+" button top-right → opens AddEnvelopeSheet
- AddEnvelopeSheet: name input, icon picker (emoji grid), allocated amount, color picker

### 4. Envelope detail (/envelopes/[id])
- Large header: icon, name, progress bar (full width), remaining / allocated
- Stats row: spent this month, number of transactions
- Transaction list for this envelope (current month)
- Edit button: opens EditEnvelopeSheet
- Delete button (with confirmation dialog)

### 5. Transaction history
- Full list grouped by day: "Aujourd'hui", "Hier", then dates
- Each row: envelope icon + color, label, envelope chip, amount, time
- Current month by default, month picker to navigate
- Empty state: illustration + "Aucune dépense ce mois-ci"

### 6. Settings
- User section: avatar initials circle, name, email
- Preferences: currency selector (EUR default)
- Danger zone: "Commencer un nouveau mois" button
  - Copies all active envelopes to new month
  - Creates new budget document
  - Past transactions stay in history
- Sign out button
- App version at bottom

### 7. Onboarding (first launch only)
- Detect first launch: check if /users/{userId} document exists
- Step 1: "Quel est votre revenu mensuel ?" → large number input with € suffix
- Step 2: "Créez vos enveloppes" → preset chips to add quickly:
  - 🏠 Loyer, 🛒 Courses, 🚇 Transport, 🎉 Sorties, 💪 Sport, 💊 Santé, 💰 Épargne
  - Each chip: tap to add, shows allocated input when added
  - "Ajouter une enveloppe personnalisée" button
- Step 3: Summary screen → "C'est parti !" CTA → redirect to dashboard
- Save: create /users/{userId} doc + all envelopes + budget for current month

## Key behaviors

- Month key format: "2026-11" (YYYY-MM)
- Envelope remaining = allocated − sum(transactions for this envelope this month)
- Available = totalIncome − sum(all transactions this month)
- Optimistic UI on QuickAddSheet: never wait for Firestore, update UI immediately
- "Start new month": prompt user to confirm, then create new budget + copy envelopes
- All UI text in French
- Loading states: skeleton screens, never blank white
- Error states: friendly French error messages with retry button
- Empty states: helpful message + CTA to add first envelope or transaction

## PWA config

Create the following files:
- `public/manifest.json`: name "BudgetDrop", short_name "BudgetDrop", theme_color "#1B4FD8", background_color "#F8FAFC", display "standalone", icons at 192x192 and 512x512
- `public/sw.js`: basic service worker caching shell + assets
- Meta tags in layout.tsx: viewport, theme-color, apple-mobile-web-app

## Design rules (enforce strictly)

- Mobile-first, max-width 430px, centered on desktop with bg #F8FAFC
- Bottom navigation: fixed, height 60px, white bg, border-top 0.5px #E2E8F0, 4 items (Home, Enveloppes, Historique, Réglages)
- Active nav item: #1B4FD8 icon + label, inactive: #94A3B8
- FAB: fixed, bottom 80px, right 20px, 56×56px, border-radius 18px, bg #1B4FD8
- Cards: bg white, border 0.5px #E2E8F0, border-radius 18px, padding 16px
- Inputs: bg #F1F5F9, no visible border, border-radius 14px, padding 14px 16px, focus ring 2px #1B4FD8
- Primary buttons: full width, height 52px, border-radius 28px, bg #1B4FD8, color white
- Transitions: 200ms ease on all interactive elements
- No drop shadows — use borders and background color differences only
- Skeleton loaders: use #F1F5F9 animated pulse, same shape as real content

Deux choses à faire avant de lancer Claude Code :
Va sur console.firebase.google.com, crée un projet "budgetdrop", active Firestore et Authentication (Email + Google), et récupère ta config Firebase (firebaseConfig). Crée un fichier .env.local avec ces valeurs avant de lancer le prompt — sinon Claude Code va générer du code qui référence des variables d'environnement vides.
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...