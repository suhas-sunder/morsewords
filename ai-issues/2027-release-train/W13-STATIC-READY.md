# W13 static acceptance: recover interrupted exports

Exact predecessor [W12](https://github.com/suhas-sunder/morsewords/commit/acd42c52b3c9225e28a87f35f3e91d0c92698439). Source implementation `c2610bb026ab5f0f7fadfefd90179e8f4ed098d2` plus its mapped amendment `9400be3db37ab3cf477ab8a15160c5e9f4f02f76`; no later preset/comparison work. Recovery owns current input and progress, resumes safe pending parts only, avoids duplicate downloads, releases generated resources, and reports truthful failures. No URLs, ads, consent or hosting changes.

Typecheck, complete production static build (1,179 sitemap entries and 567 aliases) and 38/38 local artifact checks passed. Offline Chromium desktop/mobile verification covers real MP3/WAV export recovery, cancellation, retry/time accounting, source replacement, export timing, video generation and book/audio parity with off-origin traffic blocked. Release is only the authorized exact normal main push after W12; observe the existing host afterward. No preview deployment and no sitemap submission needed; scope rollback narrowly.

Final acceptance: 66/66 ad-blocked browser and unit cases passed in both Chromium projects.
