/**
 * The adapter's push-delivery wiring (plan aib-pi-message-bus-push-delivery, package P3),
 * driven the way pi drives it: session_start / session_shutdown / compaction / agent events
 * against the real default export, with the timer + probe + delivery I/O injected (CR-N5iii:
 * no bun test touches the real user DB, spawns the real hook, or uses the real clock-happy
 * setInterval).
 *
 * Gate names follow the qa review's amended A-list: A1 (off ⇒ NO timer handle), A4 (mode
 * gating), A5 (lifecycle/rebind), A6 (stale-ctx caught, not fatal), A7 (manager-id
 * authority), A8 (wake routing), A9 (watermark advance at the wiring level), A10
 * (compaction flag incl. session_compact_failed), A12 (probe-error notice latch), plus the
 * seam decorator's gating (C7) and the 30 s timer-spawn timeout (CR-S5).
 */

import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import adapter from "../adjustments/adapter/index.ts";
import type { BusTimerHandle } from "../adjustments/adapter/index.ts";
import type { BusFingerprint, BusProbe } from "../adjustments/adapter/bus-prefilter.ts";
import type { ClaudeDeliveryPayload, DeliveryOutcome } from "../adjustments/adapter/hook-bridge.ts";

type Handler = (event: unknown, ctx: unknown) => Promise<unknown> | unknown;

interface RecordedSpawn {
  payload: ClaudeDeliveryPayload;
  timeoutMs: number;
}

function fp(maxId: number, count: number, dev = 1, ino = 2): BusFingerprint {
  return { maxId, count, dev, ino };
}

function ok(f: BusFingerprint): BusProbe {
  return { kind: "ok", fingerprint: f };
}

/** A pi extension context: session-manager id, isIdle, a notify sink, one mode, and the
 * mail gate's select sink — the gate is the only way mail enters a UI session. */
function busCtx(
  cwd: string,
  opts?: {
    mode?: string;
    sessionId?: string;
    idle?: boolean;
    hasUI?: boolean;
    choice?: string | undefined;
  },
): Record<string, unknown> & { notices: string[]; gates: Array<{ title: string; options: string[]; optionsArg: unknown }> } {
  const notices: string[] = [];
  const gates: Array<{ title: string; options: string[]; optionsArg: unknown }> = [];
  return {
    cwd,
    mode: opts?.mode ?? "tui",
    hasUI: opts?.hasUI ?? true,
    signal: undefined,
    isIdle: () => opts?.idle ?? true,
    sessionManager: { getSessionId: () => opts?.sessionId ?? "sess-1" },
    ui: {
      notify: (m: string) => notices.push(m),
      confirm: async () => false,
      select: async (title: string, options: string[], optionsArg?: unknown) => {
        gates.push({ title, options, optionsArg });
        return opts?.choice;
      },
    },
    notices,
    gates,
  };
}

/** The headless shape: no UI, so the adapter's seams stay the delivery path. */
function headlessCtx(cwd: string, opts?: { mode?: string; sessionId?: string }) {
  return busCtx(cwd, { mode: opts?.mode ?? "json", hasUI: false, sessionId: opts?.sessionId });
}

/** A project the adapter considers "wired": the delivery script exists (never executed —
 * deliver is injected), and the hooks gates dir can exist or not, unrelated to the bus. */
function makeWiredProject(): string {
  const dir = mkdtempSync(join(tmpdir(), "aib-bus-adapter-"));
  mkdirSync(join(dir, ".ai-badger", "hooks"), { recursive: true });
  writeFileSync(join(dir, ".ai-badger", "hooks", "message_delivery_hook.py"), "# fixture\n");
  return dir;
}

async function loadBusAdapter(overrides?: {
  probe?: (cwd: string) => Promise<BusProbe>;
  deliver?: (payload: ClaudeDeliveryPayload, timeoutMs: number) => Promise<DeliveryOutcome>;
  sendMessage?: (message: unknown, options: unknown) => unknown;
}) {
  const on = new Map<string, Handler>();
  const timers: Array<{ fn: () => unknown; ms: number; handle: BusTimerHandle & { id: number } }> = [];
  const cleared: Array<BusTimerHandle> = [];
  const sent: Array<{ message: unknown; options: unknown }> = [];
  let seq = 0;

  await adapter(
    {
      on: (event: string, handler: Handler) => {
        on.set(event, handler);
      },
      registerCommand: () => {},
      sendMessage: (message: unknown, options: unknown) => {
        if (overrides?.sendMessage) return overrides.sendMessage(message, options);
        sent.push({ message, options });
        return undefined;
      },
    } as never,
    {
      setInterval: (fn: () => unknown, ms: number) => {
        const handle: BusTimerHandle & { id: number } = { id: ++seq };
        timers.push({ fn, ms, handle });
        return handle;
      },
      clearInterval: (handle: BusTimerHandle) => {
        cleared.push(handle);
      },
      probeBus: overrides?.probe ?? (async () => ok(fp(0, 0, 1, 2))),
      deliver:
        overrides?.deliver ??
        (async () => ({ kind: "empty" }) as DeliveryOutcome),
    },
  );

  const start = async (ctx: Record<string, unknown>) => on.get("session_start")!({}, ctx);
  const shutdown = async (ctx: Record<string, unknown>) => on.get("session_shutdown")!({}, ctx);
  const beforeCompact = async (ctx: Record<string, unknown>) =>
    on.get("session_before_compact")!({}, ctx);
  const compact = async (ctx: Record<string, unknown>) => on.get("session_compact")!({}, ctx);
  const compactFailed = async (ctx: Record<string, unknown>) =>
    on.get("session_compact_failed")!({}, ctx);
  const agentStart = async (ctx: Record<string, unknown>) => on.get("agent_start")!({}, ctx);
  const fireTick = async (which = 0) => {
    expect(timers.length > which).toBe(true);
    await timers[which]!.fn();
  };

  return { on, timers, cleared, sent, start, shutdown, beforeCompact, compact, compactFailed, agentStart, fireTick };
}

describe("push-delivery wiring", () => {
  let dir: string;
  let probeResult: BusProbe;
  let probeCalls: number;
  let deliverResult: DeliveryOutcome;
  let deliverCalls: RecordedSpawn[];

  beforeEach(() => {
    dir = makeWiredProject();
    probeResult = ok(fp(7, 7, 1, 2));
    probeCalls = 0;
    deliverResult = { kind: "empty" };
    deliverCalls = [];
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
    delete process.env.AI_BADGER_PI_BUS_WAKE;
    delete process.env.AI_BADGER_PI_BUS_POLL_SECS;
    delete process.env.PI_SESSION_ID;
  });

  const probe = async () => {
    probeCalls += 1;
    return probeResult;
  };
  const deliver = async (payload: ClaudeDeliveryPayload, timeoutMs: number) => {
    deliverCalls.push({ payload, timeoutMs });
    return deliverResult;
  };

  // -----------------------------------------------------------------------
  // A1 — AI_BADGER_PI_BUS_WAKE=off means the interval is NEVER CREATED
  // -----------------------------------------------------------------------

  test("A1: wakes=off still gates no UI session — the seam is passive when a user exists", async () => {
    process.env.AI_BADGER_PI_BUS_WAKE = "off";
    const h = await loadBusAdapter({ probe, deliver });
    await h.start(busCtx(dir));

    expect(h.timers).toHaveLength(0);
    // A UI session gets nothing at the seam: a user prompt is not mail's transport.
    deliverResult = { kind: "context", content: "mail", bus: { addressed: 1, broadcast: 0 } };
    const uiCtx = busCtx(dir);
    const uiInjection = await h.on.get("before_agent_start")!({}, uiCtx);
    expect(deliverCalls).toHaveLength(0);
    expect(uiInjection).toBeUndefined();

    // Headless keeps the seam: there is no user to ask, and losing the mail is worse.
    const headless = busCtx(dir, { mode: "print", hasUI: false });
    const injection = await h.on.get("before_agent_start")!({}, headless);
    expect(deliverCalls).toHaveLength(1);
    expect((injection as { message?: { content: string } }).message?.content).toBe("mail");
  });

  test("A1: the default policy arms the timer, garbage falls back to it with a notice", async () => {
    process.env.AI_BADGER_PI_BUS_WAKE = "sometimes";
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir);
    await h.start(ctx);

    expect(h.timers).toHaveLength(1);
    expect(ctx.notices.some((n) => n.includes("AI_BADGER_PI_BUS_WAKE"))).toBe(true);
  });

  // -----------------------------------------------------------------------
  // A4 — the timer arms for tui/rpc only, and only with a delivery script
  // -----------------------------------------------------------------------

  test("A4: print and json modes never arm; rpc and tui do", async () => {
    for (const mode of ["json", "print"]) {
      const h = await loadBusAdapter({ probe, deliver });
      await h.start(busCtx(dir, { mode }));
      expect(h.timers, `mode=${mode} must not arm`).toHaveLength(0);
    }
    for (const mode of ["rpc", "tui"]) {
      const h = await loadBusAdapter({ probe, deliver });
      await h.start(busCtx(dir, { mode }));
      expect(h.timers, `mode=${mode} must arm`).toHaveLength(1);
    }
  });

  test("A4: an unwired project (no delivery script) never arms", async () => {
    rmSync(join(dir, ".ai-badger", "hooks", "message_delivery_hook.py"));
    const h = await loadBusAdapter({ probe, deliver });
    await h.start(busCtx(dir));
    expect(h.timers).toHaveLength(0);
  });

  test("A2 at the wiring: the poll env value is the one scheduled (5s ⇒ 5000ms; default ⇒ 2000ms)", async () => {
    const plain = await loadBusAdapter({ probe, deliver });
    await plain.start(busCtx(dir));
    expect(plain.timers[0]!.ms).toBe(2000);

    process.env.AI_BADGER_PI_BUS_POLL_SECS = "5";
    const h = await loadBusAdapter({ probe, deliver });
    await h.start(busCtx(dir));
    expect(h.timers[0]!.ms).toBe(5000);
  });

  // -----------------------------------------------------------------------
  // A5 — lifecycle: cleared at shutdown, cursor cleanup ungated, rebind-safe
  // -----------------------------------------------------------------------

  test("A5: shutdown clears the timer and runs the cursor-cleanup spawn (ungated — no probe)", async () => {
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir);
    await h.start(ctx);
    expect(h.timers).toHaveLength(1);

    await h.shutdown(ctx);
    expect(h.cleared).toEqual([h.timers[0]!.handle]);
    expect(deliverCalls).toHaveLength(1);
    expect(deliverCalls[0]!.payload.hook_event_name).toBe("SessionEnd");
    expect(probeCalls).toBe(0); // cleanup is not mail: the prefilter never gates it
  });

  test("A5: double shutdown is harmless", async () => {
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir);
    await h.start(ctx);
    await h.shutdown(ctx);
    await h.shutdown(ctx);
    expect(h.cleared).toHaveLength(1);
  });

  test("A5: a rebind (shutdown → session_start) polls the NEW session's id, watermark reset", async () => {
    const h = await loadBusAdapter({ probe, deliver });
    await h.start(busCtx(dir, { sessionId: "sess-a" }));
    await h.shutdown(busCtx(dir));
    await h.start(busCtx(dir, { sessionId: "sess-b" }));

    await h.fireTick(1); // the second arm's timer
    expect(deliverCalls).toHaveLength(2); // cleanup spawn + this tick's mail poll
    const tickSpawn = deliverCalls[1]!;
    expect(tickSpawn.payload.session_id).toBe("sess-b");
    expect(tickSpawn.payload.hook_event_name).toBe("UserPromptSubmit");
  });

  // -----------------------------------------------------------------------
  // A6 — a stale timer callback is caught, never fatal (Lane A F7)
  // -----------------------------------------------------------------------

  test("A6: a tick firing after shutdown does nothing and does not throw", async () => {
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir);
    await h.start(ctx);
    const staleTick = h.timers[0]!.fn;
    await h.shutdown(ctx);

    probeCalls = 0;
    deliverCalls.length = 0;
    await staleTick(); // must resolve — an uncaught throw here kills the process
    expect(probeCalls).toBe(0);
    expect(deliverCalls).toHaveLength(0);
  });

  test("A6: a sendMessage that throws the pi stale-ctx error is caught, callback completes", async () => {
    deliverResult = { kind: "context", content: "mail", bus: { addressed: 1, broadcast: 0 } };
    const h = await loadBusAdapter({
      probe,
      deliver,
      sendMessage: () => {
        throw new Error("This extension ctx is stale after session replacement or reload");
      },
    });
    const ctx = busCtx(dir, { choice: "act on it" });
    await h.start(ctx);
    await h.fireTick(); // must resolve
    expect(deliverCalls).toHaveLength(1);
  });

  // ---------------------------------------------------------------------
  // B1 compensation retry (impl review): a non-stale wake throw retries ONCE
  // through the append-without-turn path — the txn already consumed the mail,
  // so without the retry the wake failure silently loses it. A stale-ctx
  // throw does NOT retry, and a failing retry stays at the one latched notice.
  // ---------------------------------------------------------------------

  test("B1: a non-stale sendMessage throw retries once without a turn", async () => {
    deliverResult = { kind: "context", content: "mail", bus: { addressed: 1, broadcast: 0 } };
    const wakeCalls: Array<unknown> = [];
    let wakes = 0;
    const h = await loadBusAdapter({
      probe,
      deliver,
      sendMessage: (_message, options) => {
        wakes += 1;
        wakeCalls.push(options);
        if (wakes === 1) throw new Error("wake failed: busy");
        return undefined;
      },
    });
    await h.start(busCtx(dir, { choice: "act on it" }));
    await h.fireTick();
    expect(wakes).toBe(2); // the failed wake + exactly one compensation retry
    expect(wakeCalls[0]).toEqual({ deliverAs: "followUp", triggerTurn: true });
    expect(wakeCalls[1]).toEqual({ deliverAs: "followUp", triggerTurn: false });
  });

  test("B1: a stale-ctx throw does not retry; a failing retry fires no second notice", async () => {
    deliverResult = { kind: "context", content: "mail", bus: { addressed: 1, broadcast: 0 } };
    const h = await loadBusAdapter({
      probe,
      deliver,
      sendMessage: () => {
        throw new Error("This extension ctx is stale after session replacement or reload");
      },
    });
    const ctx = busCtx(dir);
    await h.start(ctx);
    await h.fireTick();
    expect(ctx.notices.filter((m) => m.includes("wake failed"))).toHaveLength(0);

    // retry path that also fails: the latched notice fires once, the retry throw is swallowed
    let fails = 0;
    const h2 = await loadBusAdapter({
      probe,
      deliver: async () => ({ kind: "context", content: "mail", bus: { addressed: 1, broadcast: 0 } }),
      sendMessage: () => {
        fails += 1;
        throw new Error("wake failed: busy");
      },
    });
    const ctx2 = busCtx(dir, { sessionId: "sess-2" });
    await h2.start(ctx2);
    await h2.fireTick();
    expect(fails).toBe(2); // wake + retry, then stop
    expect(ctx2.notices.filter((m) => m.includes("wake failed"))).toHaveLength(1);
  });

  // -----------------------------------------------------------------------
  // A7 — the wake path keys on the session manager's id only (C6)
  // -----------------------------------------------------------------------

  test("A7: the tick's payload keys on the manager id, never the PI_SESSION_ID env", async () => {
    process.env.PI_SESSION_ID = "env-id";
    const h = await loadBusAdapter({ probe, deliver });
    await h.start(busCtx(dir, { sessionId: "sm-id" }));

    await h.fireTick();
    expect(deliverCalls).toHaveLength(1);
    expect(deliverCalls[0]!.payload.session_id).toBe("sm-id");
  });

  test("A7: an empty manager id skips the tick silently — nothing is addressable", async () => {
    const h = await loadBusAdapter({ probe, deliver });
    await h.start(busCtx(dir, { sessionId: "" }));

    await h.fireTick();
    expect(probeCalls).toBe(0);
    expect(deliverCalls).toHaveLength(0);
  });

  // -----------------------------------------------------------------------
  // A8 — wake routing from the P2 summary, at the pi.sendMessage call
  // -----------------------------------------------------------------------

  test("T6: idle + addressed mail ⇒ one dialog; act starts the turn", async () => {
    deliverResult = { kind: "context", content: "mail body", bus: { addressed: 2, broadcast: 1 } };
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir, { idle: true, choice: "act on it" });
    await h.start(ctx);

    await h.fireTick();
    expect(ctx.gates).toHaveLength(1);
    expect(ctx.gates[0]!.options).toHaveLength(3);
    expect(h.sent).toHaveLength(1);
    expect(h.sent[0]!.message).toEqual({
      customType: "ai-badger",
      content: "mail body",
      display: true,
    });
    expect(h.sent[0]!.options).toEqual({ deliverAs: "followUp", triggerTurn: true });
  });

  test("T7: queue ⇒ appended to the session without a triggerTurn", async () => {
    deliverResult = { kind: "context", content: "mail body", bus: { addressed: 1, broadcast: 0 } };
    const h = await loadBusAdapter({ probe, deliver });
    await h.start(busCtx(dir, { idle: true, choice: "queue it" }));

    await h.fireTick();
    expect(h.sent).toHaveLength(1);
    expect(h.sent[0]!.options).toEqual({ deliverAs: "followUp", triggerTurn: false });
  });

  test("T8: discard ⇒ nothing is sent", async () => {
    deliverResult = { kind: "context", content: "mail body", bus: { addressed: 1, broadcast: 0 } };
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir, { idle: true, choice: "discard it" });
    await h.start(ctx);

    await h.fireTick();
    expect(ctx.gates).toHaveLength(1);
    expect(h.sent).toHaveLength(0);
  });

  test("T9: ack-only mail is dropped silently — no dialog, nothing sent, no notice", async () => {
    deliverResult = {
      kind: "context",
      content: JSON.stringify({ sender: { sessionId: "s" }, content: "ack: #2298 — terminal, no reply expected" }),
      bus: { addressed: 1, broadcast: 0 },
    };
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir, { idle: true, choice: "act on it" });
    await h.start(ctx);

    await h.fireTick();
    expect(ctx.gates).toHaveLength(0);
    expect(h.sent).toHaveLength(0);
    expect(ctx.notices).toHaveLength(0);
  });

  test("T9b: the production wire shape (one document per line) is ack-only too", async () => {
    deliverResult = {
      kind: "context",
      content: [
        JSON.stringify({ sender: { sessionId: "s" }, content: "ack: #1 — terminal" }),
        JSON.stringify({ sender: { sessionId: "t" }, content: "ack: #2 — terminal" }),
      ].join("\n"),
      bus: { addressed: 2, broadcast: 0 },
    };
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir, { idle: true, choice: "act on it" });
    await h.start(ctx);

    await h.fireTick();
    expect(ctx.gates).toHaveLength(0);
    expect(h.sent).toHaveLength(0);
  });

  test("T10: a busy session queues without a dialog — mail never steers", async () => {
    deliverResult = { kind: "context", content: "mail", bus: { addressed: 1, broadcast: 0 } };
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir, { idle: false, choice: "act on it" });
    await h.start(ctx);

    await h.fireTick();
    expect(ctx.gates).toHaveLength(0);
    expect(h.sent[0]!.options).toEqual({ deliverAs: "followUp", triggerTurn: false });
  });

  test("T11: a ctx without a UI never asks — the tick queues (rpc can answer hasUI false)", async () => {
    deliverResult = { kind: "context", content: "mail", bus: { addressed: 1, broadcast: 0 } };
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir, { idle: true, hasUI: false, mode: "rpc" });
    await h.start(ctx);

    await h.fireTick();
    expect(ctx.gates).toHaveLength(0);
    expect(h.sent[0]!.options).toEqual({ deliverAs: "followUp", triggerTurn: false });
  });

  const settle = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

  test("T15: an open card blocks a second card — a later tick must not stack one behind it", async () => {
    deliverResult = { kind: "context", content: "mail", bus: { addressed: 1, broadcast: 0 } };
    const h = await loadBusAdapter({ probe, deliver });
    let answer!: (choice: string) => void;
    const ctx = busCtx(dir, { idle: true });
    // Replace the select sink with one the test resolves by hand.
    (ctx.ui as { select: unknown }).select = (title: string, options: string[], optionsArg?: unknown) => {
      ctx.gates.push({ title, options, optionsArg });
      return new Promise<string | undefined>((resolve) => {
        answer = (choice) => resolve(choice);
      });
    };
    await h.start(ctx);

    const first = h.fireTick(); // opens the card and waits
    await settle(); // let the spawn + probe settles run
    probeResult = ok(fp(8, 8, 1, 2)); // new mail lands while the card is open
    const second = h.fireTick(); // must be a no-op: the tick is held
    await settle();
    expect(ctx.gates).toHaveLength(1); // the assertion names the property, so a red is readable

    answer("queue it");
    await Promise.all([first, second]);
    expect(h.sent).toHaveLength(1);
    expect(h.sent[0]!.options).toEqual({ deliverAs: "followUp", triggerTurn: false });
  });

  test("T16: the card carries the 120 s timeout, so an unanswered one cannot hold the tick forever", async () => {
    deliverResult = { kind: "context", content: "mail", bus: { addressed: 1, broadcast: 0 } };
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir, { idle: true, choice: "act on it" });
    await h.start(ctx);

    await h.fireTick();
    expect(ctx.gates[0]!.optionsArg).toEqual({ timeout: 120_000 });
  });

  test("T17: a card answered after a rebind re-queues the consumed batch instead of dropping it", async () => {
    deliverResult = { kind: "context", content: "mail", bus: { addressed: 1, broadcast: 0 } };
    const h = await loadBusAdapter({ probe, deliver });
    let answer!: (choice: string) => void;
    const ctx = busCtx(dir, { idle: true });
    (ctx.ui as { select: unknown }).select = (title: string, options: string[], optionsArg?: unknown) => {
      ctx.gates.push({ title, options, optionsArg });
      return new Promise<string | undefined>((resolve) => {
        answer = (choice) => resolve(choice);
      });
    };
    await h.start(ctx);

    const pending = h.fireTick();
    await settle();
    await h.start(busCtx(dir, { idle: true })); // /reload: same session id, generation bumped
    answer("act on it");
    await pending;

    // The store txn already consumed it; the next prompt must still see it.
    expect(h.sent).toHaveLength(1);
    expect(h.sent[0]!.options).toEqual({ deliverAs: "followUp", triggerTurn: false });
  });

  test("T17b: an explicit discard still wins when the session rebound under the card", async () => {
    deliverResult = { kind: "context", content: "mail", bus: { addressed: 1, broadcast: 0 } };
    const h = await loadBusAdapter({ probe, deliver });
    let answer!: (choice: string) => void;
    const ctx = busCtx(dir, { idle: true });
    (ctx.ui as { select: unknown }).select = (title: string, options: string[], optionsArg?: unknown) => {
      ctx.gates.push({ title, options, optionsArg });
      return new Promise<string | undefined>((resolve) => {
        answer = (choice) => resolve(choice);
      });
    };
    await h.start(ctx);

    const pending = h.fireTick();
    await settle();
    await h.start(busCtx(dir, { idle: true }));
    answer("discard it");
    await pending;
    expect(h.sent).toHaveLength(0);
  });

  test("T19: a rebind during the spawn re-queues the batch instead of swallowing it", async () => {
    let finish!: (outcome: DeliveryOutcome) => void;
    const slowDeliver = () =>
      new Promise<DeliveryOutcome>((resolve) => {
        finish = resolve;
      });
    const h = await loadBusAdapter({ probe, deliver: slowDeliver });
    await h.start(busCtx(dir, { idle: true, choice: "act on it" }));

    const pending = h.fireTick();
    await settle(); // the spawn is in flight (5-30 s in production)
    await h.start(busCtx(dir, { idle: true })); // /reload under the spawn
    finish({ kind: "context", content: "mail", bus: { addressed: 1, broadcast: 0 } });
    await pending;

    expect(h.sent).toHaveLength(1);
    expect(h.sent[0]!.options).toEqual({ deliverAs: "followUp", triggerTurn: false });
  });

  test("T20: a card still open at shutdown queues the consumed batch while the runtime lives", async () => {
    deliverResult = { kind: "context", content: "mail body", bus: { addressed: 1, broadcast: 0 } };
    const h = await loadBusAdapter({ probe, deliver });
    let answer!: (choice: string) => void;
    const ctx = busCtx(dir, { idle: true });
    (ctx.ui as { select: unknown }).select = (title: string, options: string[], optionsArg?: unknown) => {
      ctx.gates.push({ title, options, optionsArg });
      return new Promise<string | undefined>((resolve) => {
        answer = (choice) => resolve(choice);
      });
    };
    await h.start(ctx);

    const pending = h.fireTick();
    await settle();
    expect(ctx.gates).toHaveLength(1);
    await h.shutdown(ctx); // /reload begins: this runner is still alive here
    answer("act on it"); // the late answer is irrelevant now
    await pending;

    expect(h.sent).toHaveLength(1);
    expect(h.sent[0]!.options).toEqual({ deliverAs: "followUp", triggerTurn: false });
  });

  test("T21: a card answered before shutdown is not queued twice", async () => {
    deliverResult = { kind: "context", content: "mail", bus: { addressed: 1, broadcast: 0 } };
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir, { idle: true, choice: "act on it" });
    await h.start(ctx);
    await h.fireTick();
    await h.shutdown(ctx);
    expect(h.sent.filter((s) => (s.options as { triggerTurn?: boolean }).triggerTurn === false)).toHaveLength(0);
    expect(h.sent).toHaveLength(1); // the act, and nothing else
  });

  test("T22: the dialog title shows the mail, not just the choices", async () => {
    deliverResult = { kind: "context", content: JSON.stringify({ sender: { sessionId: "s" }, content: "review request: PR #1028" }), bus: { addressed: 1, broadcast: 0 } };
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir, { idle: true, choice: "queue it" });
    await h.start(ctx);
    await h.fireTick();
    expect(ctx.gates[0]!.title).toContain("review request: PR #1028");
    expect(ctx.gates[0]!.options).toHaveLength(3);
  });

  test("T18: a throwing or unanswered dialog queues and never throws out of the tick", async () => {
    deliverResult = { kind: "context", content: "mail", bus: { addressed: 1, broadcast: 0 } };
    const throwing = await loadBusAdapter({ probe, deliver });
    const ctxA = busCtx(dir, { idle: true });
    (ctxA.ui as { select: unknown }).select = async () => {
      throw new Error("ui torn down");
    };
    await throwing.start(ctxA);
    await throwing.fireTick();
    expect(throwing.sent[0]!.options).toEqual({ deliverAs: "followUp", triggerTurn: false });

    const unanswered = await loadBusAdapter({ probe, deliver });
    const ctxB = busCtx(dir, { idle: true, choice: undefined }); // timeout: select resolves undefined
    await unanswered.start(ctxB);
    await unanswered.fireTick();
    expect(unanswered.sent[0]!.options).toEqual({ deliverAs: "followUp", triggerTurn: false });
  });

  test("T12: in a UI session the seams inject nothing; a headless session keeps them", async () => {
    deliverResult = { kind: "context", content: "mail", bus: { addressed: 1, broadcast: 0 } };
    const h = await loadBusAdapter({ probe, deliver });
    const uiCtx = busCtx(dir, { mode: "tui", hasUI: true });
    await h.start(uiCtx);

    expect(await h.on.get("before_agent_start")!({}, uiCtx)).toBeUndefined();
    expect(h.sent).toHaveLength(0);
    await h.on.get("turn_end")!({ toolResults: [{}] }, uiCtx);
    expect(h.sent).toHaveLength(0);
    expect(deliverCalls).toHaveLength(0);

    const headless = busCtx(dir, { mode: "json", hasUI: false });
    await h.start(headless);
    const injection = await h.on.get("before_agent_start")!({}, headless);
    expect((injection as { message?: { content: string } }).message?.content).toBe("mail");
    probeResult = ok(fp(8, 8, 1, 2)); // a send moved MAX: the seam's prefilter spawns again
    await h.on.get("turn_end")!({ toolResults: [{}] }, headless);
    expect(h.sent.at(-1)!.options).toEqual({ deliverAs: "steer" }); // the headless steer is unchanged
  });

  test("A8: idle + broadcast-only under the default policy ⇒ queued, no dialog", async () => {
    deliverResult = { kind: "context", content: "shout", bus: { addressed: 0, broadcast: 3 } };
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir, { idle: true, choice: "act on it" });
    await h.start(ctx);

    await h.fireTick();
    expect(ctx.gates).toHaveLength(0);
    expect(h.sent[0]!.options).toEqual({ deliverAs: "followUp", triggerTurn: false });
  });

  test("A8: idle + broadcast-only under all ⇒ the gate offers it", async () => {
    process.env.AI_BADGER_PI_BUS_WAKE = "all";
    deliverResult = { kind: "context", content: "shout", bus: { addressed: 0, broadcast: 3 } };
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir, { idle: true, choice: "queue it" });
    await h.start(ctx);

    await h.fireTick();
    expect(ctx.gates).toHaveLength(1);
  });

  test("A8: a clean empty response sends nothing", async () => {
    deliverResult = { kind: "empty" };
    const h = await loadBusAdapter({ probe, deliver });
    await h.start(busCtx(dir));

    await h.fireTick();
    expect(h.sent).toHaveLength(0);
  });

  test("A8/C10: a mail response with NO summary (old hook copy) goes to the gate", async () => {
    deliverResult = { kind: "context", content: "legacy mail" };
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir, { idle: true, choice: "act on it" });
    await h.start(ctx);

    await h.fireTick();
    expect(ctx.gates).toHaveLength(1);
    expect(h.sent).toHaveLength(1);
    expect(h.sent[0]!.options).toEqual({ deliverAs: "followUp", triggerTurn: true });
  });

  test("A9 at the wiring: the failure marker sends nothing and never advances", async () => {
    deliverResult = { kind: "empty", bus: { error: true } };
    const h = await loadBusAdapter({ probe, deliver });
    await h.start(busCtx(dir));

    await h.fireTick();
    expect(h.sent).toHaveLength(0);
    // no advance ⇒ the identical next tick spawns again (retry, CR-M1)
    await h.fireTick();
    expect(deliverCalls).toHaveLength(2);
  });

  // -----------------------------------------------------------------------
  // A9 — the watermark advances on marker-free parseable outcomes, to the
  // tick-time capture, and to nothing else
  // -----------------------------------------------------------------------

  test("A9: a mail-bearing parseable outcome ADVANCES (tick-time capture, CR-M3) — the identical next tick skips", async () => {
    deliverResult = { kind: "context", content: "mail", bus: { addressed: 1, broadcast: 0 } };
    const h = await loadBusAdapter({ probe, deliver });
    await h.start(busCtx(dir));

    await h.fireTick();
    expect(deliverCalls).toHaveLength(1);
    await h.fireTick();
    expect(deliverCalls).toHaveLength(1); // skipped: MAX+COUNT+identity equal the advanced capture
  });

  test("A9/CR-M3 discriminating fixture: the watermark is the TICK-TIME capture, never a post-spawn re-read", async () => {
    // A row commits DURING the spawned txn (fp 7→8 between probe and advance). A post-spawn
    // re-read would advance to fp(8,8) and silently strand that row; the tick-time capture
    // fp(7,7) must strand nothing — the next tick's probe (fp(8,8)) differs ⇒ spawn.
    deliverResult = { kind: "context", content: "mail", bus: { addressed: 1, broadcast: 0 } };
    const h = await loadBusAdapter({ probe, deliver });
    await h.start(busCtx(dir));

    await h.fireTick(); // probes fp(7,7), spawns; a send commits mid-txn
    probeResult = ok(fp(8, 8, 1, 2));
    await h.fireTick();
    expect(deliverCalls).toHaveLength(2); // fp(8,8) ≠ watermark fp(7,7) ⇒ spawn — the row is not stranded
  });

  test("A9: a clean empty outcome advances too; an error outcome never advances", async () => {
    deliverResult = { kind: "empty" };
    const h = await loadBusAdapter({ probe, deliver });
    await h.start(busCtx(dir));
    await h.fireTick();
    await h.fireTick();
    expect(deliverCalls).toHaveLength(1); // advanced on {}

    deliverResult = { kind: "error", reason: "killed after 30000ms" };
    probeResult = ok(fp(9, 9, 1, 2)); // a send moved MAX ⇒ probe differs ⇒ spawn
    await h.fireTick();
    expect(deliverCalls).toHaveLength(2);
    // the error outcome left the watermark stale: the same probe spawns again
    await h.fireTick();
    expect(deliverCalls).toHaveLength(3);
  });

  test("A9: a changed MAX always spawns, whichever class of message moved it", async () => {
    const h = await loadBusAdapter({ probe, deliver });
    await h.start(busCtx(dir));
    deliverResult = { kind: "empty" };

    await h.fireTick(); // first tick: watermark null ⇒ spawn, advances to fp(7,7)
    probeResult = ok(fp(8, 8, 1, 2)); // a 1:1 for another session / a project row / a broadcast
    await h.fireTick();
    expect(deliverCalls).toHaveLength(2);
  });

  // -----------------------------------------------------------------------
  // A10 — the compaction flag defers ticks; compact AND compact_failed clear it
  // -----------------------------------------------------------------------

  test("A10: session_before_compact defers the tick — no probe I/O, no spawn", async () => {
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir);
    await h.start(ctx);
    await h.beforeCompact(ctx);

    await h.fireTick();
    expect(probeCalls).toBe(0);
    expect(deliverCalls).toHaveLength(0);
  });

  test("A10: session_compact clears the flag and the tick resumes", async () => {
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir);
    await h.start(ctx);
    await h.beforeCompact(ctx);
    await h.compact(ctx);

    await h.fireTick();
    expect(probeCalls).toBe(1);
    expect(deliverCalls).toHaveLength(1);
  });

  test("A10: session_compact_failed ALSO clears the flag (the drift-prone half, QA-6)", async () => {
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir);
    await h.start(ctx);
    await h.beforeCompact(ctx);
    await h.compactFailed(ctx);

    await h.fireTick();
    expect(probeCalls).toBe(1);
    expect(deliverCalls).toHaveLength(1);
  });

  test("A10/C11: agent_start clears a stuck compaction flag", async () => {
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir);
    await h.start(ctx);
    await h.beforeCompact(ctx);
    await h.agentStart(ctx);

    await h.fireTick();
    expect(probeCalls).toBe(1);
  });

  // -----------------------------------------------------------------------
  // A12 — the probe-error path fails open AND notifies at most once per streak
  // -----------------------------------------------------------------------

  test("A12: a probe error spawns anyway and latches its notice; a success resets the latch", async () => {
    probeResult = { kind: "error", reason: "no such table: messages" };
    deliverResult = { kind: "empty", bus: { error: true } }; // the broken-store shape (C2b)
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir);
    await h.start(ctx);

    await h.fireTick();
    expect(deliverCalls).toHaveLength(1); // fail-open: spawned despite the probe error
    const streakNotices = ctx.notices.filter((n) => n.includes("message bus probe failed"));
    expect(streakNotices).toHaveLength(1);

    await h.fireTick();
    await h.fireTick();
    expect(deliverCalls).toHaveLength(3); // still failing open every tick
    expect(ctx.notices.filter((n) => n.includes("message bus probe failed"))).toHaveLength(1);

    // a marker-free parseable outcome resets the latch ⇒ the next failure notifies again
    probeResult = ok(fp(7, 7, 1, 2));
    deliverResult = { kind: "empty" };
    await h.fireTick();
    probeResult = { kind: "error", reason: "EACCES" };
    deliverResult = { kind: "empty", bus: { error: true } };
    await h.fireTick();
    expect(ctx.notices.filter((n) => n.includes("message bus probe failed"))).toHaveLength(2);
  });

  test("A12: a failure-marked timer spawn notifies once per streak with the tick-failed voice", async () => {
    deliverResult = { kind: "empty", bus: { error: true } };
    const h = await loadBusAdapter({ probe, deliver });
    const ctx = busCtx(dir);
    await h.start(ctx);

    await h.fireTick();
    await h.fireTick();
    const failed = ctx.notices.filter((n) => n.includes("message delivery tick failed"));
    expect(failed).toHaveLength(1);
  });

  // -----------------------------------------------------------------------
  // CR-S5 — the timer spawn's timeout is 30 s; the seams keep 5 s
  // -----------------------------------------------------------------------

  test("the timer path spawns with the 30s budget; the seam path keeps 5s", async () => {
    const h = await loadBusAdapter({ probe, deliver });
    await h.start(busCtx(dir));
    await h.fireTick();
    expect(deliverCalls[0]!.timeoutMs).toBe(30_000);

    probeResult = ok(fp(9, 9, 1, 2)); // a send moved MAX: the seam's probe says spawn
    deliverCalls.length = 0;
    await h.on.get("before_agent_start")!({}, headlessCtx(dir));
    expect(deliverCalls[0]!.timeoutMs).toBe(5_000);
  });

  // -----------------------------------------------------------------------
  // the seam decorator (C1's CR-N4a: the seams share every rule; C7: on under off)
  // -----------------------------------------------------------------------

  test("the seam decorator spawns on uncertainty and skips only on the sound silence", async () => {
    const h = await loadBusAdapter({ probe, deliver });
    await h.start(busCtx(dir));
    deliverResult = { kind: "empty" };

    // first seam: watermark null ⇒ spawn (and advance to fp(7,7) on the clean outcome)
    await h.on.get("before_agent_start")!({}, headlessCtx(dir));
    expect(deliverCalls).toHaveLength(1);

    // second seam, identical probe: the txn would return nothing ⇒ silent skip
    await h.on.get("before_agent_start")!({}, headlessCtx(dir));
    expect(deliverCalls).toHaveLength(1);

    // a send moves MAX ⇒ the next seam spawns again
    probeResult = ok(fp(8, 8, 1, 2));
    await h.on.get("turn_end")!({ toolResults: [{}] }, headlessCtx(dir));
    expect(deliverCalls).toHaveLength(2);
  });

  test("the seam decorator still gates under wake=off (C7) and fails open on probe errors", async () => {
    process.env.AI_BADGER_PI_BUS_WAKE = "off";
    const h = await loadBusAdapter({ probe, deliver });
    await h.start(busCtx(dir));
    deliverResult = { kind: "empty" };

    await h.on.get("before_agent_start")!({}, headlessCtx(dir));
    expect(deliverCalls).toHaveLength(1);
    await h.on.get("before_agent_start")!({}, headlessCtx(dir));
    expect(deliverCalls).toHaveLength(1); // gated under off too

    probeResult = { kind: "error", reason: "EACCES" };
    await h.on.get("before_agent_start")!({}, headlessCtx(dir));
    expect(deliverCalls).toHaveLength(2); // fail-open ⇒ today's behavior
  });

  test("PI_DELIVERY_EVENT_MAP gains no session_start entry — session_start is not a delivery event", async () => {
    const h = await loadBusAdapter({ probe, deliver });
    // session_start exists as a subscription (it arms the timer), but the router's event
    // map is pinned by tests/test_pi_hook_arm_coverage_contract.py from the bridge source;
    // here we pin the observable: session_start spawns nothing.
    deliverCalls.length = 0;
    await h.start(busCtx(dir));
    expect(deliverCalls).toHaveLength(0);
    expect(h.on.has("session_start")).toBe(true);
  });
});
