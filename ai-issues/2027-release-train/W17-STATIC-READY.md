# W17 static release readiness

- Scope: isolate full catalog and suitability payloads from individual book/audiobook/print browsers; retain exact approved title data, ordering, startup excerpt/fallback/retry and full-text playback, print/export, canonical indexability, and existing ads. Includes required Tranche B transitive selector and active build-time release guidance; no other release scope.
- Exact required predecessor: W16 `10314add8f1eb2a0b8d1713d5974732877417d56`. Original slot: 2027-04-11; this note does not change schedule. Release is normal push of the already verified ref to main, not separate release-day QA or hosting changes.
- Typecheck and static production build: 1,179 sitemap documents, 567 permanent redirects, zero functions. 38/38 artifact and 524/524 title projections passed. Existing smoke suite: 28 static browser cases. Broader core: 40 static desktop/mobile browser cases. 30 release-integrity tests plus manifest validation and three source SEO audits passed.
- Exact W16 and W17 static mobile lab comparison: book/audiobook/print loaded 43–47% less raw JS and 21–24% less gzip JS; title HTML increased by 260–460 bytes. Home and audio control HTML sizes unchanged with +141 bytes raw JS each. Not field performance.
- Test adaptations were confined to offline approved text fixtures and synthetic future release-manifest cases. No validity or runtime assertion was weakened, and no unverified week claims validation.
- External requests and advertising blocked. No live AdSense check, hosted preview, release-time verification or deployment was performed.

104 scoped static browser cases and all 8 development-only state-machine cases passed separately. The production bundle intentionally contains no development hook.
