# W06 reference provenance: static release handoff

Expected predecessor W05: `9098c83e07c50ba1d5bd9cb485d44516dfa4d388`. Scoped source `42ade9c52351ca072a4250ff198e7b78e3f5097b` and both reviewed amendments `dcf88d35385c8e85ce9ea0f2db7e8497da2b2a1c` and `ca9f244f70ec30cbfe9f8969e2708e83ebe9648e`. No W07/W08 or subsequent hardening. Dictionary and punctuation source notes distinguish ITU standard symbols from practical extensions without changing encoder/decoder mappings.

Development checks: typecheck and 16 ad-blocked desktop/mobile Chromium checks on production-emitted assets, including canonical symbol mappings, reference paths and metadata, punctuation source scope, dictionary filtering/copy, shared table parity, and dark/mobile layout. No live ads, previews or hosting configuration changes. No sitemap URL additions. When scheduled, only advance the exact verified SHA against W05 and observe automatic hosting afterward. Roll back W06 narrowly if required, preserving W05.

Rebuilt on the recovered workspace: full Netlify static build succeeded. 1,179 canonical sitemap documents, 567 aliases, 37/37 artifact checks, true static 404, and no server/function/SPA fallback.
