import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  createMorseBookPreviewRuntimeContent,
  getMorseBookPreviewAssetUrl,
  isMorseBookPreviewAsset,
} from "./morseBookPreviews";
import type { MorseBookLibrarySummary } from "./morseBookTypes";

export async function loadMorseBookPreviewFromDisk(summary: MorseBookLibrarySummary) {
  if (!/^[a-z0-9-]+$/.test(summary.slug)) throw new Error("Invalid book preview slug");
  const raw: unknown = JSON.parse(await readFile(
    join("public", "book-previews", `${summary.slug}.preview.json`), "utf8",
  ));
  if (!isMorseBookPreviewAsset(raw)) throw new Error(`Invalid preview: ${summary.slug}`);
  const preview = createMorseBookPreviewRuntimeContent(summary, raw);
  if (!preview) throw new Error(`Unusable preview: ${summary.slug}`);
  return preview;
}

function netlifySiteOrigin(siteName: string | undefined) {
  const normalized = siteName?.trim();
  if (!normalized || !/^[a-z0-9][a-z0-9-]*$/i.test(normalized)) return null;
  return `https://${normalized}.netlify.app`;
}

export function getMorseBookPreviewAssetRequestUrl(
  slug: string,
  requestUrl: string,
  siteName = process.env.SITE_NAME,
) {
  return new URL(
    getMorseBookPreviewAssetUrl(slug),
    netlifySiteOrigin(siteName) ?? requestUrl,
  ).toString();
}
