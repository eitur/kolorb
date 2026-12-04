import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import QuizFlow from "@/components/QuizFlow";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function QuizPage({
  params,
}: PageProps<"/[locale]/quiz">) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="flex flex-1 flex-col items-center justify-center">
      <QuizFlow />
    </main>
  );
}
