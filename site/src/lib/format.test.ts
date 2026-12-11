import { describe, expect, it } from "vitest";
import { num, pct } from "./format";
import { fill } from "./tokens";
import { readParam, writeParam } from "./url";

describe("numbers", () => {
  it("uses each language's separators", () => {
    expect(num(321684, "es")).toBe("321.684");
    expect(num(321684, "en")).toBe("321,684");
    expect(num(32.58, "es", 1)).toBe("32,6");
    expect(num(-1234.5, "en", 1)).toBe("−1,234.5");
    expect(pct(10.34, "es")).toBe("10,3 %");
    expect(pct(10.34, "en")).toBe("10.3%");
  });
  it("fills tokens with their unit, or bare with {id:digits}", () => {
    expect(fill("{three_plus_1940}", "es")).toMatch(/^\d+ %$/);
    expect(fill("{three_plus_1940:0} de cada 100", "es")).toMatch(/^\d+ de cada 100$/);
    expect(() => fill("{nope}", "es")).toThrow("Unknown token: nope");
  });
});

describe("URL parameters", () => {
  it("reads and writes without losing the others", () => {
    const s = writeParam("?y=1962&hijo=2", "nacidas", "1973");
    expect(readParam(s, "nacidas")).toBe("1973");
    expect(readParam(s, "y")).toBe("1962");
    expect(writeParam("?y=1962", "y", null)).toBe("");
  });
});
