# Next.js App Router Architecture Guide

**Project:** StudyBuddy Africa Frontend (`studybuddy-frotend`)
**Version:** Next.js 16.4.6 (React 19.3.0, Tailwind v4.3.3, TypeScript 5.x)
**Authoritative Document:** SBA-DEL-2026-006 Phase 2 Architecture Specification

---

## 1. Architectural Overview

The frontend follows an **Intermediate Feature-Based App Router Architecture**. This enforces strict boundaries between routing, domain logic, shared presentational atoms, and core infrastructure:

```
src/
├── app/                    # Thin Routing Layer Only (RSC by default)
│   ├── (auth)/             # Route group: Authentication (login, signup, verify-code)
│   ├── (dashboard)/        # Route group: Dashboards (student, teacher, parent)
│   ├── (public)/           # Route group: Public landing, marketing, search
│   ├── (legal)/            # Route group: Terms, privacy, safety
│   ├── admin/              # Admin portal & route suites
│   ├── onboarding/         # Role onboarding wizard routes
│   ├── globals.css         # Tailwind v4 theme & font tokens
│   └── layout.tsx          # Root layout
├── features/               # Domain Feature Modules
│   ├── auth/               # Auth forms, Google login, session state
│   ├── onboarding/         # Onboarding wizard steps & role state
│   ├── students/           # Student widgets, booking, lesson views
│   ├── teachers/           # Teacher widgets, scheduling, course details
│   ├── parents/            # Parent portal, child linking, billing
│   ├── admin/              # Admin management modules
│   ├── conferencing/       # JaaS 8x8 meeting & whiteboard wrappers
│   └── payments/           # Paystack deposit modal & checkout
├── components/             # Cross-Domain & Shared Presentational UI
│   ├── ui/                 # Dumb UI atoms (Avatar, Modal, Toast)
│   └── layout/             # Chrome components (Navbar, Footer, DashHeader, Sidebar)
├── lib/                    # Core Infrastructure & Client Utilities
│   ├── axiosClient.ts      # Axios instance with auth interceptors
│   ├── authStorage.ts      # SSR-guarded storage client
│   ├── authHelpers.ts      # URL resolvers & JWT helpers
│   └── subjectUtils.ts     # Subject normalization utilities
├── services/               # Pure HTTP API Transport Services
│   ├── apiService.ts       # Generic typed REST client
│   ├── authService.ts      # Auth & registration API endpoints
│   ├── onboardingService.ts# Role onboarding submission endpoints
│   ├── conferencingService.ts # JaaS room token & session endpoints
│   └── lessonService.ts    # Video comments, ratings, reviews
└── types/                  # Centralized TypeScript Type Definitions
    ├── auth.ts             # UserInfo, Role, Session interfaces
    ├── onboarding.ts       # OnboardingRole, step payloads
    ├── conferencing.ts     # JaaS & whiteboard types
    ├── api.ts              # ApiResponse, PaginatedResponse
    └── index.ts            # Central barrel exports
```

---

## 2. Server vs. Client Component Boundaries

1. **Server Components by Default:**
   - All layout and page files in `src/app/` are React Server Components (RSC) unless interactivity or browser APIs are required.
   - Keep pages thin: fetch data or parse route parameters, then delegate rendering to feature components.

2. **Client Components (`"use client"`):**
   - Apply `"use client"` strictly at the component leaf boundary that needs React hooks (`useState`, `useEffect`, `useRouter`, `useSearchParams`) or browser APIs (`window`, `localStorage`).
   - Do **not** mark root layouts or entire folder trees as `"use client"`.

3. **SSR Guarding & Hydration Safety:**
   - Never access `window`, `document`, `localStorage`, or `sessionStorage` in module scope or during initial render.
   - Always guard browser APIs with `typeof window !== "undefined"` or invoke them inside `useEffect`.

---

## 3. Routing & Navigation Rules

1. **Next.js Link Usage:**
   - Always import `Link` from `next/link`.
   - Strictly use `href="..."`. Never use legacy React Router DOM props like `to="..."` or `state={{ ... }}`.
   - Next.js navigation does **not** support arbitrary state objects in `router.push()`. Pass parameters via URL search params or persistent client stores (`sessionStorage` via `authStorage.ts`).

2. **Next.js 16 Dynamic Route Parameters:**
   - In Next.js 16, route parameters (`params`) and search parameters (`searchParams`) in `page.tsx` or `layout.tsx` are asynchronous:
     ```tsx
     interface PageProps {
       params: Promise<{ role: string }>;
       searchParams: Promise<{ step?: string }>;
     }

     export default async function Page(props: PageProps) {
       const { role } = await props.params;
       const { step } = await props.searchParams;
       return <FeatureClient role={role} step={step} />;
     }
     ```

---

## 4. API & Transport Conventions

1. **Centralized Axios Client:**
   - All authenticated requests use `apiClient` from `@/lib/axiosClient`.
   - Automatically injects Bearer JWT access tokens from `authStorage`.
   - Handles 401 unauthorized errors with silent refresh retry.

2. **Typed Services:**
   - API interaction belongs in `src/services/` or feature-encapsulated services.
   - Never write ad-hoc `fetch` or `axios.get` calls inside JSX components; call typed methods from `authService`, `onboardingService`, `conferencingService`, or `lessonService`.

3. **Environment Variables:**
   - Client-accessible variables must begin with `NEXT_PUBLIC_` (e.g., `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_FIREBASE_*`).
   - Fallbacks must default to safe local URLs (`http://127.0.0.1:8000`) or fail closed; never leak production endpoints in dev defaults.
