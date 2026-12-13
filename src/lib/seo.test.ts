import { describe, expect, it } from "vitest";
import { OPEN_GRAPH_LOCALES, buildAlternates } from "./seo";

describe("buildAlternates", () => {
  it("points the canonical URL at the current language's home page", () => {
    expect(buildAlternates("ko").canonical).toBe("/ko");
  });

  it("lists every language version of the home page, plus x-default", () => {
    expect(buildAlternates("ko").languages).toEqual({
      "zh-TW": "/zh-TW",
      "zh-CN": "/zh-CN",
      ko: "/ko",
      "x-default": "/zh-TW",
    });
  });

  it("keeps the sub-path in the canonical URL and in every language", () => {
    const alternates = buildAlternates("zh-CN", "/quiz");

    expect(alternates.canonical).toBe("/zh-CN/quiz");
    expect(alternates.languages).toEqual({
      "zh-TW": "/zh-TW/quiz",
      "zh-CN": "/zh-CN/quiz",
      ko: "/ko/quiz",
      "x-default": "/zh-TW/quiz",
    });
  });
});

describe("OPEN_GRAPH_LOCALES", () => {
  it("uses the language_REGION form that Open Graph expects", () => {
    expect(OPEN_GRAPH_LOCALES).toEqual({
      "zh-TW": "zh_TW",
      "zh-CN": "zh_CN",
      ko: "ko_KR",
    });
  });
});
