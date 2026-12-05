// =====================================================================
// FACTORY;CLEARED acknowledgement.
//
// The car replies `FACTORY;CLEARED` on the STATE line's REPLY= slot when
// `FACTORY;RESET` has wiped its stored data and restarted its RAM state.
// A successful socket write does not prove that: the app used to fire the
// reset and delete the cloud row immediately, so an offline or failed send
// still looked like a completed reset.
//
// This helper waits a bounded time for that one reply. It resolves `true`
// only when the car itself confirms; timeout/dispose resolves `false`.
// =====================================================================

export const FACTORY_CLEARED_REPLY = "FACTORY;CLEARED";

/** The car answers inside one STATE broadcast; keep the UI bounded. */
export const FACTORY_ACK_TIMEOUT_MS = 2500;

export type FactoryResetAck = {
  /** True only when the car sent FACTORY;CLEARED before the deadline. */
  promise: Promise<boolean>;
  /** Feed every STATE REPLY= value here; non-matching replies are ignored. */
  handleReply: (reply: string | null | undefined) => void;
  /** Stop waiting and resolve `false` (idempotent). */
  dispose: () => void;
};

export function createFactoryResetAck(
  timeoutMs: number = FACTORY_ACK_TIMEOUT_MS,
): FactoryResetAck {
  let settled = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let resolveAck!: (confirmed: boolean) => void;
  const promise = new Promise<boolean>((resolve) => {
    resolveAck = resolve;
  });

  const settle = (confirmed: boolean) => {
    if (settled) return;
    settled = true;
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    resolveAck(confirmed);
  };

  timer = setTimeout(() => settle(false), timeoutMs);

  return {
    promise,
    handleReply: (reply) => {
      if (reply === FACTORY_CLEARED_REPLY) settle(true);
    },
    dispose: () => settle(false),
  };
}
