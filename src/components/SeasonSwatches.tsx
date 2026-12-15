import { SEASON_PALETTES } from "@/data/seasonPalettes";
import type { Season } from "@/data/types";

/**
 * A row of color swatches for one season. Decorative only: every page that
 * shows it already states the result in words, so it is hidden from screen
 * readers. The faint ring keeps very light colors visible on a white page.
 */
export default function SeasonSwatches({ season }: { season: Season }) {
  return (
    <ul aria-hidden="true" className="mt-2 flex gap-3">
      {SEASON_PALETTES[season].map((color) => (
        <li
          key={color}
          className="size-10 rounded-full ring-1 ring-black/10"
          style={{ backgroundColor: color }}
        />
      ))}
    </ul>
  );
}
