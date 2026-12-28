# W12 static acceptance: shared audio lifecycle

Exact expected predecessor [W11](https://github.com/suhas-sunder/morsewords/commit/7c0253b9eb1d566e69e97acc1a9254a97e7d5590). Original scope `c6df055b86a7bd08c4dd31ebe6e0a42189bbbd07`, no mapped amendment. Protect existing audio outputs and preferences while preventing stale or duplicated playback across audio tools and previews. No future audio changes in this package.

Production static build and typecheck passed (1,179 sitemap entries, 567 redirects, 38/38 local artifact checks). Playback QA uses the locally built production pages, offline data and blocked off-origin requests. It covers quick play/stop, reuse of context, pause/resume, startup cancellation, rejected/unsupported paths, preset and mute behavior, reference audio navigation, and activation on the original tap. Browser evidence is Chromium desktop and mobile emulation, not a claim of native WebKit/device coverage. No new routes or sitemap changes. Release is only an authorized non-force push of this exact branch to main against W11, then observe Netlify. No preview or real ad request; rollback a scoped revert.

Final acceptance: 64/64 ad-blocked desktop/mobile browser and unit cases passed (2.8 minutes).
