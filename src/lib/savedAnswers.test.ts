import { describe, expect, it } from "vitest";
import {
  ANSWERS_STORAGE_KEY,
  loadSavedAnswers,
  parseSavedAnswers,
  saveAnswers,
} from "./savedAnswers";

/** A tiny in-memory stand-in for sessionStorage. */
function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    data,
  };
}

const blockedStorage = () => {
  throw new DOMException("Access is denied for this document.", "SecurityError");
};

describe("parseSavedAnswers", () => {
  it("returns an empty set when nothing was saved", () => {
    expect(parseSavedAnswers(null)).toEqual({});
  });

  it("restores valid saved answers", () => {
    const raw = JSON.stringify({ q1: "a", q2: "d" });

    expect(parseSavedAnswers(raw)).toEqual({ q1: "a", q2: "d" });
  });

  it("returns an empty set for text that is not valid JSON", () => {
    expect(parseSavedAnswers("{not json")).toEqual({});
  });

  it("returns an empty set when the JSON is not an object of strings", () => {
    expect(parseSavedAnswers("5")).toEqual({});
    expect(parseSavedAnswers('"hello"')).toEqual({});
    expect(parseSavedAnswers('{"q1": 3}')).toEqual({});
  });

  it("drops questions that do not exist", () => {
    const raw = JSON.stringify({ q1: "a", q99: "a" });

    expect(parseSavedAnswers(raw)).toEqual({ q1: "a" });
  });

  it("drops options that do not exist for that question", () => {
    const raw = JSON.stringify({ q1: "z", q2: "b" });

    expect(parseSavedAnswers(raw)).toEqual({ q2: "b" });
  });
});

describe("loadSavedAnswers", () => {
  it("restores what saveAnswers stored", () => {
    const storage = fakeStorage();
    saveAnswers({ q1: "a", q2: "d" }, () => storage);

    expect(loadSavedAnswers(() => storage)).toEqual({ q1: "a", q2: "d" });
  });

  it("returns an empty set when nothing is stored yet", () => {
    expect(loadSavedAnswers(() => fakeStorage())).toEqual({});
  });

  it("returns an empty set instead of throwing when the browser blocks storage", () => {
    expect(loadSavedAnswers(blockedStorage)).toEqual({});
  });

  it("returns an empty set when reading from storage throws", () => {
    const storage = {
      getItem: () => {
        throw new Error("boom");
      },
      setItem: () => {},
    };

    expect(loadSavedAnswers(() => storage)).toEqual({});
  });
});

describe("saveAnswers", () => {
  it("writes under the agreed storage key", () => {
    const storage = fakeStorage();
    saveAnswers({ q1: "b" }, () => storage);

    expect(JSON.parse(storage.data.get(ANSWERS_STORAGE_KEY) ?? "null")).toEqual({
      q1: "b",
    });
  });

  it("does not throw when the browser blocks storage", () => {
    expect(() => saveAnswers({ q1: "a" }, blockedStorage)).not.toThrow();
  });

  it("does not throw when storage is full or refuses the write", () => {
    const storage = {
      getItem: () => null,
      setItem: () => {
        throw new DOMException("quota", "QuotaExceededError");
      },
    };

    expect(() => saveAnswers({ q1: "a" }, () => storage)).not.toThrow();
  });
});
