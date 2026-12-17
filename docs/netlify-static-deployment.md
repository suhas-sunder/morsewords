# Netlify static deployment

`npm run build:netlify` pre-renders React Router route documents and route data,
then packages `build/client`. Netlify has no React Router function, edge
function, server fallback, or blanket last-resort rewrite. Unrecognized paths
are genuine HTTP 404s; existing legacy aliases become CDN 301s from the route
registry. Netlify forwards query strings on these redirects. Keep Pretty URLs
off so the app retains slashless canonical URLs.

Book, audiobook, and print routes are built for the same rights-approved
library. Print stays out of the XML sitemap and keeps its existing noindex
metadata. The build reads committed, validated startup previews and SEO
summaries locally; full book content stays on Cloudflare R2. The standalone
development-only local book API is intentionally excluded from Netlify. Client
translation and audio, video, and print export logic are unchanged. No build
step submits search indexing or changes ad code or infrastructure.

`/contact` links to the existing public support email. There is no submission
endpoint or email-delivery secret. Development/standalone builds still use
their existing React Router configuration; this cutover applies only to
Netlify's static build.

Run `npm run build:netlify` and `npm run site:local-final-validation` before
creating an immutable preview. On Netlify, confirm zero deployed functions and
verify representative canonical URLs, query-preserving aliases, unknown and
trailing-slash variants, title-specific initial book content, print noindex and
crawl files. Compare trailing slash behavior on the CDN explicitly; do not
restore the blanket trailing-slash redirect or a 200 SPA rewrite. Automated
browser checks must block ad requests before navigation and must not generate
live ad views. Rollback means republishing the previous known-good immutable
Netlify deploy, not changing this project’s release train.
