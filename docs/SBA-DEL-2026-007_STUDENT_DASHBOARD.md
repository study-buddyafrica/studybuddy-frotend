# SBA-DEL-2026-007 — Student Dashboard (Figma `142:64`)

Implementation lives in `src/features/students/workspace/` and is mounted through
`src/app/student-dashboard/page.tsx` + `src/app/student-dashboard/[...slug]/page.tsx`.
Authentication and role gating remain in `ProtectedRoute requiredRole="student"`; the
temporary `DashboardUpgradeBanner` is preserved in the shell.

## Design provenance & frame map

Figma file `042tKV5ESnRAEPZ2kFa428`, page `142:64`. Design screenshots/mock data are
treated as visual hints only — every screen reads live data from the verified PR #91
backend contracts and renders honest loading/empty/error states.

| Figma frame | Route | Component | Acceptance |
| --- | --- | --- | --- |
| `201:5277` Student Dashboard Overview | `/student-dashboard` | `OverviewScreen.tsx` | Hero based on real next booking; 4 KPI cards (upcoming, completed, study hours, wallet available + held escrow); upcoming schedule; subject progress from `subject_performance`; honest placeholders for tutor feedback and videos. |
| `201:5578` Lessons — Upcoming | `/student-dashboard/lessons` | `MyLessonsScreen.tsx` | Tabs Upcoming / Completed / Cancelled-Declined; `subject_name || course_title || notes || "Lesson"`; pending/accepted/confirmed actions (`Cancel`, `Confirm & pay`); `declined` is never classified as upcoming. |
| `203:7015` Lessons — Completed | `/student-dashboard/lessons` (Completed tab) | `MyLessonsScreen.tsx` | Completed tab split from `status=completed`; shows attendance flag when present. |
| `203:7261` Lessons — Cancelled | `/student-dashboard/lessons` (Cancelled tab) | `MyLessonsScreen.tsx` | `cancelled` and `declined` (with `decline_reason`) render together; declined shows the tutor's reason. |
| `212:7532` Request New Lesson (Empty) | Modal on Lessons / Tutors | `RequestLessonModal.tsx` | Empty form state with dashed summary prompt; no upfront payment taken. |
| `213:7868` Request New Lesson (Filled) | Modal on Lessons / Tutors | `RequestLessonModal.tsx` | Filled summary shows tutor, EAT slot, estimated cost, wallet available; submits `POST /api/student/session-requests/`. |
| `216:8592` Request New Lesson (Success) | Modal success state | `RequestLessonModal.tsx` | "Lesson request sent" — explicitly states no funds deducted and next step is tutor review; stale "Booked & Confirmed" copy is not reused. |
| `201:6511` Student Wallet | `/student-dashboard/wallet` | `WalletScreen.tsx` | Available balance, held escrow, recent_transactions ledger (reference/amount/status from `/api/wallet/`); top-up uses `POST /api/wallet/deposit/` -> Paystack `checkout_url`. |
| `216:8890` M-Pesa STK Push modal | `/student-dashboard/wallet` | `WalletScreen.tsx` (deferred note) | **Deferred:** no native Daraja STK endpoint exists. The real Paystack hosted-checkout modal is implemented and the legacy STK visual is explicitly labeled deferred rather than mocked. |
| `201:5825` Tutor Directory & Session Booking | `/student-dashboard/tutors` | `TutorsScreen.tsx` | Verified tutor cards from `/api/teachers/list`; search/subject/max-rate filters; ratings shown only when real; `Request lesson` opens the request modal pre-selected to that tutor. |
| `201:6149` Performance & Attendance | `/student-dashboard/performance` | `PerformanceScreen.tsx` | Flat `StudentPerformance` schema (`lessons_completed`, `total_study_time_hours`, `avg_teacher_rating`, `subject_performance`) + `CompletedLessonsView`; persistent attendance is explicitly labeled unavailable (ephemeral Redis only). |
| `202:6759` Profile & Settings | `/student-dashboard/profile` | `ProfileScreen.tsx` | Editable fields match `StudentProfileUpdateSerializer` only (curriculum, target_subjects, goal, parent phone, gender, birth date, contacts); parent link code / notification prefs / Google link deferred. |
| Stitch `bbe23b672f824b378653edcdefbca45c` Confirm & Pay Escrow modal | Modal on Lessons | `ConfirmPayModal.tsx` | **Design provenance: Stitch-only** (absent from Figma `142:64`). Shows cost, wallet available, shortfall warning, `POST /api/student/session-bookings/<id>/confirm-pay/`; surfaces `INSUFFICIENT_FUNDS` with link to Wallet. |
| Live Class / Video Library | `/student-dashboard/live-class`, `/student-dashboard/videos` | `DeferredScreen.tsx` | Explicit deferred screens inside the shell; not claimed as implemented. |

## Backend contracts used

- `GET /api/me/student/`
- `GET /api/student/session-bookings/`
- `POST /api/student/session-requests/`
- `POST /api/student/session-bookings/<uuid:pk>/confirm-pay/`
- `POST /api/student/session-bookings/<uuid:pk>/cancel/`
- `GET /api/wallet/` and `POST /api/wallet/deposit/`
- `GET /api/teachers/list`, `GET /api/subjects/`
- `GET /api/student/profile/` (GET/PATCH)
- `GET /performance/api/student-performance/<student_id>/`
- `GET /lessons/api/completed-lessons/<student_id>/`

All requests use the shared `axiosClient` (in-memory bearer token + single silent
refresh on 401). API base comes from `NEXT_PUBLIC_API_URL` or same-origin/local fallback;
no production URL is hardcoded.
