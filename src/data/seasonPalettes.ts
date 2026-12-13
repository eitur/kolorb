import type { Season } from "./types";

/**
 * Representative colors shown on the result page, five per season.
 *
 * These are illustrative picks (general impressions of each season: spring =
 * warm and bright, summer = cool and soft, autumn = warm and deep, winter =
 * cool and high-contrast), NOT a professional color-analysis palette.
 *
 * Colors are data, not text, so they live here rather than in messages/*.json
 * and need no translation. Typed as Record<Season, ...> so the compiler
 * complains if a season is ever missing.
 */
export const SEASON_PALETTES: Record<Season, readonly string[]> = {
  spring: ["#FF7F6B", "#FFB77D", "#FFD966", "#9ED36A", "#4FC3C7"],
  summer: ["#C9A0DC", "#9FB6E0", "#D8A7C0", "#B8C4D6", "#A7C7B7"],
  autumn: ["#C0622F", "#C99A2E", "#7A8B3A", "#8B4A2F", "#B5543C"],
  winter: ["#1E3A8A", "#C2185B", "#0F766E", "#111827", "#E5EEF9"],
};
