# W15 static acceptance: inspect decoder signal evidence

Expected exact predecessor [W14](https://github.com/suhas-sunder/morsewords/commit/c81810547d97d36967816bc3cc480f4a5ad99899); underlying W03 decoder onboarding and W12/W14 playback are ancestors. Source `3fe850101c1f66699040d66a8d0420ebfd825bfc`; no later audio integration work. Provides bounded signal envelope/regions/timing evidence and exposes real detection values rather than inferred confidence. No new URLs or changes to consent/ads.

Full typecheck, production static build, canonical inventory and 38 artifact checks passed; scoped Chromium desktop/mobile checks cover signal visualization, audio decoder input and error paths, onboarding, controlled audio analysis and accessibility. Off-origin requests blocked; no live ads or hosted preview. Release means only a normal exact authorized advance of main against W14, then observe host. No sitemap action, targeted rollback.

Final acceptance: 64/64 desktop and mobile Chromium browser and unit cases passed with advertising traffic blocked.
