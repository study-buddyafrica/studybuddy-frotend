# SBA-DEL-2026-007 — Live Classroom Two-Layout Alignment

Stacked on the teacher dashboard commit `bf23d166115de9122853f6ea7e782c30583de471`.
Scope: live classroom layouts (Whiteboard + Chat) and student/teacher lesson-flow alignment.

## Contract / flow map

| Flow step | Frontend call | Backend contract (merged PR #91) | Role / state gate |
| --- | --- | --- | --- |
| Student requests lesson | `POST /api/student/session-requests/` (`RequestLessonModal`) | `StudentSessionRequestView` | `IsStudent`, verified teacher; `status=pending`, zero wallet debit |
| Teacher reviews request | `POST /api/teacher/session-bookings/<id>/review/` (`ReviewRequestModal`) | `TeacherSessionReviewView` | `IsTeacherOrAdmin`, booking owner; accept only `pending`; decline `pending/accepted/confirmed`; suggest_time `pending/accepted` |
| Student confirms & pays | `POST /api/student/session-bookings/<id>/confirm-pay/` (`ConfirmPayModal`) | `StudentSessionConfirmPayView` | `IsStudent` owner; status must be `accepted`; debits wallet, holds escrow, sets `confirmed` + `is_allowed=True` |
| Student confirms escrow | `POST /api/student/session-bookings/<id>/cancel/` (`MyLessonsScreen`) | `StudentSessionCancelView` | `IsStudent` owner; pending/accepted or confirmed within rules; refunds held escrow |
| Teacher initializes / re-enters live session | `POST /api/v1/conferencing/initialize/` (`conferencingService.initialize`) | `ConferencingInitializeView` | `IsTeacherOrAdmin` + `IsVerified`; idempotent per booking; returns signed JaaS JWT + tenant room + whiteboard link |
| Student joins live session | `POST /api/v1/conferencing/<session_id>/join/` (`conferencingService.join`) | `ConferencingJoinView` | `IsStudent` + `IsVerified`, booking owner only; signed participant JWT; also sets heartbeat TTL |
| Heartbeat (30s) | `POST /api/v1/conferencing/<id>/heartbeat/` | `ConferencingHeartbeatView` | Authenticated participant; Redis TTL 30s (not durable attendance %) |
| Whiteboard snapshot (30s) | `POST /api/v1/conferencing/<id>/whiteboard/` | `ConferencingWhiteboardView` | Teacher room only, existing loop preserved |
| Leave room | `POST /api/v1/conferencing/<id>/leave/` | `ConferencingLeaveView` | Participant authorized (backend hardened) |
| Teacher ends class | `POST /api/v1/conferencing/<id>/complete/` | `ConferencingCompleteView` | `IsTeacherOrAdmin`; explicit confirm modal before call; completes session + escrow settlement gate |
| Teacher booking list | `GET /api/booked-sessions/` (also `GET /api/student/session-bookings/`) | `SessionBookingListView` / `SessionBookingCreateUpdateView` | Authenticated; teacher sees own bookings incl. read-only `live_session_id` |

### Confirmed wiring mismatches fixed

1. **Teacher classroom authorization** — `Liveclass.tsx` previously called the student-only `POST /api/v1/conferencing/<id>/join/` and silently fell back to the unsigned stored meeting link on failure. It now resolves the booking id (explicit `session_booking_id` or `live_session_id` → booking map from `/api/booked-sessions/`) and calls the teacher-only idempotent `initialize` endpoint, failing closed when no valid room URL or signed JWT is returned. The Jitsi init path also rejects a missing token.
2. **Student live-class route** — `/student-dashboard/live-class` was a deferred placeholder; it now mounts the existing `StudentLiveClass` room component (still inside `ProtectedRoute requiredRole="student"`).
3. **Student joinability gate** — `StudentLiveClass` previously listed pending/accepted bookings as live/joinable based only on time. It now filters to `confirmed`/`completed` bookings and requires an initialized live session before enabling "Open class"; otherwise it shows a disabled "Waiting for teacher" state.
4. **Student self-attendance** — removed the "Mark attended" button and PATCH call; the backend only permits teacher/admin attendance marking (`403` for students).
5. **Confirmed lesson entry point** — `MyLessonsScreen` shows a "Join live class" link to `/student-dashboard/live-class` on confirmed bookings that have a `live_session_id`.
6. **Chat removal** — deleted `sendChatMessage`, composer, send button, and seeded sample chat from the student room; Jitsi `TOOLBAR_BUTTONS` no longer includes `chat` in either role (microphone/camera/desktop/hangup/tileview retained).

## Two-layout classroom behavior

Shared primitives live in `src/components/conferencing/classroomLayout.ts`:

- `ClassroomRoomLayout` always mounts three slots — whiteboard panel, chat panel, JaaS stage panel — and toggles inactive panels with CSS `hidden` only, so the whiteboard iframe and Jitsi container keep DOM identity across layout switches.
- `ClassroomLayoutToggle` switches the presentational `layoutMode` state only. Switching never calls `join`, `initialize`, `leave`, `disposeJitsi`, resets the whiteboard, or touches the 30s heartbeat/snapshot intervals (layout mode is not in any effect dependency list).
- Chat layout shows `Chat functionality is coming soon` in a read-only banner panel. It has no input, textarea, form, send button, or fabricated messages.
- `ClassroomControls` renders mic / camera / share screen / leave controls for both roles in both layouts.
- Teacher "End class" now opens an explicit confirmation dialog describing the completion + escrow settlement consequence before calling `/complete/`.

## Deferred / out of scope

- Real chat backend and chat message transport (explicit user decision).
- Durable attendance percentage in the classroom panel (Redis telemetry is ephemeral).
- Student self-attendance / manual attendance marking (teacher `complete` flow owns settlement).
- Redesign of the teacher classroom list/create UI beyond the fixes above.
- Recurring availability / video feature changes.
