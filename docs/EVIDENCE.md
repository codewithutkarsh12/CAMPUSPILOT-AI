# Engineering evidence
Local development host had DNS failures. Vercel isolated Node 24 sandbox successfully installed dependencies and produced Next.js 16.5.1 production build. Initial TDD run failed due to missing engine; then eight domain tests passed. Expanded suite: 17 unit/API tests passed after fixing same-origin validation. Coverage is for engine, advice and API modules only; no browser UI coverage implied. Typecheck passed. Production dependency audit reported zero known vulnerabilities at the time tested. AI provider mocked; real Gemini not configured. 
## Six evaluation metrics
- Code quality: typed modular implementation; typecheck and production build passed. No separate lint certification.
- Security: API validation, body cap, origin check, no-store, basic request cap, headers, disabled external AI and mock response checks; production audit passed; no comprehensive ASVS certification.
- Efficiency: no runtime chart or animation libraries; no Lighthouse or real-user performance figures yet.
- Testing: 17 unit/API tests passed. After installing isolated browser libraries, Playwright detected proxy origin rejection and mobile overflow. Fixed both; final 2/2 browser tests passed (Chromium), including 320, 375, 390, 768, 1024, 1440 px and persistence.
- Accessibility: semantic layout, labels, focus, skip link, reduced motion; axe-core automated check at 390px reported zero tagged violations; full WCAG conformance not established.
- Problem alignment: campus student utilities, attendance what-if and deadline planning; no student validation or official score yet.
