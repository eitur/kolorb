import { z } from "zod";
import { SEASONS, type Season } from "@/data/types";
import { locales, type Locale } from "@/i18n/routing";

// Built from the same SEASONS list the rest of the app uses, so adding a
// season there automatically makes it a valid share link too.
const seasonSchema = z.enum(SEASONS);

/**
 * A shared link's `type` comes straight from the address bar, so anyone can
 * type anything. Returns the season if it is exactly one of the four ids,
 * otherwise null (the page then answers 404).
 */
export function parseSeason(value: unknown): Season | null {
  const parsed = seasonSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

/** The path of the shared result page, e.g. "/ko/result/spring". */
export function buildResultPath(locale: Locale, season: Season): string {
  return `/${locale}/result/${season}`;
}

/**
 * Every language x season combination. Next.js builds one static page for
 * each at build time (3 languages x 4 seasons = 12 pages).
 */
export function getResultStaticParams(): { locale: Locale; type: Season }[] {
  return locales.flatMap((locale) =>
    SEASONS.map((type) => ({ locale, type })),
  );
}
