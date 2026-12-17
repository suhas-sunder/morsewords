import { access, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { REDIRECT_ALIASES } from "../app/client/data/routes.ts";

const output = "build/client";
// Netlify can reuse a checkout after a previous SSR build. Remove only the
// known generated launcher; there are no user-written functions in this site.
await rm(".netlify/v1/functions/react-router-server.mjs", { force: true });
await rm(join(output, "__spa-fallback.html"), { force: true });
const sitemap = await readFile(join(output, "sitemap.xml"), "utf8");
const canonicals = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) =>
  new URL(url).pathname,
);
const redirects = Object.entries(REDIRECT_ALIASES);
const indexed = new Set(canonicals);
for (const [from, to] of redirects) {
  if (indexed.has(from)) throw new Error(`Canonical route shadowed by alias: ${from}`);
  if (!to.startsWith("/")) throw new Error(`Unexpected external alias destination: ${to}`);
}
// Prefer slashless file-backed paths, the convention used in canonical tags and sitemaps.
async function flattenHtml(dir: string) {
  for (const ent of await readdir(dir, { withFileTypes: true })) {
    if (ent.isDirectory()) await flattenHtml(join(dir, ent.name));
    else if (dir !== output && ent.name === "index.html") {
      await rename(join(dir, ent.name), `${dir}.html`);
    }
  }
}
await flattenHtml(output);
for (const path of indexed) {
  await access(join(output, path === "/" ? "index.html" : `${path.slice(1)}.html`));
}
for (const [, to] of redirects) {
  await access(join(output, to === "/" ? "index.html" : `${to.slice(1)}.html`));
}
await writeFile(join(output, "_redirects"),
  redirects.map(([from, to]) => `${from} ${to} 301`).join("\n") + "\n");
await writeFile(join(output, "_headers"), `/llms.txt
  Cache-Control: public, max-age=3600
  Content-Type: text/plain; charset=utf-8
/llms-full.txt
  Cache-Control: public, max-age=3600
  Content-Type: text/plain; charset=utf-8
`);
await writeFile(join(output, "404.html"), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | MorseWords</title><main><h1>Page not found</h1><p><a href="/">Back to MorseWords</a></p></main></html>\n`);
console.log(`Verified ${indexed.size} sitemap documents; generated ${redirects.length} permanent redirects.`);
