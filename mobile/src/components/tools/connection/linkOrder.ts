export type TransportMethod = "bluetooth" | "wifi";

export type TransportSwitchState = {
  target: TransportMethod | null;
  line: string | null;
};

export type TransportSwitchFacts = {
  btLinked: boolean;
  wifiConnected: boolean;
  connecting: boolean;
  connectingAddress: string | null;
};

const LABEL: Record<TransportMethod, string> = {
  bluetooth: "Bluetooth",
  wifi: "Wi-Fi",
};

export function describeTransportSwitch(
  facts: TransportSwitchFacts,
): TransportSwitchState {
  const target: TransportMethod | null =
    facts.connectingAddress != null
      ? "bluetooth"
      : facts.connecting
        ? "wifi"
        : null;

  if (target === null) return { target: null, line: null };

  const incumbent =
    target === "bluetooth"
      ? facts.wifiConnected
        ? "Wi-Fi"
        : null
      : facts.btLinked
        ? "Bluetooth"
        : null;
  const line = incumbent
    ? `Switching from ${incumbent} to ${LABEL[target]}…`
    : `${LABEL[target]} connecting…`;

  return { target, line };
}
