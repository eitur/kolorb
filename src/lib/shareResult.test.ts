import { describe, expect, it } from "vitest";
import {
  buildResultPath,
  getResultStaticParams,
  parseSeason,
} from "./shareResult";

describe("parseSeason", () => {
  it("accepts each of the four seasons", () => {
    expect(parseSeason("spring")).toBe("spring");
    expect(parseSeason("summer")).toBe("summer");
    expect(parseSeason("autumn")).toBe("autumn");
    expect(parseSeason("winter")).toBe("winter");
  });

  it("rejects anything that is not exactly a season id", () => {
    expect(parseSeason("Spring")).toBeNull();
    expect(parseSeason("spring ")).toBeNull();
    expect(parseSeason("fall")).toBeNull();
    expect(parseSeason("")).toBeNull();
    expect(parseSeason("spring/summer")).toBeNull();
  });

  it("rejects values that are not text at all", () => {
    expect(parseSeason(undefined)).toBeNull();
    expect(parseSeason(null)).toBeNull();
    expect(parseSeason(5)).toBeNull();
    expect(parseSeason(["spring"])).toBeNull();
  });
});

describe("buildResultPath", () => {
  it("puts the language first and the season last", () => {
    expect(buildResultPath("ko", "spring")).toBe("/ko/result/spring");
    expect(buildResultPath("zh-TW", "winter")).toBe("/zh-TW/result/winter");
  });
});

describe("getResultStaticParams", () => {
  it("lists every language x season combination: 3 x 4 = 12", () => {
    expect(getResultStaticParams()).toHaveLength(12);
  });

  it("contains no duplicates", () => {
    const keys = getResultStaticParams().map((p) => `${p.locale}/${p.type}`);

    expect(new Set(keys).size).toBe(keys.length);
  });

  it("includes a specific combination", () => {
    expect(getResultStaticParams()).toContainEqual({
      locale: "ko",
      type: "autumn",
    });
  });
});
