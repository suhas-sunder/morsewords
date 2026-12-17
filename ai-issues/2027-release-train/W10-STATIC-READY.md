# W10 translator input diagnostics: static release handoff

W10 original implementation f58d08cce9a704967021c765aae2c2219c8cfa9f; no mapped amendment. Exact candidate predecessor is W09 on the static release chain. Only visible input diagnostics for the core translator; output semantics, decoder boundaries and future weeks are unchanged.

Scoped checks cover locating unsupported/normalized input as entered, repeated emoji/combining accents, smart marks/whitespace, bounded long pastes, original output, keyboard and responsive diagnostics, fuzzed Morse normalization and shared separator rules. Use local product output, block live ads, keep Netlify static with zero functions. Production action when scheduled is only the normal exact push to main; automatic deployment is observed afterward. No new URL, sitemap submission or hosted preview. Revert narrowly if needed.

Passed: exact production-mode static build and typecheck, 1,179 sitemap documents, 567 aliases, 38/38 current-checkout artifact checks and 26/26 desktop/mobile browser and fuzz cases. Only a final inert blank line was normalized after compilation; executable inputs are unchanged.
