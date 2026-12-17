# W04 timing lab: validated on the static production base

Candidate: scoped W04 from PR #5 (`7b5f6f95b31be424f00d4d586b170d6333c212dc`), applied cleanly to exact published static main `ac8984281f1d010937fff276b0427ba68da067b1` (Netlify deploy `6b2337546626a448ef6a7836`). W01–W03 are already ancestors; do not replay old release branches or include subsequent packages.

- No timing engine, hosting, URLs, ads or consent changes. W04 adds only the shared timing lab and wires it into both existing timing pages.
- `npm run typecheck` and `npm run build:netlify` passed with Node v24.24.0 and existing workspace dependency versions. Finalizer verified 1,179 sitemap documents and 567 redirects; hosted-format slashless timer, Farnsworth and Audio HTML exist, with 404 document, no server bundle, no deployed-function launcher and no SPA fallback.
- 6/6 Playwright timing lab tests on finalized static output, Chromium desktop and mobile, off-origin requests blocked before navigation. Covers PARIS duration, keyboard, range and clamp, malformed/retained preferences, Audio continuity, axe and console. No hosted QA or real ad requests.
- Exact pre-push string target is the branch head; expected main is the base above. Scheduled operation, once the scope/date is authorized, is non-force main advance only and automatic Netlify deploy confirmation. If main changes, refresh during development. Rollback is a scoped revert or prior static deploy above. No sitemap URL added. No approval, date or production deployment inferred from this technical handoff.
