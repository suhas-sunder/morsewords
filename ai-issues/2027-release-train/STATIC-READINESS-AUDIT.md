# MorseWords 2027 static readiness audit

## Owner release rule: push to main only

The implementing agent completes all verification, exact predecessor reconciliation, focused static build/browser tests, repair and separate release-branch creation as part of the same development task, before scheduling. Do not hand build acceptance to a separate scheduler or preflight task. A release is only the non-force push of the verified exact SHA to `main`; automatic hosting follows, and live state is recorded afterward. No first-time verification, build, conflict fix, cherry-pick, or approval at the release slot. If a scope is unready, return it to development and retain only independently eligible preverified work. This audit is the MorseWords per-project queue and preparation handoff; original slots below are historical, not an instruction to create or change a task.

This ledger covers 52 manifest scopes at `0004e59f7faa273ddd1777e7796e1813dcd1358c`. Historical slots are references only, not new schedule authorizations. Current published static W04: `8ffd35d054e2de34f24b432b0efa0ef96082212e`, Netlify `6b23fe8f31ca4a6c5f26d0a4`. W05 is the next verified exact push only, not published. For later scopes, a historical VALIDATED flag does not verify the actual static predecessor. Do not copy old SSR build/runtime settings or auto-merge cumulative PRs. W25–W52 contain zero implementation or amendment commits; they have to return to development, not sit on a publishing schedule. Any genuine blocker stays in development while independently eligible scopes continue. No main push or deploy from this audit.

| Scope | Earliest original slot (Toronto) | Theme | Required predecessors | Existing source and mapped amendments | Current release state |
|---|---|---|---|---|---|
| W01 | 2027-01-03 | Current product release gate | — | `4577709108bdedb1a04dd520e8fb1b7a74c36a44` | LIVE; do not replay |
| W02 | 2027-01-03 | Keyboard navigation and task discovery | W01 | `c54a36c9f9b30e154cd337c9c9074ca54e03c429` | LIVE; do not replay |
| W03 | 2027-01-10 | Try audio decoding | W02 | `1dc108241442189e86eda1884d6cae9ebab60d74` | LIVE; do not replay |
| W04 | 2027-01-17 | Inspect Morse timing | W03 | `7b5f6f95b31be424f00d4d586b170d6333c212dc` | LIVE; do not replay |
| W05 | 2027-01-24 | Understand pasted spacing | W04 | `9438c51ec88a622154ee6fb8978be872c61fbc33`<br>`f3a3e32c38f935796e151edb5a108e3d2fd82ba5` | READY: `9098c83e07c50ba1d5bd9cb485d44516dfa4d388` → predecessor `8ffd35d054e2de34f24b432b0efa0ef96082212e`; static build, typecheck, 26 local browser tests |
| W06 | 2027-01-31 | Reference provenance | W05 | `42ade9c52351ca072a4250ff198e7b78e3f5097b`<br>`dcf88d35385c8e85ce9ea0f2db7e8497da2b2a1c`<br>`ca9f244f70ec30cbfe9f8969e2708e83ebe9648e` | READY after W05: `7bbad414e569660022947ac758441f5f05f1cec0`; predecessor `9098c83e07c50ba1d5bd9cb485d44516dfa4d388`. Static build, 37 raw and 16 browser checks. |
| W07 | 2027-02-07 | Library evidence inventory | W01, W06 | `ee780f083f25b300102897f143032d0190b1e5a0`<br>`8a3652d683f301c64ab63c24615bae46625f1718` | INTERNAL; attach to W08 without a standalone push |
| W08 | 2027-02-07 | Useful library failure states | W07 | `f29b0c8557094b7f2bb0fb63fcbf80f20a61616e`<br>`afd68084ceac5b6123c7833f44753e7299027437` | READY after W06: `22ca6a409442a64a2f98d71104f7ce528bfe4c86`; predecessor `7bbad414e569660022947ac758441f5f05f1cec0`. Static build, 37 raw and 46 browser/fixture checks; includes W07. |
| W09 | 2027-02-14 | Global navigation payload | W08, TRANCHE-A-HARDENING | `31425946b27c35a643a99e0bb426cda071fbddd2`<br>`602802276910ddf5fe3ca083c11acc1155217a77`<br>`050fd3c12146145acbc5b7129c51a8840139b806` | READY after W08: `5ab1dc103299173282ebd1ade844fdbadbbf82ef`; predecessor `22ca6a409442a64a2f98d71104f7ce528bfe4c86`. Static build, 38 raw and 54 browser checks; includes Tranche A evidence and implementing-agent note. |
| W10 | 2027-02-21 | Translator input diagnostics | W09 | `f58d08cce9a704967021c765aae2c2219c8cfa9f` | READY after W09: `d3718dfeba728139ccd5ca7c22153395e7bf8ba1`; predecessor `5ab1dc103299173282ebd1ade844fdbadbbf82ef`. Static build, 38 raw and 26 browser/fuzz checks. |
| W11 | 2027-02-28 | Recover decoder boundaries | W10 | `8ee1ee7632aac9f46064644eb6fea618b65f0439` | READY after W10: `7c0253b9eb1d566e69e97acc1a9254a97e7d5590`; predecessor `d3718dfeba728139ccd5ca7c22153395e7bf8ba1`. Static build, 38 artifact and 38 browser checks. |
| W12 | 2027-03-07 | Playback lifecycle | W11 | `c6df055b86a7bd08c4dd31ebe6e0a42189bbbd07` | READY after W11: `acd42c52b3c9225e28a87f35f3e91d0c92698439`; predecessor `7c0253b9eb1d566e69e97acc1a9254a97e7d5590`. Static build, 38 artifact and 64 browser/unit checks. |
| W13 | 2027-03-14 | Export job recovery | W12 | `c2610bb026ab5f0f7fadfefd90179e8f4ed098d2`<br>`9400be3db37ab3cf477ab8a15160c5e9f4f02f76` | READY after W12: `4e53813409a247fe9b86a5d045f1676f2493b1f4`; predecessor `acd42c52b3c9225e28a87f35f3e91d0c92698439`. Static build, 38 artifact and 66 browser/fixture cases. |
| W14 | 2027-03-21 | Sound comparison | W12, W13 | `c4d7813c8789a12586b8787e250c83b97973c5d1` | READY after W13: `c81810547d97d36967816bc3cc480f4a5ad99899`; predecessor `4e53813409a247fe9b86a5d045f1676f2493b1f4`. Static build, 38 artifact and 24 browser/fixture cases. |
| W15 | 2027-03-28 | Decoder signal inspection | W03, W12, W14 | `3fe850101c1f66699040d66a8d0420ebfd825bfc` | READY after W14: `e7aaaa48913d3b403bb371dda36cf8a10305fe52`; predecessor `c81810547d97d36967816bc3cc480f4a5ad99899`. Static build, 38 artifact and 64 decoder and signal browser/unit cases. |
| W16 | 2027-04-04 | Audio tool integration review | W09, W10, W11, W12, W13, W14, W15 | `6a52b6fae01daf8692009c63b1b62ee410c41c53`<br>`754c83c0627f7afa770b0c5848977aec8f11db48` | READY after W15: `10314add8f1eb2a0b8d1713d5974732877417d56`; predecessor `e7aaaa48913d3b403bb371dda36cf8a10305fe52`. Static build, 38 artifact, 197 accepted Chromium cases (including desktop/mobile native recording in Debian Chromium Headless Shell), 22 WebKit audio, and 10 navigation checks; one intentional geometry skip. |
| W17 | 2027-04-11 | Library detail payload isolation | W16, TRANCHE-B-HARDENING | `6b059417459a40c3c243d18748aecd3e13d24860` | RECONCILED in development; typecheck and navigation-index freshness pass. Exact production static build, scoped browser acceptance and ready ref still pending. |
| W18 | 2027-04-18 | Start a learning session | W17 | `036a148dc639adaa02cedd6952b144a049c47b4e` | RECONCILED in development; typecheck and navigation-index freshness pass. Exact production static build, scoped browser acceptance and ready ref still pending. |
| W19 | 2027-04-25 | Explain wrong answers | W18 | `60f7af157c9fb99a42bf362a5f94bdcb9d20c5e6` | RECONCILED in development; typecheck and navigation-index freshness pass. Exact production static build, scoped browser acceptance and ready ref still pending. |
| W20 | 2027-05-02 | Weak-spot review | W19 | `76cc6479721b39c84f1798b94e86df85946b446e` | RECONCILED in development; typecheck and navigation-index freshness pass. Exact production static build, scoped browser acceptance and ready ref still pending. |
| W21 | 2027-05-09 | Short session completion | W20 | `08676b25e882d001f71a1a04c13b699a45a29616`<br>`685ed837db245dc567aee0f55da62854a03ae2bb` | RECONCILED in development; typecheck and navigation-index freshness pass. Exact production static build, scoped browser acceptance and ready ref still pending. |
| W22 | 2027-05-16 | Sound-first progression | W21 | `cfaffdf5161b83cdcb912b31cafe1ccb383ff34a` | RECONCILED in development; typecheck and navigation-index freshness pass. Exact production static build, scoped browser acceptance and ready ref still pending. |
| W23 | 2027-05-23 | Accessible non-flash practice | W22 | `dcd07dfd62ec6ed9539f523afc02b73b0fb30bc3` | RECONCILED in development; typecheck and navigation-index freshness pass. Exact production static build, scoped browser acceptance and ready ref still pending. |
| W24 | 2027-05-30 | Learner data portability and learning integration review | W17, W20, W21, W22, W23 | `8a859fd39fd4ad2c5ad676a5a0a2ea62262c2eb0`<br>`707f872445e1d66153a29a5c04cf0f6e710fd44b` | RECONCILED in development; typecheck and navigation-index freshness pass. Exact production static build, scoped browser acceptance and ready ref still pending. |
| W25 | 2027-06-06 | Alphabet comparison drills | W06, W24 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W26 | 2027-06-13 | Number rhythm practice | W25 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W27 | 2027-06-20 | Punctuation interoperability | W26 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W28 | 2027-06-27 | Prosign transmission | W27 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W29 | 2027-07-04 | Q-code context | W28 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W30 | 2027-07-11 | Timing exportable reference | W04, W29 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W31 | 2027-07-18 | Dictionary search quality | W27, W29 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W32 | 2027-07-25 | Reference accuracy review | W25, W31 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W33 | 2027-08-01 | Curated library entry | W07, W32 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W34 | 2027-08-08 | Chapter selection ergonomics | W33 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W35 | 2027-08-15 | Resume clarity | W34 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W36 | 2027-08-22 | Book/audio task differentiation | W08, W35 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W37 | 2027-08-29 | Library source transparency | W06, W36 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W38 | 2027-09-05 | Small library editorial pilot | W07, W37 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W39 | 2027-09-12 | Library eligibility proposals | W38 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W40 | 2027-09-19 | Approved library decisions | W39 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W41 | 2027-09-26 | Classroom exercise workflow | W24, W32 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W42 | 2027-10-03 | Educational pack | W41 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W43 | 2027-10-10 | Language provenance | W06, W32 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W44 | 2027-10-17 | Transliteration preview | W43 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W45 | 2027-10-24 | Open reference data | W32, W43 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W46 | 2027-10-31 | Embed feasibility and pilot | W45 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W47 | 2027-11-07 | Troubleshooting knowledge | W11, W46 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W48 | 2027-11-14 | International/classroom review | W47 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W49 | 2027-11-21 | Evidence-led route review | W48 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W50 | 2027-11-28 | Second performance review and budget enforcement | W09, W16, W49 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W51 | 2027-12-05 | Accessibility completion | W50 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |
| W52 | 2027-12-12 | Annual consolidation | W01, W51 | None | DEVELOPMENT PROPOSAL; no code or test evidence exists |

Tranche A hardening belongs with the first eligible dependent scope after W08; Tranche B hardening and selector transitive fix belong with dependent W17. These are not extra user-facing release windows.

## Reconciliation findings

- W06–W24 package increments now replay in dependency order in development. W08 required preserving the static harness and adapting its outage tests: the initial excerpt is included at build time, so intercepting a preview request must leave the excerpt usable, not recreate the old server-rendered failure shell. Retries still have to restore full-source settings and controls. W07 evidence tooling is attached to W08, not a separate release.
- W09 keeps the current static notes, includes Tranche A's relevant evidence and the common `ai-issues/RELEASE-PLAN.md`, then applies only W09's navigation and mapped amendments. W17 keeps the current agent/queue docs and incorporates the Tranche B manifest and transitive selector fix; neither hardening package has a production slot of its own.
- W10–W24 candidate trees are in development. Fresh exact-static acceptance is still required for each separate branch; the old validator's successful SSR-era records are historical, not ready-to-schedule results. This is implementing-agent verification, not a job for the scheduler.

## Development priority: 8 remaining nearly complete release units

**Finish the 8 remaining existing units W17–W24 before starting new development.** The initial 18-unit backlog decreased by 10: W06, W08–W16 are now verified on dedicated release refs. W07 is included in W08 and was never a separate slot. Tranche A belongs to W09; Tranche B and the selector amendment belong to W17; neither creates another release unit. Exclude already-live W01–W04, the exact READY W05 branch, and 28 proposals W25–W52 (zero implemented commits; ideas, not nearly complete releases).

Order for the implementing agent: finish W17 onward in order on the existing reconciled development snapshots, using narrowly scoped checks and preserving the static architecture. Verified publication order is W05 → [W06](https://github.com/suhas-sunder/morsewords/tree/release/2027-W06-reference-static-ready) → [W08](https://github.com/suhas-sunder/morsewords/tree/release/2027-W08-library-static-ready), then [W09](https://github.com/suhas-sunder/morsewords/tree/release/2027-W09-navigation-static-ready), then [W10](https://github.com/suhas-sunder/morsewords/tree/release/2027-W10-translator-static-ready), then [W11](https://github.com/suhas-sunder/morsewords/tree/release/2027-W11-decoder-static-ready), then [W12](https://github.com/suhas-sunder/morsewords/tree/release/2027-W12-playback-static-ready), then [W13](https://github.com/suhas-sunder/morsewords/tree/release/2027-W13-export-static-ready), then [W14](https://github.com/suhas-sunder/morsewords/tree/release/2027-W14-preset-static-ready), then [W15](https://github.com/suhas-sunder/morsewords/tree/release/2027-W15-signal-static-ready), then [W16](https://github.com/suhas-sunder/morsewords/tree/release/2027-W16-audio-parity-static-ready), one scope per existing slot as each predecessor actually ships. Do not insert new features ahead of this work, reserve a date before the exact branch passes, or force a publication to keep a date. W17 and later cannot bypass W16 because this is a real dependency chain.
