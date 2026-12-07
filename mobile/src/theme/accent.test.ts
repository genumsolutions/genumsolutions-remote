import { describe, expect, it } from "vitest";
import { ACCENT_DARK, ACCENT_LIGHT, accentFor } from "./palette";

describe("accent tokens", () => {
  it("uses the navy accent on light surfaces", () => {
    expect(accentFor("light")).toBe(ACCENT_LIGHT);
    expect(accentFor(null)).toBe(ACCENT_LIGHT);
    expect(accentFor(undefined)).toBe(ACCENT_LIGHT);
  });

  it("uses the lighter blue on cockpit/dark surfaces", () => {
    expect(accentFor("dark")).toBe(ACCENT_DARK);
  });

  it("keeps the two accents distinct", () => {
    expect(ACCENT_DARK).not.toBe(ACCENT_LIGHT);
  });

  it("keeps a minimum 3:1 contrast for icon tints on both surfaces", () => {
    const lum = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ratio = (a: string, b: string) => {
      const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };
    // light card (#ffffff) and cockpit card (#0e1929)
    expect(ratio(ACCENT_LIGHT, "#ffffff")).toBeGreaterThanOrEqual(3);
    expect(ratio(ACCENT_DARK, "#0e1929")).toBeGreaterThanOrEqual(3);
  });
});
