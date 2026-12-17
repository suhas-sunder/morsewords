import { readFileSync } from "node:fs";
import type { Config } from "@react-router/dev/config";
import type { MorseBookLibraryManifest } from "./app/client/data/morseBookTypes";

const staticNetlify = process.env.MORSEWORDS_NETLIFY_STATIC === "1";

export default {
  ssr: !staticNetlify,
  prerender: staticNetlify
    ? ({ getStaticPaths }) => {
        const manifest = JSON.parse(readFileSync(
          "app/client/assets/books/generated/library-manifest.json", "utf8",
        )) as MorseBookLibraryManifest;
        const approvedBooks = manifest.books.filter(({ source }) =>
          source.publishReady && source.processingAllowed && source.rightsStatus === "approved" &&
          (source.approvalSource === "file-evidence" || source.approvalSource === "external-authority" ||
           ((source.approvalSource === "owner-reviewed" || source.approvalSource === undefined) &&
            source.rightsReviewed === true)),
        );
        return Array.from(new Set([
          ...getStaticPaths(),
          ...approvedBooks.flatMap(({ slug }) => [
            `/morse-code-books/${slug}`,
            `/morse-code-books/${slug}/print`,
            `/morse-code-audiobooks/${slug}`,
          ]),
        ]));
      }
    : undefined,
} satisfies Config;
