"use client";

import { useTranslations } from "next-intl";
import type { ScoringResult } from "@/lib/scoring";

export default function QuizResult({
  result,
  onRestart,
}: {
  result: ScoringResult;
  onRestart: () => void;
}) {
  const t = useTranslations("Result");

  return (
    <div className="flex w-full max-w-md flex-1 flex-col items-center gap-4 px-6 py-16 text-center">
      <p className="text-sm text-zinc-500">{t("title")}</p>
      <h2 className="text-3xl font-semibold tracking-tight">
        {t(`seasons.${result.primary}.name`)}
      </h2>
      <p className="text-zinc-600">{t(`seasons.${result.primary}.description`)}</p>

      {result.secondary && (
        <p className="text-sm text-zinc-500">
          {t("secondary", { season: t(`seasons.${result.secondary}.name`) })}
        </p>
      )}

      <p className="mt-2 text-xs text-zinc-400">{t("disclaimer")}</p>

      <button
        type="button"
        onClick={onRestart}
        className="mt-4 rounded-full border border-zinc-300 px-6 py-3 text-sm font-medium transition-colors hover:border-zinc-500"
      >
        {t("restart")}
      </button>
    </div>
  );
}
