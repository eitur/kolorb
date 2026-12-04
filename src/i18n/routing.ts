import { defineRouting } from "next-intl/routing";

export const locales = ["zh-TW", "zh-CN", "ko"] as const;

export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: "zh-TW",
});
