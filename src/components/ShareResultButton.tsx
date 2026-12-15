"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { SHARE_STATUS_VISIBLE_MS } from "@/data/config";
import type { Season } from "@/data/types";
import type { Locale } from "@/i18n/routing";
import { buildResultPath } from "@/lib/shareResult";

type Status = "idle" | "copied" | "failed";

/**
 * Shares the link to this season's result page. Uses the device's share
 * sheet when the browser has one; otherwise copies the link to the clipboard.
 * Only the season is shared, never the answers.
 */
export default function ShareResultButton({ season }: { season: Season }) {
  const t = useTranslations("Share");
  const tResult = useTranslations("Result");
  // The layout already rejects unknown languages, so this is always a Locale.
  const locale = useLocale() as Locale;
  const [status, setStatus] = useState<Status>("idle");
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cancel a pending "hide the message" timer if the button goes away.
  useEffect(() => {
    return () => {
      if (resetTimer.current !== null) clearTimeout(resetTimer.current);
    };
  }, []);

  function showStatus(next: Status) {
    setStatus(next);
    if (resetTimer.current !== null) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => {
      resetTimer.current = null;
      setStatus("idle");
    }, SHARE_STATUS_VISIBLE_MS);
  }

  async function handleShare() {
    // Built here (not while rendering) because window only exists in the browser.
    const url = new URL(
      buildResultPath(locale, season),
      window.location.origin,
    ).toString();
    const seasonName = tResult(`seasons.${season}.name`);

    // Feature detection: not every browser has a share sheet.
    if (typeof navigator.share === "function") {
      try {
        // Only title and url, deliberately no `text`: some share targets glue
        // `text` onto the end of the link with no separator, which turned the
        // address into ".../result/autumn<text>" and made it a 404.
        await navigator.share({ title: seasonName, url });
      } catch (error) {
        // Closing the share sheet throws AbortError. That is the user
        // changing their mind, not a failure.
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          showStatus("failed");
        }
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      showStatus("copied");
    } catch {
      // The clipboard is missing or blocked (e.g. a page not served over https).
      showStatus("failed");
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={handleShare}
        className="rounded-full bg-zinc-900 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
      >
        {t("button")}
      </button>
      {/* role="status" makes screen readers announce the message when it appears. */}
      <p role="status" className="min-h-4 text-xs text-zinc-500">
        {status === "copied" && t("copied")}
        {status === "failed" && t("failed")}
      </p>
    </div>
  );
}
