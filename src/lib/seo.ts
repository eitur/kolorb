import { locales, routing, type Locale } from "@/i18n/routing";

/**
 * Open Graph wants "language_REGION" (underscore), while our URLs use
 * "zh-TW" (hyphen) and plain "ko". Typing this as Record<Locale, ...> makes
 * the compiler complain if a new language is added without an entry here.
 */
export const OPEN_GRAPH_LOCALES: Record<Locale, string> = {
  "zh-TW": "zh_TW",
  "zh-CN": "zh_CN",
  ko: "ko_KR",
};

/**
 * Canonical URL + hreflang links for one page, as paths (Next.js turns them
 * into full URLs using metadataBase). `path` is the part after the language,
 * e.g. "" for the home page or "/quiz".
 *
 * This is per page (not in the shared layout) because every page has its own
 * address: a layout-level canonical would make /quiz claim to be the home page.
 */
export function buildAlternates(locale: Locale, path = "") {
  return {
    canonical: `/${locale}${path}`,
    languages: {
      ...Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])),
      "x-default": `/${routing.defaultLocale}${path}`,
    },
  };
}
