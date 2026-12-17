import type { Route } from "./+types/contact";

import BreadcrumbTrail from "~/client/components/shared/BreadcrumbTrail";
import JsonLdScript from "~/client/components/shared/JsonLdScript";
import { UtilityContentPanel, UtilityPageHeader, UtilityPageShell } from "~/client/components/shared/UtilityPageLayout";
import { MORSEWORDS_SUPPORT_EMAIL, MORSEWORDS_SUPPORT_EMAIL_HREF } from "~/client/data/siteTrust";
import { canonicalUrl, seoMeta } from "~/client/seo";

const CANONICAL_PATH = "/contact";
const CANONICAL_URL = canonicalUrl(CANONICAL_PATH);

export function links() { return [{ rel: "canonical", href: CANONICAL_URL }]; }
export function meta(_: Route.MetaArgs) { return seoMeta({ title: "Contact MorseWords | Support and Corrections", description: "Contact MorseWords for general questions, business, feature requests, bugs, accessibility, source, copyright, and privacy concerns.", path: CANONICAL_PATH }); }

export default function ContactRoute() {
  const jsonLd = [{ "@context": "https://schema.org", "@type": "ContactPage", name: "Contact MorseWords", url: CANONICAL_URL, email: MORSEWORDS_SUPPORT_EMAIL, isPartOf: { "@type": "WebSite", name: "MorseWords", url: canonicalUrl("/") } }, { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: canonicalUrl("/") }, { "@type": "ListItem", position: 2, name: "Contact", item: CANONICAL_URL }] }];
  return <><UtilityPageShell><UtilityPageHeader eyebrow="Contact" title="Contact MorseWords"><p className="mt-4 max-w-[68ch] text-base leading-relaxed text-slate-700 sm:text-lg">Email us with a question, correction, source concern, accessibility concern, or bug report.</p></UtilityPageHeader><UtilityContentPanel><section className="space-y-3"><h2 className="text-2xl font-extrabold text-sky-950">Email support</h2><p><a href={MORSEWORDS_SUPPORT_EMAIL_HREF} className="font-semibold text-sky-900 underline-offset-4 hover:underline">{MORSEWORDS_SUPPORT_EMAIL}</a></p><p>Please do not include sensitive personal information.</p></section><section className="space-y-3"><h2 className="text-2xl font-extrabold text-sky-950">What helps us review a report</h2><p>For a correction, include the page URL and the source or claim to check. For a bug or accessibility concern, include the page URL, browser or device, expected result, and what happened.</p></section></UtilityContentPanel></UtilityPageShell><BreadcrumbTrail current="Contact" placement="pageBottom" /><JsonLdScript jsonLd={jsonLd} /></>;
}
