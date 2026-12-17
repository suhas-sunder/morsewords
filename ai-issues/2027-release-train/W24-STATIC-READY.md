# W24 static release readiness

Exact required predecessor: `1f8a7e1a7791395bf926769657da1101031eada4` (W23). Includes only original W24 and its required amendment: explicit local learner-data export/import, preview, privacy opt-ins, bounded schema, backup and conflict-safe undo. Original slot 2027-05-30; staging makes no calendar change.

Verified in the same implementation/development task:
- Typecheck and production static build; 1,179 sitemap documents, 567 permanent redirects, 0 functions.
- 218 scoped desktop/mobile integration cases for W18–W24, including keyboard learning, non-flash listening, private data handling, invalid/oversized files, backups and undo; 40 core browser, 28 smoke, 38 output and 30 release-integrity checks, and all three source SEO audits.
- 524/524 title projections and all three browser detail payload gates passed. In the 8-route W16-to-W24 cumulative static lab comparison, initial HTML-declared JS is 47–52% lower on book/audiobook/print (24–28% gzip); on home/audio it rose about 2.2% raw and 1.6% gzip; the three learning surfaces added 2.6–4.6% raw JS. The learner-data panel remains absent from initial JS preloads. Local bytes, not field performance.

External requests and advertising blocked; no live ad check, hosted preview or deployment. Release means push this ready ref to main only when authorized. W25–W52 are proposals, not validated or scheduled by this work.
