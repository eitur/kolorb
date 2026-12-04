import { describe, expect, it } from "vitest";
import koMessages from "../../messages/ko.json";
import zhCNMessages from "../../messages/zh-CN.json";
import zhTWMessages from "../../messages/zh-TW.json";

type Messages = Record<string, unknown>;

/**
 * Flattens a nested messages object into a sorted list of dot-path keys,
 * e.g. { Quiz: { q1: { text: "..." } } } -> ["Quiz.q1.text"].
 * Sorting each level means two files with the same keys in a different
 * order still compare as equal.
 */
function flattenKeys(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) {
    return [prefix];
  }

  return Object.keys(value as Messages)
    .sort()
    .flatMap((key) => {
      const path = prefix ? `${prefix}.${key}` : key;
      return flattenKeys((value as Messages)[key], path);
    });
}

const messagesByLocale: Record<string, Messages> = {
  "zh-TW": zhTWMessages,
  "zh-CN": zhCNMessages,
  ko: koMessages,
};

describe("messages/*.json stay in sync across locales", () => {
  it("has the exact same set of keys in every locale", () => {
    const [referenceLocale, ...otherLocales] = Object.keys(messagesByLocale);
    const referenceKeys = flattenKeys(messagesByLocale[referenceLocale]);

    for (const locale of otherLocales) {
      const keys = flattenKeys(messagesByLocale[locale]);
      expect(keys, `${locale}.json should have the same keys as ${referenceLocale}.json`).toEqual(
        referenceKeys,
      );
    }
  });
});
