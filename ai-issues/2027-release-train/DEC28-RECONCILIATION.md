# Dec 28 release train reconciliation

Original main was advanced only by the recovery documentation commit caff79863cc1a6431c6a893a5447c45fcb69274d. No runtime change. All 18 original approved trees and refs preserved. New branches have one exact previous parent each; direct Git tree comparison to each old accepted commit shows a single changed path, the newer recovery document. Fresh check rows below only qualify as READY when tests pass. Existing dates and execution owner unchanged; no main advance, no deployment.

| Package | Prior accepted SHA | New review SHA | Expected predecessor | State |
|---|---|---|---|---|
| W06 | `7bbad414e569660022947ac758441f5f05f1cec0` | `531f396148b63f52edb7e601d78b85e52f5f03bd` | `caff79863cc1a6431c6a893a5447c45fcb69274d` | READY — fresh checks pass |
| W08 | `22ca6a409442a64a2f98d71104f7ce528bfe4c86` | `3282e153a6d9ab78603ac2f0165d282d364d847e` | `531f396148b63f52edb7e601d78b85e52f5f03bd` | READY — fresh checks pass |
| W09 | `5ab1dc103299173282ebd1ade844fdbadbbf82ef` | `3930465b236092c1f030a4f5cdf7243c60145155` | `3282e153a6d9ab78603ac2f0165d282d364d847e` | DEVELOPMENT — fresh checks queued |
| W10 | `d3718dfeba728139ccd5ca7c22153395e7bf8ba1` | `6be79000e9975fd6e9d92832d28cad491344ff92` | `3930465b236092c1f030a4f5cdf7243c60145155` | DEVELOPMENT — fresh checks queued |
| W11 | `7c0253b9eb1d566e69e97acc1a9254a97e7d5590` | `25f7ca0904bb8d0f1e51df579acd2a60ec5eeb64` | `6be79000e9975fd6e9d92832d28cad491344ff92` | DEVELOPMENT — fresh checks queued |
| W12 | `acd42c52b3c9225e28a87f35f3e91d0c92698439` | `09aab87ac279630e7510792bfec0ab63bc4dc678` | `25f7ca0904bb8d0f1e51df579acd2a60ec5eeb64` | DEVELOPMENT — fresh checks queued |
| W13 | `4e53813409a247fe9b86a5d045f1676f2493b1f4` | `9fcb68bc8db9770df02dd391a13d28c42c64ca3d` | `09aab87ac279630e7510792bfec0ab63bc4dc678` | DEVELOPMENT — fresh checks queued |
| W14 | `c81810547d97d36967816bc3cc480f4a5ad99899` | `b6930a4ac0ee7a5e38fe6dd3f894aed281c8b18c` | `9fcb68bc8db9770df02dd391a13d28c42c64ca3d` | DEVELOPMENT — fresh checks queued |
| W15 | `e7aaaa48913d3b403bb371dda36cf8a10305fe52` | `2b0c023e424c3b8bf8dd204e03d17387d2c6fb86` | `b6930a4ac0ee7a5e38fe6dd3f894aed281c8b18c` | DEVELOPMENT — fresh checks queued |
| W16 | `10314add8f1eb2a0b8d1713d5974732877417d56` | `e8aedf0c79510b67694237238573de81845cb0cf` | `2b0c023e424c3b8bf8dd204e03d17387d2c6fb86` | DEVELOPMENT — fresh checks queued |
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
