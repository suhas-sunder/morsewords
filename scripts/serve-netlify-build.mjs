import express from "express";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

/** Local-only static harness for the published artifact, not a deploy entrypoint. */
export async function startNetlifyBuildServer(port = 0, { configure } = {}) {
  const root = path.resolve("build/client");
  const redirects = new Map(
    (await readFile(path.join(root, "_redirects"), "utf8"))
      .trim().split("\n").map((line) => line.split(/\s+/)),
  );
  const app = express();
  configure?.(app);
  app.use((req, res, next) => {
    const { pathname } = new URL(req.originalUrl, "http://localhost");
    if (!["GET", "HEAD"].includes(req.method) || !/^\/[a-z0-9/-]*[a-z0-9]$/.test(pathname)) return next();
    return res.sendFile(path.join(root, `${pathname}.html`), (error) => {
      if (error) next();
    });
  });
  app.use(express.static(root, { redirect: false }));
  app.use((req, res) => {
    const url = new URL(req.originalUrl, "http://localhost");
    const from = url.pathname.replace(/\/+$/, "") || "/";
    const redirect = redirects.get(from);
    if (redirect) return res.redirect(301, redirect + url.search);
    return res.status(404).sendFile(path.join(root, "404.html"));
  });

  const server = await new Promise((resolve, reject) => {
    const listening = app.listen(port, "127.0.0.1", () => resolve(listening));
    listening.on("error", reject);
  });
  return {
    baseUrl: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise(resolve => server.close(resolve)),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const server = await startNetlifyBuildServer(Number(process.env.PORT || 43220));
  console.log(`Static Netlify artifact: ${server.baseUrl}`);
}
