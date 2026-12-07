// =====================================================================
// cockpitTheme.test.ts — the cockpit theme's guard.
//
// Owner (2026-12-07, P-08 answers): *"add dark cockpit in the theme and make
// it default and use like the other themes."*
//
// The cockpit palette is a separate `html[data-theme="cockpit"]` block in
// global.css, and it is the app's default theme. Two ways it can rot:
//
//   1. a token is added to the light/dark blocks but not to cockpit, so one
//      screen falls back to an inherited colour;
//   2. a token value is picked that merges into its surface — the same
//      "text and background merging" class of bug the U-69 guard exists for.
//
// This test reads the real files: the cockpit block must define every
// semantic token, the text pairs must clear WCAG AA (4.5:1), the app must
// default to cockpit, and the theme cycle must still reach it.
// =====================================================================

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// src/context -> src -> mobile (the app root, where global.css lives).
const APP = join(__dirname, "..", "..");

const css = readFileSync(join(APP, "global.css"), "utf8");
const appContext = readFileSync(join(__dirname, "AppContext.tsx"), "utf8");
const menuScreen = readFileSync(
  join(APP, "src", "screens", "MenuScreen.tsx"),
  "utf8",
);
const config = readFileSync(join(APP, "tailwind.config.js"), "utf8");

const COCKPIT_TOKENS = [
  "ink",
  "navy",
  "navy-dark",
  "navy-light",
  "sky",
  "mist",
  "gold",
  "gold-dark",
  "line",
  "border",
  "surface",
  "card",
  "muted",
  "accent",
  "danger",
  "danger-soft",
  "success",
  "success-soft",
  "select-bg",
  "select-ink",
] as const;

/** The cockpit block, up to the next theme selector. */
function cockpitBlock(): string {
  const start = css.indexOf('html[data-theme="cockpit"]');
  if (start < 0) return "";
  const end = css.indexOf("html[data-theme=", start + 1);
  return css.slice(start, end > 0 ? end : undefined);
}

function channel(value: number): number {
  const v = value / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

function rgbFrom(block: string, token: string): [number, number, number] | null {
  const match = new RegExp(
    `--color-${token}:\\s*(\\d+)\\s+(\\d+)\\s+(\\d+)`,
  ).exec(block);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function luminance([r, g, b]: [number, number, number]): number {
  return (
    0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
  );
}

function contrast(
  fg: [number, number, number],
  bg: [number, number, number],
): number {
  const a = luminance(fg);
  const b = luminance(bg);
  const light = Math.max(a, b);
  const dark = Math.min(a, b);
  return (light + 0.05) / (dark + 0.05);
}

describe("cockpit theme block", () => {
  it("exists in global.css", () => {
    expect(cockpitBlock(), 'html[data-theme="cockpit"] is missing').not.toBe("");
  });

  it("defines every semantic token", () => {
    const block = cockpitBlock();
    const missing = COCKPIT_TOKENS.filter(
      (t) => !new RegExp(`--color-${t}:`).test(block),
    );
    expect(missing, "cockpit is missing tokens — one screen would fall back " +
      "to an inherited colour").toEqual([]);
  });

  it("keeps body and muted text above WCAG AA on card and surface", () => {
    const block = cockpitBlock();
    const card = rgbFrom(block, "card")!;
    const surface = rgbFrom(block, "surface")!;
    const pairs: [string, [number, number, number]][] = [
      ["ink", rgbFrom(block, "ink")!],
      ["muted", rgbFrom(block, "muted")!],
    ];
    for (const [name, fg] of pairs) {
      if (!name || !fg) continue;
      expect(contrast(fg, card), `${name} on card is below 4.5:1`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(fg, surface), `${name} on surface is below 4.5:1`).toBeGreaterThanOrEqual(4.5);
    }
    // Danger/success text is used on cards for failures and confirmations.
    expect(contrast(rgbFrom(block, "danger")!, card)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(rgbFrom(block, "success")!, card)).toBeGreaterThanOrEqual(4.5);
    // The selected row must read, and must stand out from the card behind it.
    const selectBg = rgbFrom(block, "select-bg")!;
    expect(
      contrast(rgbFrom(block, "select-ink")!, selectBg),
    ).toBeGreaterThanOrEqual(4.5);
    expect(contrast(selectBg, card)).toBeGreaterThanOrEqual(2.5);
  });
});

describe("cockpit is the default theme", () => {
  it("AppContext initialises to cockpit and restores to it by default", () => {
    expect(appContext).toContain('useState<ThemeMode>("cockpit")');
    // A stored/unknown value must land on cockpit, not on system.
    expect(appContext).toMatch(/: "cockpit";/);
  });

  it("the Menu theme cycle still reaches cockpit", () => {
    expect(menuScreen).toContain('themeMode === "cockpit"');
    expect(menuScreen).toContain('? "light"');
  });
});

describe("cockpit tokens are registered in Tailwind", () => {
  it("every token is exposed as a utility", () => {
    const missing = COCKPIT_TOKENS.filter(
      (t) => !config.includes(`"${t}":`) && !config.includes(`${t}:`),
    );
    expect(missing).toEqual([]);
  });
});
