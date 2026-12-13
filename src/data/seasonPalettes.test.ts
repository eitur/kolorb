import { describe, expect, it } from "vitest";
import { SEASON_PALETTES } from "./seasonPalettes";
import { SEASONS } from "./types";

describe("SEASON_PALETTES", () => {
  it("has a palette for every season", () => {
    expect(Object.keys(SEASON_PALETTES).sort()).toEqual([...SEASONS].sort());
  });

  it("gives every season the same number of swatches", () => {
    const counts = SEASONS.map((season) => SEASON_PALETTES[season].length);

    expect(new Set(counts).size).toBe(1);
    expect(counts[0]).toBeGreaterThan(0);
  });

  it("uses only valid #RRGGBB color codes", () => {
    for (const season of SEASONS) {
      for (const color of SEASON_PALETTES[season]) {
        expect(color, `${season}: ${color}`).toMatch(/^#[0-9A-Fa-f]{6}$/);
      }
    }
  });

  it("does not repeat a color within one season", () => {
    for (const season of SEASONS) {
      const colors = SEASON_PALETTES[season].map((c) => c.toLowerCase());

      expect(new Set(colors).size, season).toBe(colors.length);
    }
  });
});
