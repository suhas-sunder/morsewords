# W14 static acceptance: compare canonical tone presets

Expected predecessor [W13](https://github.com/suhas-sunder/morsewords/commit/4e53813409a247fe9b86a5d045f1676f2493b1f4). Exact existing feature `c4d7813c8789a12586b8787e250c83b97973c5d1`; no amendment and no new routes. Compares two tones explicitly while preserving timing and saved preferences. Stops prior playback on input, close, navigation or unsupported audio. Existing standard and creative scopes remain distinct.

Typecheck, full production static build, canonical inventory and 38 artifact checks passed. Chromium desktop/mobile cases check complete canonical preset registry, keyboard/mobile comparisons, explicit audio unlock and rejected activation, saved preferences, and playback teardown. No actual ads or third-party traffic. Release means exact authorized main push against W13 only, then observe automatic hosting. No sitemap action; rollback scoped revert.

Final acceptance: 24/24 ad-blocked desktop/mobile browser and unit cases passed.
