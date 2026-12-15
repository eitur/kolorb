import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import SeasonSwatches from "@/components/SeasonSwatches";
import type { Season } from "@/data/types";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { OPEN_GRAPH_LOCALES, buildAlternates } from "@/lib/seo";
import { getResultStaticParams, parseSeason } from "@/lib/shareResult";

// Only the 12 combinations built below exist. Any other address is answered
// with a 404 without running this page at all.
export const dynamicParams = false;

export function generateStaticParams() {
  return getResultStaticParams();
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/result/[type]">): Promise<Metadata> {
  const { locale, type } = await params;
  const season = parseSeason(type);
  if (!hasLocale(routing.locales, locale) || season === null) return {};

  const t = await getTranslations({ locale, namespace: "SharedResult" });
  const tResult = await getTranslations({ locale, namespace: "Result" });
  const title = t("metaTitle", { season: tResult(`seasons.${season}.name`) });
  const description = tResult(`seasons.${season}.description`);

  return {
    title,
    description,
    alternates: buildAlternates(locale, `/result/${season}`),
    // A page's openGraph replaces the layout's as a whole, so it is complete here.
    openGraph: {
      type: "website",
      siteName: "kolorb",
      title,
      description,
      locale: OPEN_GRAPH_LOCALES[locale],
    },
  };
}

export default async function SharedResultPage({
  params,
}: PageProps<"/[locale]/result/[type]">) {
  const { locale, type } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  // The address bar is untrusted input: validate before using it.
  const season = parseSeason(type);
  if (season === null) notFound();

  setRequestLocale(locale);

  return <SharedResultContent season={season} />;
}

function SharedResultContent({ season }: { season: Season }) {
  const t = useTranslations("SharedResult");
  const tResult = useTranslations("Result");

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <p className="text-sm text-zinc-500">{t("heading")}</p>
      <h1 className="text-3xl font-semibold tracking-tight">
        {tResult(`seasons.${season}.name`)}
      </h1>
      <p className="max-w-md text-zinc-600">
        {tResult(`seasons.${season}.description`)}
      </p>

      <SeasonSwatches season={season} />

      <p className="mt-2 max-w-md text-xs text-zinc-400">
        {tResult("disclaimer")}
      </p>

      <Link
        href="/quiz"
        className="mt-4 rounded-full bg-zinc-900 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
      >
        {t("cta")}
      </Link>
    </main>
  );
}
