# W11 static acceptance: decoder boundaries

Expected predecessor [W10](https://github.com/suhas-sunder/morsewords/commit/d3718dfeba728139ccd5ca7c22153395e7bf8ba1). Scoped original implementation `8ee1ee7632aac9f46064644eb6fea618b65f0439`; no mapped amendment. Preserve unknown token identity, avoid guessing boundaries, local-only handoffs, browser back and return state, and resilient storage failure handling. Ads and consent unchanged. No new indexed routes.

Development passed full production static build and typecheck, 1,179 canonical sitemap documents, 567 redirects, and 38 artifact contract checks. Desktop/mobile Chromium verifies the decoder/reader/word separator user flows with all off-origin traffic blocked. No deploy or preview was triggered. Only the normal exact main advance is the release act; deploy observation follows. Roll back by scoped revert preserving W10 and protected work.

Final browser suite: 38/38 ad-blocked desktop/mobile cases passed.
