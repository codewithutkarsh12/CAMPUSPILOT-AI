# CampusPilot AI
Campus vertical — independent student academic decision support. Students can record class attendance, simulate missed lectures, calculate recovery, rank deadlines, allocate study time and request contextual coaching.
## Run
Node 22.16+ or 24, npm ci, npm run dev. For production npm run build and npm start.
## Architecture
Next.js App Router / React / TypeScript; pure validated domain engine shared by browser and API; localStorage persistence; POST /api/plan returns calculated plan and optional Gemini explanation. Gemini disabled by default; use a permitted free-tier key and model via server-only environment settings. No database or login needed. Demo records are synthetic. Do not enter sensitive personal data.
## Assumptions
Attendance policy is user-entered. Future class availability is unknown. Deadline offsets are manually managed rather than synced with a calendar. Study allocation is a deterministic earliest-deadline-first heuristic, not a claim of globally optimal scheduling. AI explanations are supplementary, never the calculation authority. Per-instance request cap is best effort, not distributed abuse protection; do not enable external AI publicly without provider quota and stronger rate controls. Browser storage may fail or be cleared. No claims of institutional endorsement, official score or real-world adoption.
## Verification
npm test; npm run test:coverage; npm run typecheck; npm run build; npm audit --omit=dev; npx playwright install chromium; npm run test:e2e. See docs/EVIDENCE.md for recorded results and limits.
## Disclosure
AI-assisted original implementation; organizer development authorization reported by participant. Confirm all remaining competition rules before submission. No automatic submission.

## Live application
https://campuspilot-ai-ten.vercel.app — production deployment of commit d5e05e0bd6a560320279f9843f0b2889c6a141df, verified public HTTP 200 and working academic plan API.

## V2 — Flight plan
The public landing at `/` introduces the recovery scenario. `/workspace` is the working app, `/workspace?demo=1` loads a clearly labeled demonstration and asks before replacing existing records. Existing local storage is preserved. SEO routes include sitemap, robots, icon, social card and a custom 404. See docs/DESIGN.md and docs/V2-REVIEW.md.

## V3 — Semester feasibility
The semester forecast calculates the minimum attendance required by the end of the estimated remaining classes, maximum hypothetical absences, achievable best case and projected final attendance. Estimates are explicitly not official allowances. Compare options without changing recorded attendance. Download a plain-text action plan locally. No new runtime dependencies or external service access.

## V4 — Calendar, attendance analytics and adaptive appearance
Legacy relative deadlines migrate to fixed local calendar dates on first load. Date urgency refreshes on focus and every 30 seconds while open. Calendar browsing is local, not connected to Google Calendar. Attendance snapshots begin at migration or record creation; at most 100 per subject, with actual updates shown as a trend. Light, dark and system appearance persist on the device. Gemini remains disabled. No added runtime dependencies.

## V5 — Security hardening
Coaching sends numerical values with request-local aliases; no real subject/task names, persistent identifiers, dates or histories. The public API is deliberately rules-only, even if a provider flag is set. It enforces exact JSON media type, request origin/browser metadata checks, a 32 KiB streaming body cap, a five-second body-read deadline and a per-instance request/concurrency gate. See docs/SECURITY.md for the scope and residual risks.
