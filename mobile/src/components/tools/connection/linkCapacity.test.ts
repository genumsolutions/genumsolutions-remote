import { readFileSync } from "node:fs";
import { fileURLToPath, URL as NodeURL } from "node:url";
import { describe, expect, it } from "vitest";
import { parseTelemetryLine } from "../../../services/carProtocol";
import { targetUnavailableReason } from "./methods";

describe("LINKCAP telemetry", () => {
  it("parses the car's current simultaneous-link capacity", () => {
    expect(
      parseTelemetryLine("STATE;MODE=2WD1M;SPD=0;STATUS=Ready;LINKCAP=0")
        .linkCap,
    ).toBe(false);
    expect(
      parseTelemetryLine("STATE;MODE=2WD1M;SPD=0;STATUS=Ready;LINKCAP=1")
        .linkCap,
    ).toBe(true);
  });

  it("keeps an absent or malformed report unknown", () => {
    expect(
      parseTelemetryLine("STATE;MODE=2WD1M;SPD=0;STATUS=Ready").linkCap,
    ).toBeUndefined();
    expect(
      parseTelemetryLine("STATE;MODE=2WD1M;SPD=0;LINKCAP=maybe").linkCap,
    ).toBeUndefined();
  });
});

describe("LINKCAP does not block a transport switch", () => {
  it("both connect targets remain available when no router prerequisite applies", () => {
    expect(
      targetUnavailableReason("bt-spp", { carOnOwnRouter: false }),
    ).toBeNull();
    expect(
      targetUnavailableReason("car-wifi", { carOnOwnRouter: false }),
    ).toBeNull();
  });

  it("the connection panel does not use LINKCAP as a connect-button gate", () => {
    const section = readFileSync(
      fileURLToPath(new NodeURL("./ConnectionSection.tsx", import.meta.url)),
      "utf8",
    )
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .split("\n")
      .map((line) => line.replace(/\/\/.*$/, ""))
      .join("\n");
    expect(section).not.toContain("linkCap");
    expect(section).not.toContain("secondLinkRefused");
    expect(section).toContain("onConnectWifi={connectWifi}");
    expect(section).toContain("onConnectBluetooth={connectBluetooth}");
  });
});
