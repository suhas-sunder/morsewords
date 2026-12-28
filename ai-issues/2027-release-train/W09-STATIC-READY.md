# W09 static acceptance: defer global library navigation data

Expected predecessor: accepted W08 (including internal W07). W09 implementation 31425946b27c35a643a99e0bb426cda071fbddd2 and both amendments 602802276910ddf5fe3ca083c11acc1155217a77 and 050fd3c12146145acbc5b7129c51a8840139b806. Apply applicable Tranche A setup/evidence ffce7ae259a600c418ad210a6399a0a9c18a587e while retaining the current static release notes and uniform implementing-agent rule. No W10+ content.

Scope: move large library discovery data out of the initial global client chunk, retain crawlable direct library links and featured cards, fetch/cached search index only when needed, preserve focus/retry behavior and homepage content. The generated navigation index freshness check passed at 42,220 bytes; published output matches the source index byte for byte. A test proved missing/stale files are rejected without silently generating new content.

Development verification: exact static typecheck and production build passed, 1,179 sitemap paths, 567 aliases and 38/38 current-checkout artifact checks. Checks use offline static serving and no real ad requests. No public publication, no hosting change, no sitemap additions. A release is only the authorized normal exact main push after W08; deployment observation follows. If rollback needed, revert only this slice, preserving W08 and later independent fixes.

Final browser acceptance: 54/54 ad-blocked desktop/mobile cases passed, including lazy retrieval, failure/retry, caching, keyboard/focus, featured library parity and homepage rendering. The standalone navigation-index invariant test also passed.
