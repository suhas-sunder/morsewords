# W21 static release readiness

Required exact preceding verified ref: `0be91fffb5cfad43291d5eeb5870005c5bc9ff2b` (W20). Original slot 2027-05-09; staging does not change it.

Short session completion: Truthful short/early session completion, one-credit scoring, active typing time, local review outcomes and accessible nested results dialogs.

Acceptance: Paused time excluded, finish early, replay doesn't inflate success, browser reload continuity.

Typecheck, static production build (1,179 sitemap documents; 567 redirects; zero functions), 38 artifact checks, and 108 scoped browser/unit cases passed. External requests and ads blocked. No hosted preview or deployment. Release means pushing the already verified ref to main when authorized, not extra release-day QA.
