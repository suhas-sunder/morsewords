# W19 static release readiness

Required exact preceding verified ref: `3ca9b4a690b331edcdd1065706855f1291a45b0c` (W18). Original slot 2027-04-25; staging does not change it.

Explain wrong answers: Shared bounded comparison of submitted normalized answers; route-specific grading and retry/reveal contracts preserved.

Acceptance: No answer leakage before submission; exact token differences; accessible status announcements.

Typecheck, static production build (1,179 sitemap documents; 567 redirects; zero functions), 38 artifact checks, and 74 scoped browser/unit cases passed. External requests and ads blocked. No hosted preview or deployment. Release means pushing the already verified ref to main when authorized, not extra release-day QA.
