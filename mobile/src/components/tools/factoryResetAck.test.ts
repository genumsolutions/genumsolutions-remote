import { readFileSync } from "node:fs";
import { fileURLToPath, URL as NodeURL } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createFactoryResetAck,
  FACTORY_ACK_TIMEOUT_MS,
  FACTORY_CLEARED_REPLY,
} from "./factoryResetAck";

afterEach(() => {
  vi.useRealTimers();
});

describe("createFactoryResetAck", () => {
  it("confirms only on the car's exact FACTORY;CLEARED reply", async () => {
    const ack = createFactoryResetAck(10_000);
    ack.handleReply("WIFICFG;STORED;Home");
    ack.handleReply("FACTORY;RESET");
    ack.handleReply("FACTORY;CLEARED;");
    let settled = false;
    void ack.promise.then(() => {
      settled = true;
    });
    await Promise.resolve();
    expect(settled).toBe(false);

    ack.handleReply(FACTORY_CLEARED_REPLY);
    await expect(ack.promise).resolves.toBe(true);
    ack.dispose();
  });

  it("reports an unconfirmed reset when the deadline expires", async () => {
    vi.useFakeTimers();
    const ack = createFactoryResetAck(2500);
    const result = ack.promise;
    await vi.advanceTimersByTimeAsync(2499);
    expect(vi.getTimerCount()).toBe(1);
    await vi.advanceTimersByTimeAsync(1);
    await expect(result).resolves.toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("dispose is idempotent and resolves false when nothing confirmed", async () => {
    const ack = createFactoryResetAck(10_000);
    ack.dispose();
    ack.dispose();
    ack.handleReply(FACTORY_CLEARED_REPLY);
    await expect(ack.promise).resolves.toBe(false);
  });

  it("uses a bounded default timeout", () => {
    expect(FACTORY_ACK_TIMEOUT_MS).toBeGreaterThan(0);
    expect(FACTORY_ACK_TIMEOUT_MS).toBeLessThanOrEqual(5000);
  });
});

// The hub has no component test harness; these read the raw source with
// comments stripped (the same pattern as oneActiveLink.test.ts). They pin the
// ordering the acknowledgement exists to enforce, not just the helper.
const rawHub = readFileSync(
  fileURLToPath(new NodeURL("./useControlHub.ts", import.meta.url)),
  "utf8",
).replace(/\r\n/g, "\n");

const hub = rawHub
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .split("\n")
  .map((line) => line.replace(/(^|[^:"'\\])\/\/.*$/, "$1"))
  .join("\n");

describe("resetCarData — wait for the car before deleting", () => {
  const start = hub.indexOf("const resetCarData = useCallback");
  const end = hub.indexOf("useEffect(() => {", start);
  const region = hub.slice(start, end);

  it("has a real reset region to inspect", () => {
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    expect(region).toContain("FACTORY_RESET_LINE");
  });

  it("feeds STATE replies into the pending acknowledgement", () => {
    expect(hub).toContain(
      "factoryResetAckRef.current?.handleReply(t.reply);",
    );
  });

  it("creates the acknowledgement before sending and awaits it before deleting", () => {
    const ackAt = region.indexOf("const ack = createFactoryResetAck();");
    const sendAt = region.indexOf("await target.send();");
    const waitAt = region.indexOf("await ack.promise");
    const cloudAt = region.indexOf("deleteCarProfile(profileKey)");
    const localAt = region.indexOf(
      '"genum.device.index",',
    );
    expect(ackAt).toBeGreaterThan(-1);
    expect(sendAt).toBeGreaterThan(ackAt);
    expect(waitAt).toBeGreaterThan(sendAt);
    expect(cloudAt).toBeGreaterThan(waitAt);
    expect(localAt).toBeGreaterThan(waitAt);
  });

  it("refuses to pretend a reset happened when nothing was sent or unconfirmed", () => {
    // 2026-12-12: the old `connected && wifiConnected` pre-check was retired -
    // both flags were stale while a socket was alive, so Reset car sent
    // nothing. Targets are now attempted unconditionally; a closed socket
    // throws per-transport, and only delivered === 0 is fatal. The
    // FACTORY;CLEARED ack gate below is unchanged.
    expect(region).toContain("if (delivered === 0) {");
    expect(region).toContain("Could not send the reset command to the car");
    expect(region).toContain("The car did not confirm the reset.");
    expect(region).toContain("if (!confirmed) {");
    // No success may be returned before the acknowledgement resolves.
    expect(region.indexOf("return { ok: true };")).toBeGreaterThan(
      region.indexOf("await ack.promise"),
    );
  });

  it("does not swallow factory send errors or hard-code a fake ack", () => {
    const sendBlock = region.slice(
      region.indexOf("for (const target of targets)"),
      region.indexOf("const confirmed = await ack.promise"),
    );
    expect(sendBlock).not.toContain(".catch(() => {})");
    expect(sendBlock).toContain("sendFailures.push");
    expect(sendBlock).toContain("delivered += 1");
  });
});
