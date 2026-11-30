# TypeScript & Code Quality Standards

**Project:** StudyBuddy Africa Frontend (`studybuddy-frotend`)
**Compliance:** 100% Strict TypeScript Target (Zero Vanilla `.js`/`.jsx` files in `src/`)
**Authoritative Document:** SBA-DEL-2026-006 Phase 2 Standards

---

## 1. Core Principles

1. **Zero Vanilla JS in `src/`:** All runtime code in `src/` must be written in TypeScript (`.ts` for logic/services/helpers, `.tsx` for React components).
2. **Strict Mode Enabled:** `tsconfig.json` runs with `"strict": true`, `"noImplicitAny": true`, and `"skipLibCheck": true`.
3. **No Unchecked `any`:** Avoid `any`. Use specific interfaces, typed unions, generic constraints, or `unknown` with runtime type narrowing.
4. **Single Source of Truth:** Central domain types reside in `src/types/`. Avoid declaring duplicate interfaces across components.

---

## 2. Type Architecture (`src/types/`)

All ambient and domain interfaces are grouped logically under `src/types/`:

| Module | File | Responsibilities | Key Exports |
|---|---|---|---|
| **Auth** | `src/types/auth.ts` | User identities, auth tokens, decoded JWTs, sessions | `UserInfo`, `UserRole`, `DecodedToken`, `AuthSession` |
| **Onboarding** | `src/types/onboarding.ts` | Wizard steps, role paths, step submission payloads | `OnboardingRole`, `OnboardingStep`, `StoredUser`, `UserDashboardData` |
| **Conferencing** | `src/types/conferencing.ts` | JaaS 8x8 sessions, JWT tokens, whiteboard payloads | `AdaptedSessionPayload`, `LiveSessionState`, `WhiteboardSnapshot` |
| **API** | `src/types/api.ts` | Standard backend envelope, errors, pagination | `ApiResponse<T>`, `PaginatedResponse<T>`, `ApiError` |
| **Barrel** | `src/types/index.ts` | Unified re-export surface for all types | Re-exports all type modules |

---

## 3. Import Path Standards

- Use root-relative path alias `@/*` mapped to `src/*` for clean cross-module imports:
  ```ts
  // Preferred
  import { UserInfo } from "@/types/auth";
  import { authStorage } from "@/lib/authStorage";
  import { authService } from "@/services/authService";

  // Avoid deep relative paths
  import { authStorage } from "../../../../services/authStorage";
  ```

---

## 4. ESLint & Code Hygiene

1. **Hook Dependencies:** Comply with `react-hooks/exhaustive-deps`. Do not omit callbacks or state setters from dependency arrays unless memoized or stable.
2. **Unused Imports & Variables:** Remove dead imports. Prefix intentionally unused function arguments with `_` (e.g., `_event`, `_index`).
3. **Whitespace & Formatting:**
   - Run `git diff --cached --check` prior to commit to catch trailing whitespace or carriage returns.
   - Use 2-space indentation, semicolons, and double quotes for JSX attributes.

---
## 5. Verification Gates

Before opening a pull request or creating a phase commit, the following gates must exit with `0`:

```bash
# 1. Type check
npx tsc --noEmit

# 2. Lint check
npm run lint

# 3. Production build check
npm run build
```
