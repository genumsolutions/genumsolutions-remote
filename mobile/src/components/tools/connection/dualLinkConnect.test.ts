// =====================================================================
// P6 / issue 1 — the alternate transport must remain reachable for handoff.
//
// The car exposes both methods while idle, then parks the unused radio while
// one method owns the connection. The app must keep the alternate method
// reachable so the user can switch without leaving the screen or restarting.
// The earlier shared-link gate hid Bluetooth as soon as Wi-Fi connected:
//
//     {target.id === "bt-spp" && !linkLive ? ( … Find my car … )}
//
// `linkLive` was the SHARED "any link up" flag (`btLive || wifiConnected`), so
// the moment Wi-Fi connected, the Bluetooth scan button vanished — and because
// `sppDevices` is populated ONLY by a scan (`handleScan` in useControlHub.ts),
// the paired list below stayed empty. Wi-Fi-second already worked: the Wi-Fi
// Connect button is never gated on Bluetooth. So the dual link was one-sided,
// and this file pins the two directions.
//
// WHY THIS READS SOURCE (F-83): there is no component test harness in this repo
// (no React Testing Library — see the same note in ../oneActiveLink.test.ts), so
// a rendered assertion is not available. These rules therefore read the raw
// `ConnectionSection.tsx` with comments stripped, and each one was proven in
// BOTH directions (mutate → red, restore → green) when it was written.
// =====================================================================

import { readFileSync } from "node:fs";
import { fileURLToPath, URL as NodeURL } from "node:url";
import { describe, expect, it } from "vitest";

const RAW = readFileSync(
  fileURLToPath(new NodeURL("./ConnectionSection.tsx", import.meta.url)),
  "utf8",
).replace(/\r\n/g, "\n");

/** Comments stripped, string literals KEPT: these rules match JSX conditions
    built out of literals like "bt-spp". Safe here: this file contains no `//`
    inside a string literal (checked when it was written). */
const code = RAW.replace(/\/\*[\s\S]*?\*\//g, "")
  .split("\n")
  .map((l) => l.replace(/\/\/.*$/, ""))
  .join("\n");

/** Every index at which `needle` occurs in `code`. */
function all(needle: string): number[] {
  const out: number[] = [];
  let at = code.indexOf(needle);
  while (at >= 0) {
    out.push(at);
    at = code.indexOf(needle, at + needle.length);
  }
  return out;
}

/** A slice of `code` starting at `from`, bounded by `span` characters — used
    where a JSX branch is what the rule is about and pulling the whole function
    would drag in the unrelated branch beside it. */
function slice(from: number, span: number): string {
  return code.slice(from, from + span);
}

describe("P6 — the alternate method remains reachable for switching", () => {
  it("has sources to check (the rules must not pass vacuously)", () => {
    expect(RAW.length).toBeGreaterThan(1000);
    expect(code).toContain("function TargetBody({");
    expect(code).toContain('testID="conn-bt-scan"');
    expect(code).toContain("<BtInventory");
  });

  it("the Bluetooth scan gate keys on BLUETOOTH being live, not on any link", () => {
    // Bluetooth's scan stays available while Wi-Fi is live, so the user can
    // switch methods; the hub closes Wi-Fi before it dials Bluetooth.
    expect(code).toContain('{target.id === "bt-spp" && !btLive ? (');
    expect(code).not.toContain('target.id === "bt-spp" && !linkLive');
  });

  it("the shared `linkLive` prop is gone from the panel, not merely unused", () => {
    // A shared any-link flag must not hide the alternate method.
    expect(code).not.toContain("linkLive");
  });

  it("TargetBody derives its own liveness from sppStatus, not from wifiConnected", () => {
    // Bluetooth scan presentation depends on Bluetooth status, not on whether
    // Wi-Fi currently owns the car.
    const needle = 'const btLive = sppStatus === "connected";';
    const defs = all(needle);
    expect(defs.length).toBe(2);

    const fnAt = code.indexOf("function TargetBody({");
    const gateAt = code.indexOf('{target.id === "bt-spp" && !btLive ? (');
    expect(fnAt).toBeGreaterThan(0);
    expect(gateAt).toBeGreaterThan(fnAt);

    // one definition sits inside TargetBody, and BEFORE the gate that reads it
    const inner = defs.filter((d) => d > fnAt);
    expect(inner.length).toBe(1);
    expect(inner[0]).toBeLessThan(gateAt);

    // it is fed Bluetooth's own service status, never the Wi-Fi flag
    expect(code).not.toContain("const btLive = wifiConnected");
    expect(code).not.toContain("const btLive = btLive ||");
  });

  it("the paired-cars inventory is not hidden by a live Wi-Fi link", () => {
    // `sppDevices` only ever gets filled by a scan, so the paired list remains
    // useful when Wi-Fi is the current method.
    const at = code.indexOf("<BtInventory");
    expect(at).toBeGreaterThan(0);
    const block = slice(at - 120, 260);
    expect(block).toContain('method === "bluetooth"');
    expect(block).toContain("devices={knownDevices}");
    expect(block).not.toContain("anyLink");
    expect(block).not.toContain("wifiConnected");
  });

  it("the Wi-Fi Connect button is never gated on Bluetooth", () => {
    // The Wi-Fi switch action also stays available while Bluetooth is live.
    const at = code.indexOf('{target.id === "car-wifi" ? (');
    expect(at).toBeGreaterThan(0);
    const block = slice(at, 700);
    expect(block).toContain("disabled={busy || Boolean(unavailable)}");
    expect(block).not.toContain("btLive");
    expect(block).not.toContain("sppStatus");
    expect(block).not.toContain("linkLive");
  });
});
