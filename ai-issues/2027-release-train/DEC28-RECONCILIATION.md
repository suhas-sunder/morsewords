# Dec 28 release train reconciliation

Original main was advanced only by the recovery documentation commit caff79863cc1a6431c6a893a5447c45fcb69274d. No runtime change. All 18 original approved trees and refs preserved. New branches have one exact previous parent each; direct Git tree comparison to each old accepted commit shows a single changed path, the newer recovery document. Fresh check rows below only qualify as READY when tests pass. Existing dates and execution owner unchanged; no main advance, no deployment.

| Package | Prior accepted SHA | New review SHA | Expected predecessor | State |
|---|---|---|---|---|
| W06 | `7bbad414e569660022947ac758441f5f05f1cec0` | `531f396148b63f52edb7e601d78b85e52f5f03bd` | `caff79863cc1a6431c6a893a5447c45fcb69274d` | READY — fresh checks pass |
| W08 | `22ca6a409442a64a2f98d71104f7ce528bfe4c86` | `3282e153a6d9ab78603ac2f0165d282d364d847e` | `531f396148b63f52edb7e601d78b85e52f5f03bd` | READY — fresh checks pass |
| W09 | `5ab1dc103299173282ebd1ade844fdbadbbf82ef` | `3930465b236092c1f030a4f5cdf7243c60145155` | `3282e153a6d9ab78603ac2f0165d282d364d847e` | READY — fresh checks pass |
| W10 | `d3718dfeba728139ccd5ca7c22153395e7bf8ba1` | `6be79000e9975fd6e9d92832d28cad491344ff92` | `3930465b236092c1f030a4f5cdf7243c60145155` | READY — fresh checks pass |
| W11 | `7c0253b9eb1d566e69e97acc1a9254a97e7d5590` | `25f7ca0904bb8d0f1e51df579acd2a60ec5eeb64` | `6be79000e9975fd6e9d92832d28cad491344ff92` | READY — fresh checks pass |
| W12 | `acd42c52b3c9225e28a87f35f3e91d0c92698439` | `09aab87ac279630e7510792bfec0ab63bc4dc678` | `25f7ca0904bb8d0f1e51df579acd2a60ec5eeb64` | READY — fresh checks pass |
| W13 | `4e53813409a247fe9b86a5d045f1676f2493b1f4` | `9fcb68bc8db9770df02dd391a13d28c42c64ca3d` | `09aab87ac279630e7510792bfec0ab63bc4dc678` | READY — fresh checks pass |
| W14 | `c81810547d97d36967816bc3cc480f4a5ad99899` | `b6930a4ac0ee7a5e38fe6dd3f894aed281c8b18c` | `9fcb68bc8db9770df02dd391a13d28c42c64ca3d` | READY — fresh checks pass |
| W15 | `e7aaaa48913d3b403bb371dda36cf8a10305fe52` | `2b0c023e424c3b8bf8dd204e03d17387d2c6fb86` | `b6930a4ac0ee7a5e38fe6dd3f894aed281c8b18c` | READY — fresh checks pass |
| W16 | `10314add8f1eb2a0b8d1713d5974732877417d56` | `e8aedf0c79510b67694237238573de81845cb0cf` | `2b0c023e424c3b8bf8dd204e03d17387d2c6fb86` | HOLD — native MediaRecorder verification failed |
| W17 | `92333a9cbc6cf6f83aaa726119178a601f96a35e` | `483148629febf984102cfe96859bbc3e92771b98` | `e8aedf0c79510b67694237238573de81845cb0cf` | DEVELOPMENT — fresh checks queued |
| W18 | `3ca9b4a690b331edcdd1065706855f1291a45b0c` | `0b2d9263c55399a7746a762d5bdf4395b196a2d3` | `483148629febf984102cfe96859bbc3e92771b98` | DEVELOPMENT — fresh checks queued |
| W19 | `1706434dddb969c7b7a7c1d26c8f35028b3f5f81` | `33a9a015462c287164d06d4391ac0df55583b2d8` | `0b2d9263c55399a7746a762d5bdf4395b196a2d3` | DEVELOPMENT — fresh checks queued |
| W20 | `0be91fffb5cfad43291d5eeb5870005c5bc9ff2b` | `7bd9ab46865d589b68e66ba55d3f920fb6e95137` | `33a9a015462c287164d06d4391ac0df55583b2d8` | DEVELOPMENT — fresh checks queued |
| W21 | `63ce2ed855447685022cd0f68681144fa997c6d2` | `74b9763270db73eef4dd5c3ca3eb6a819a1d0866` | `7bd9ab46865d589b68e66ba55d3f920fb6e95137` | DEVELOPMENT — fresh checks queued |
| W22 | `740c0bdd75f0a8444aba3cb23a482c07400f3475` | `d46b918536ebc1034ace3b5000dad21fb1458ba9` | `74b9763270db73eef4dd5c3ca3eb6a819a1d0866` | DEVELOPMENT — fresh checks queued |
| W23 | `1f8a7e1a7791395bf926769657da1101031eada4` | `691ee47e1f026c3541fcfff8505792de81220731` | `d46b918536ebc1034ace3b5000dad21fb1458ba9` | DEVELOPMENT — fresh checks queued |
| W24 | `c61f152308c87e29a8f2405c2f51f6fd73a528da` | `e462a96cc49cbdfc38de3542f8202d98d9f9608d` | `691ee47e1f026c3541fcfff8505792de81220731` | DEVELOPMENT — fresh checks queued |

## W06 — READY (Dec 28 11:43 Toronto)

Actual remote tree `8e600bc73297c06a80942fe85efcc04c7ccbadfb` matches exact local tested tree. Original W06 runtime paths byte-identical. New branch `review/dec28-reconcile-w06` at `531f396148b63f52edb7e601d78b85e52f5f03bd`; expected main `caff79863cc1a6431c6a893a5447c45fcb69274d`. Fresh typecheck, full Netlify static build (1,179 sitemap documents; 567 permanent redirects), 37/37 local current-checkout checks and 16 ad-blocked desktop/mobile Chromium checks passed. Local commit metadata differs from remote but tree SHA identical; exact remote ref and parent independently fetched. No live ad impressions, no deploys, no release-day acceptance. W06 release Dec 31 11:30 Toronto remains exact non-force main advance only. Remaining branches are not new READY entries until their corresponding fresh validation completes.

Local verification log SHA-256 receipts:
- W06-final.log: `49d01256d30fade3ad7a7adc989d1a3bc9f4be6e1215c3b170baa78d638c19f6`
- W06-build.log: `a9aa89997dc029be2f1b6dcb8191815786e2e3b601bf14dd41577ecc1dbb7aa6`
- W06-browser.log: `8eeb9685be89df08bba1492bd8aee45a79e50c646222103485c28827c7d8c91d`
- W06-switch.log: `98862620b7e1302a611fa899ea3ebd6e919a41ea6aa045cf027e4f9ccc030ccd`
- W06-http.log: `43eb42681387b959884ffae75dce2745b83f691124ea6c5bb1e13c3fa8a2d084`
- W06-type.log: `165a5beaf748884c377aeef1640c5425f4c092db7d553588175e62fd7d299c59`

## W08 — READY (Dec28 11:48 Toronto)
Exact remote tree `8fa08b6a2317b27bedb75f4399147e4e3efdea0f` matches locally tested tree. Parent `531f396148b63f52edb7e601d78b85e52f5f03bd`, W08 exact scope incl internal W07 unchanged. Fresh typecheck, static Netlify build 1179 sitemap URLs/567 redirects, 37/37 local artifact checks, 46 ad-blocked Chromium cases (library outage, loading, quality inventory, audiobook parity, startup preview). No deployment. Jan7 11:30 Toronto unchanged. Log SHA-256 receipts:
- W08-build.log: `0f977c4ed35fa9b81d0d7cdf3be80647deb2a159ccddb7ad7aa0aeb8fb3302ac`
- W08-http.log: `43eb42681387b959884ffae75dce2745b83f691124ea6c5bb1e13c3fa8a2d084`
- W08-browser.log: `b23f501f65424cf1bd1caed40ce8ca9e1a5ff89f2934410224133ba21574fae8`
- W08-switch.log: `91fe3abdb607446c124ca273cfaa4accc6c66dfebf5742d59dc36606ff6a49fd`
- W08-final.log: `49d01256d30fade3ad7a7adc989d1a3bc9f4be6e1215c3b170baa78d638c19f6`
- W08-type.log: `165a5beaf748884c377aeef1640c5425f4c092db7d553588175e62fd7d299c59`

## W09 — READY (2026-12-28T16:53:37.885449+00:00)

Exact previously independently verified remote tree `90808dbadc8e26fc8ef94b6a28f639866eab6614` matches fresh tested local tree and scope; remote commit re-fetched at `3930465b236092c1f030a4f5cdf7243c60145155`, expected parent `3282e153a6d9ab78603ac2f0165d282d364d847e`. Branch `review/dec28-reconcile-w09`. Typecheck, complete Netlify static build, 38/38 local artifact checks and 46 scoped ad-blocked Chromium checks PASS. No deployment or date change.

Log SHA-256 receipts:
- W09-browser.log: `0a84a12fdfd127e580119eff3ac431cd40fe895dae37e685da4db9c26dc8f0ab`
- W09-build.log: `a71db58c825ce9e915ea7c2dc5b6cc1096d902eeb7e49062e369d21915ae5caf`
- W09-type.log: `42ba88fa7c72242f096306d85f62d342409985d4b08949ce2995784b5f3df3b6`
- W09-switch.log: `1b236cffa465a2e4711ebfbf170fb5364578b942ce7745213b5d85573b876848`
- W09-http.log: `43eb42681387b959884ffae75dce2745b83f691124ea6c5bb1e13c3fa8a2d084`
- W09-nav.log: `6b27ccaa73c5070882bdb572116b1b486a96fdda0d1a250b7d1afd46f29e56a9`
- W09-final.log: `d976fc98a3debe44c09238e9e4b12f706f97bc0e0a813d582567c766d3030af3`

## W10 — READY (2026-12-28T16:58:17.219524+00:00)

Exact previously independently verified remote tree `19c0f1f4b2bedb334f07da9e0c093212ce945657` matches fresh tested local tree and scope; remote commit re-fetched at `6be79000e9975fd6e9d92832d28cad491344ff92`, expected parent `3930465b236092c1f030a4f5cdf7243c60145155`. Branch `review/dec28-reconcile-w10`. Typecheck, complete Netlify static build, 38/38 local artifact checks and 26 scoped ad-blocked Chromium checks PASS. No deployment or date change.

Log SHA-256 receipts:
- W10-browser.log: `94928118a4634d256776ed2589ca4aa1eb72c8baf588600a5ad45c493fb276a4`
- W10-switch.log: `29102f451c37d3fd4f624079a2c5b00061a5e2e56ee93a680b95ca6a46528945`
- W10-http.log: `43eb42681387b959884ffae75dce2745b83f691124ea6c5bb1e13c3fa8a2d084`
- W10-final.log: `d976fc98a3debe44c09238e9e4b12f706f97bc0e0a813d582567c766d3030af3`
- W10-build.log: `ca18aeed9fce24277d3a32487a2e49f251b1a8d8113bdbe3ead4d7f775be08e2`
- W10-type.log: `42ba88fa7c72242f096306d85f62d342409985d4b08949ce2995784b5f3df3b6`

## W11 — READY (2026-12-28T17:05:17.142440+00:00)

Exact previously independently verified remote tree `e4864054d8cd34f5357dd962fb7770449191361f` matches fresh tested local tree and scope; remote commit re-fetched at `25f7ca0904bb8d0f1e51df579acd2a60ec5eeb64`, expected parent `6be79000e9975fd6e9d92832d28cad491344ff92`. Branch `review/dec28-reconcile-w11`. Typecheck, complete Netlify static build, 38/38 local artifact checks and 38 scoped ad-blocked Chromium checks PASS. No deployment or date change.

Log SHA-256 receipts:
- W11-final.log: `d976fc98a3debe44c09238e9e4b12f706f97bc0e0a813d582567c766d3030af3`
- W11-browser.log: `cbf42646b7599d726b61669a533a8e36a4b749149a7d4849165e60b2d111dc8e`
- W11-build.log: `e50c2ca27aebd42a49bb0c8afa239160c5633f5fa2363a6d712cf3a773d4e8e2`
- W11-http.log: `43eb42681387b959884ffae75dce2745b83f691124ea6c5bb1e13c3fa8a2d084`
- W11-type.log: `42ba88fa7c72242f096306d85f62d342409985d4b08949ce2995784b5f3df3b6`
- W11-switch.log: `80b36a059b4ef79ad44222d4ae535bdb86ac5a408f299bb8819300346d1d82c3`

## W12 — READY (2026-12-28T17:13:46.663522+00:00)

Exact previously independently verified remote tree `232afd89fac6e818edbe3c0d2324022269339e71` matches fresh tested local tree and scope; remote commit re-fetched at `09aab87ac279630e7510792bfec0ab63bc4dc678`, expected parent `25f7ca0904bb8d0f1e51df579acd2a60ec5eeb64`. Branch `review/dec28-reconcile-w12`. Typecheck, complete Netlify static build, 38/38 local artifact checks and 64 scoped ad-blocked Chromium checks PASS. No deployment or date change.

Log SHA-256 receipts:
- W12-http.log: `43eb42681387b959884ffae75dce2745b83f691124ea6c5bb1e13c3fa8a2d084`
- W12-type.log: `42ba88fa7c72242f096306d85f62d342409985d4b08949ce2995784b5f3df3b6`
- W12-build.log: `bc04bc17538e41e4b82e76aa50142358b9bbb7d9225826088966151c3be5a8bc`
- W12-final.log: `d976fc98a3debe44c09238e9e4b12f706f97bc0e0a813d582567c766d3030af3`
- W12-browser.log: `3e812f7c45700baacfb8c63e5ca6a3a68ac344c7ba94006b50b3b18524a27836`
- W12-switch.log: `aa5d53065be99a7816ce826e80ec3989c72462e015ffc86fb7310025ac54afd1`

## W13 — READY (2026-12-28T18:36:02.154928+00:00)

Exact previously independently verified remote tree `144e50cf3c72f58356552aeb94f362a8048dc0e9` matches fresh tested local tree and scope; remote commit re-fetched at `9fcb68bc8db9770df02dd391a13d28c42c64ca3d`, expected parent `09aab87ac279630e7510792bfec0ab63bc4dc678`. Branch `review/dec28-reconcile-w13`. Typecheck, complete Netlify static build, 38/38 local artifact checks and 66 scoped ad-blocked Chromium checks PASS. No deployment or date change.

Log SHA-256 receipts:
- W13-final.log: `d976fc98a3debe44c09238e9e4b12f706f97bc0e0a813d582567c766d3030af3`
- W13-type.log: `42ba88fa7c72242f096306d85f62d342409985d4b08949ce2995784b5f3df3b6`
- W13-build.log: `de52985749d4baeb10ec0aa1dfe59a8a8431418d16ae1b170f7a8497b39daf6c`
- W13-http.log: `43eb42681387b959884ffae75dce2745b83f691124ea6c5bb1e13c3fa8a2d084`
- W13-browser.log: `a87f628f6e6d7a5ca75a2d472d3fd93e2f9eff0e3b60c48564d6481ca0238f48`
- W13-switch.log: `ad2df70805e7edfd527526acb685c0d08605f40764c1d5f63d29ef1fe45336ff`

## W14 — READY (2026-12-28T18:40:21.628565+00:00)

Exact previously independently verified remote tree `d5abe57ce656dad1b4140fd4b51acdce8a6aec9b` matches fresh tested local tree and scope; remote commit re-fetched at `b6930a4ac0ee7a5e38fe6dd3f894aed281c8b18c`, expected parent `9fcb68bc8db9770df02dd391a13d28c42c64ca3d`. Branch `review/dec28-reconcile-w14`. Typecheck, complete Netlify static build, 38/38 local artifact checks and 24 scoped ad-blocked Chromium checks PASS. No deployment or date change.

Log SHA-256 receipts:
- W14-browser.log: `00d560550500eb531716a604c7c2a8c9d369ee996670419809d211cc9dc3a5c4`
- W14-build.log: `dff6ce79dff7cfc52612e9f1bcad7b0f5794c204a3bdb988ec1e1c190c34b69c`
- W14-type.log: `42ba88fa7c72242f096306d85f62d342409985d4b08949ce2995784b5f3df3b6`
- W14-http.log: `43eb42681387b959884ffae75dce2745b83f691124ea6c5bb1e13c3fa8a2d084`
- W14-switch.log: `1aed0644d07279ec6effa8663517d7605ec3a4b486be6a21c473bdc433c9c388`
- W14-final.log: `d976fc98a3debe44c09238e9e4b12f706f97bc0e0a813d582567c766d3030af3`

## W15 — READY (2026-12-28T18:44:43.438157+00:00)

Exact previously independently verified remote tree `630973a52e7401b1c6be05fc114be6bacbbca815` matches fresh tested local tree and scope; remote commit re-fetched at `2b0c023e424c3b8bf8dd204e03d17387d2c6fb86`, expected parent `b6930a4ac0ee7a5e38fe6dd3f894aed281c8b18c`. Branch `review/dec28-reconcile-w15`. Typecheck, complete Netlify static build, 38/38 local artifact checks and 64 scoped ad-blocked Chromium checks PASS. No deployment or date change.

Log SHA-256 receipts:
- W15-switch.log: `b8140af11608f12bb253a917e63122ec4996e2334d4209b5080c347f582e81a0`
- W15-http.log: `43eb42681387b959884ffae75dce2745b83f691124ea6c5bb1e13c3fa8a2d084`
- W15-type.log: `42ba88fa7c72242f096306d85f62d342409985d4b08949ce2995784b5f3df3b6`
- W15-final.log: `d976fc98a3debe44c09238e9e4b12f706f97bc0e0a813d582567c766d3030af3`
- W15-browser.log: `4e4e783b4bb2caf41f28113cdf4dc8c7eb70f23d4212c462a46bdce6de1e30fb`
- W15-build.log: `675a151c086a754ab1b653682799ce8691950f47ed00a6eb5e8203176826c858`

## W16 — HOLD (Dec28 13:55 Toronto)

Exact tree `1518272de626ad08377fd771079b09edc54558b3` (remote candidate `e8aedf0c79510b67694237238573de81845cb0cf`). Typecheck, native static build, and 38/38 artifact gates pass. Ad-blocked Chromium full suite: 195 pass, one existing skip, two actual native recording failures (desktop/mobile). Both isolated exact Debian headless runs also fail to download; UI correctly says export failed and offers retry. Full Chromium attempt did not run test due sandbox socket restriction, not a product result. A standalone native canvas/MediaRecorder probe with advertised VP9+Opus at 1080p returned zero bytes on first audio attempt, while VP8+Opus returned nonzero data, and later VP9 attempts sometimes returned data. This suggests codec startup/empty recording behavior, not yet sufficient to prove an environment-only issue. Prior W16 receipt also reported timeouts under serverless Chromium and isolated native passes under Debian; current isolated failure cannot be waived. Preserve candidate and previous accepted files, no W16 READY/publish mapping and no downstream scope promotion pending corrected evidence. Investigate actual recorder return, independent real-browser comparison and if genuine product defect make a separate minimal fallback fix and exact downstream reconciliation in development. No changes to production or release dates.

Log SHA-256 receipts:
- W16-switch.log: `d01dbd75057ee6c2427a297d6b86a31ce2b79d833be9294a8153c0ee3bd707ca`
- W16-type.log: `42ba88fa7c72242f096306d85f62d342409985d4b08949ce2995784b5f3df3b6`
- W16-build.log: `5754856fcd27bbe303e5a76c685726cb25404b23b130d8cb9ba0de295a7f4d7a`
- W16-final.log: `d976fc98a3debe44c09238e9e4b12f706f97bc0e0a813d582567c766d3030af3`
- W16-browser.log: `79cf7062683676a3a39eaba10f493cb254869c4a1a7c5d2f9b258ac68ca59225`
- W16-isolated-native.log: `5d237945078a989b451b884dad462a3efa04870bcf2d5bd5ae5fcda506d095d7`
- W16-fullchrome-native.log: `1a8561cc636a4d52535b8ace1f1cc1c741cd2703a50d4098e542714b82af37d9`

## W16 — diagnostic follow-up (Dec28 14:54 Toronto; still HOLD)

Exact unrevised runtime instrumentation reproduced cold-start failure: VP9+Opus native start event arrived after stop and produced zero bytes; the same actual app with only diagnostic VP8 capability selection returned a WebM (two independent captures), and a subsequent VP9 capture also worked. Codec fallback alone did not resolve both exact native tests. Waiting for the recorder start event alone did not resolve the issue either: both advertised codecs waited until stop in the actual app. An isolated canvas+MediaRecorder probe reproduced the causal distinction: an unconnected Web Audio destination failed to produce a native start before timeout/returned zero bytes; a continuous **silent** oscillator connected through zero gain produced valid recorder chunks, as did a normal oscillator. The incomplete graph is the actionable startup issue; do not assume ordinary browser support checks guarantee recording.

A separate local development-only candidate `dev/dec28-w16-native-video-fallback` preserves the exact W16 review object and adds bounded asynchronous startup, correctly initialized silent audio while priming the actual first frame, and at most one supported alternate WebM codec if recording produces no bytes/start timeout. No cancellation or container mismatch retry. Typecheck, static build, 38/38 artifacts and all 10 focused native/fallback/true-failure tests passed with the first candidate. ffprobe confirmed real 1920x1080 video+audio and audible E dot for native WebM and MP4 desktop/mobile; no wrong extension. However, native cold VP9 sometimes adds more than a second of leading silence, and 1.74–1.92s measured WebM durations exceeded the approximately 1s UI estimate. Independent diagnostic native captures gave VP8 0.78/0.84s audio with E pulse at 0.19/0.23s, VP9 0.90/2.46s audio with pulse at 0.36/1.90s. The candidate now prefers VP8 with one alternate same-container retry, but the latest full build was interrupted during prerender and a repeat is in progress. Do not treat mixed-stage output or prior candidate tests as verification of the latest revision. All earlier nine READY releases remain unchanged. No production change or downstream promotion until final exact source, W16 full suite, native media timing/codec and cumulative scope are accepted.
