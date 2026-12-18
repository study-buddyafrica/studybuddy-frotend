# SBA-DEL-2026-007 — Teacher Dashboard (Stitch `7114154764044876777`)

Stacked on the student dashboard commit `b3c10613f4160056742240466ff95dd88c26ab7b`.
Implementation lives in `src/features/teachers/workspace/` and is mounted through
`src/app/teacher-dashboard/page.tsx` + `src/app/teacher-dashboard/[...slug]/page.tsx`.
Authentication and role gating remain in `ProtectedRoute requiredRole="teacher"`.
Teacher API calls reuse the shared `axiosClient` (in-memory bearer + silent 401
refresh) and `FHOST` from `authHelpers` — no production URL is hardcoded.

Stitch screens are design references only. Every screen renders live API data with
truthful loading/empty/error states; no Stitch mock students, earnings, attendance
percentages, ratings quotes, or payout successes are hardcoded.

## Stitch screen → route → component → acceptance map

| Stitch screen | Route | Component | Acceptance / defer |
| --- | --- | --- | --- |
| Teacher Overview `4564d859753f4c94b36d995961942f0f` | `/teacher-dashboard` | `OverviewScreen.tsx` | Real `/api/me/teacher/` greeting + verification pill; KPI cards from `/api/student/session-bookings/` and `/api/wallet/` (available, held escrow, 70% net); pending-request queue with quick actions; next session card. No invented income/attendance. |
| Classes & Schedule `16a2f046d7de4dd2b830486912d5070e` | `/teacher-dashboard/classes` | `ClassesScreen.tsx` | Tabs (Upcoming / Weekly Availability / Past Sessions); EAT week grid built from real bookings + `/api/availability/`; add-availability modal posts `{date, end_date}`; pending request panel with Accept/Decline/Review;Launch Room only when `status=confirmed` and `is_allowed`. Recurring weekly rules deferred (no backend support). |
| Booking Request Review `dac0bd66923740df913eb3c22805aeae` | Modal | `ReviewRequestModal.tsx` | Accept / decline with reason / suggest time via `POST /api/teacher/session-bookings/<id>/review/`; explicitly states accepting does not confirm payment. |
| Wallet & Escrow `d07dc2eef10643f688d9807a5cf66add` | `/teacher-dashboard/wallet` | `WalletScreen.tsx` | Available balance, held escrow, estimated 70% net, recent `/api/wallet/` transactions, per-booking escrow ledger (cost + 70% net + escrow/booking status), 70/30 rule explained. Attendance % explicitly not shown (ephemeral Redis telemetry only). |
| M-Pesa payout modal `329ee7120cd64e8bb42aa8e21a4df538` | Modal on Wallet | `WalletScreen.tsx` | Visual reference only. Uses real `POST /api/withdraw/` behind explicit confirmation; clearly labels the pending Paystack transfer queue and states no instant M-Pesa B2C payout is dispatched. |
| Teacher Profile `e678df95121a4cce9af42f2d552332cc` | `/teacher-dashboard/profile` | `ProfileScreen.tsx` | Editable fields limited to `GET/PATCH /api/teacher/profile/` fields (bio, phone, hourly rate, experience, curricula, TSC number, qualification, institution, subjects). KYC card links to onboarding; payout recipient read-only status; 2FA/password/photo editing deferred (no API flow). |
| Video & Materials `f349a44f7efe4c079594eb0946a370e6` | `/teacher-dashboard/videos` | `VideosScreen.tsx` | Lists `GET /api/lessons/api/videos/teacher/<teacher_id>/`; upload creates a course Topic via `POST /api/topics/` (course + title + description + content_file) behind explicit submit. Drafts/revision PDFs/transcoding/view counts deferred (no contract). |
| Live Class `8759e3500eaa4da2b5b20de38ebce415` | `/teacher-dashboard/live-class` | `TeacherWorkspace.tsx` bridge | **Deferred visual redesign.** Renders the existing protected `Liveclass.tsx` JaaS/conferencing experience unchanged; no lifecycle behavior was reimplemented or mocked. Stitch host-room visuals remain deferred. |

## Backend contracts used

- `GET /api/me/teacher/`
- `GET /api/teacher/profile/` (GET/PATCH)
- `GET /api/student/session-bookings/`
- `POST /api/teacher/session-bookings/<uuid:pk>/review/`
- `GET /api/wallet/`, `POST /api/withdraw/`
- `GET /api/availability/`, `POST /api/availability/`
- `GET /api/subjects/`, `GET /api/courses/?mine=1`
- `POST /api/topics/` (multipart topic video upload)
- `GET /api/lessons/api/videos/teacher/<teacher_id>/`
- `GET /api/teachers/<teacher_id>/ratings/` (numeric only; no comment feed)
- `GET /api/calendar/events/` (directory helper)

## Known deferred items

- Stitch Live Class host-room redesign (existing `Liveclass.tsx` bridge retained).
- Weekly recurring availability rules (backend stores single date-range slots).
- Native Daraja M-Pesa B2C payout (queued Paystack transfer request only).
- Profile photo upload, 2FA, password change from the profile screen.
- Video drafts/revision PDFs, thumbnails, transcoding, compression.
- Notifications drawer (disabled placeholder in shell).
