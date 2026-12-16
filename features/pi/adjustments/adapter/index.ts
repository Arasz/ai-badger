/**
 * ai-badger hooks adapter for pi: runs the project's Claude-shaped PreToolUse gates before
 * every tool call and maps their decision back onto pi's `{ block, reason }` contract, and
 * runs the PostToolUse entries (marker recorders, reminders) after every
 * tool result — advisory only: their `additionalContext` is appended to the result and a
 * `systemMessage` from either arm is shown to the user. Both arms read the project's
 * `.ai-badger/hooks/hooks.json` at event time; both carry the same session id, because the
 * consulted marker a post arm records is looked up by the pre arm.
 *
 * Installed user-scope at `~/.pi/agent/extensions/ai-badger/index.ts`, never project-local:
 * `.pi/extensions/` is trust-gated, and pi's settings docs state that `-p`, `--mode json` and
 * `--mode rpc` ignore project resources without a saved trust decision — a project-local gate
 * would gate nothing in exactly the headless runs it is most needed for.
 */

import { spawn } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { Box, Text } from "@earendil-works/pi-tui";
import {
  AI_BADGER_CUSTOM_TYPE,
  commandsForTool,
  createAwayState,
  createDeliveryRouter,
  GATE_CONTEXT_MAX,
  hookLabel,
  parseDeliveryStdout,
  parseHookStdout,
  parsePostStdout,
  postCommandsForTool,
  postToolUseCommands,
  preToolUseCommands,
  resolve,
  resolvePost,
  resolveSessionId,
  toClaudeDeliveryPayload,
  toClaudePayload,
  toClaudePostPayload,
  takeGateContext,
  withPostContext,
  withPreContext,
  type ClaudeDeliveryPayload,
  type DeliveryOutcome,
  type GateOutcome,
  type HookCommand,
  type PostOutcome,
  splitMailCard,
} from "./hook-bridge.ts";
import {
  MAIL_GATE_TIMEOUT_MS,
  advanceAllowed,
  compactingActive,
  decideMail,
  decideTick,
  decisionFromChoice,
  gateChoices,
  isAckBatch,
  mailSummary,
  managerSessionId,
  pollSecsFromEnv,
  routeDecision,
  summarizeMailBatch,
  wakeEligibleMail,
  wakePolicyFromEnv,
  type BusFingerprint,
  type BusProbe,
  type BusTickState,
  type MailDecision,
  type MailRouting,
  type WakePolicy,
} from "./bus-prefilter.ts";
import { probeUserDb } from "./bus-store.ts";

const GATE_TIMEOUT_MS = 5000;
/** Timer spawns run off the turn's critical path (nothing gates on them), so their budget
 * is larger than the seam spawns' 5 s — which races the store's own busy_timeout + WAL
 * retries (CR-S5, architect R5). */
const BUS_SPAWN_TIMEOUT_MS = 30_000;
const HOOKS_CONFIG = [".ai-badger", "hooks", "hooks.json"];
const DELIVERY_SCRIPT = [".ai-badger", "hooks", "message_delivery_hook.py"];

/** A timer handle, typed minimally so tests can inject spies. `unref` keeps a live
 * session's poller from delaying pi's exit (pi exits via process.exit on every path). */
export interface BusTimerHandle {
  unref?: () => void;
}

/** The bus wiring's I/O port. Everything that can touch a clock, a database or a process
 * arrives through here, so bun suites inject fakes and never see the real user DB, the
 * real hook script, or the real event loop (CR-N5iii). */
export interface BusDeps {
  setInterval: (fn: () => unknown, ms: number) => BusTimerHandle;
  clearInterval: (handle: BusTimerHandle) => void;
  probeBus: (cwd: string) => Promise<BusProbe>;
  deliver: (payload: ClaudeDeliveryPayload, timeoutMs: number) => Promise<DeliveryOutcome>;
}

function realBusDeps(): BusDeps {
  return {
    setInterval: (fn, ms) => setInterval(fn as () => void, ms),
    clearInterval: (handle) => clearInterval(handle as unknown as Parameters<typeof clearInterval>[0]),
    probeBus: (cwd) => probeUserDb(process.env as Record<string, string | undefined>, cwd),
    deliver: (payload, timeoutMs) =>
      runDelivery(payload, { cwd: payload.cwd, signal: undefined }, timeoutMs),
  };
}

/** Projects already reported as having no hook config; absence is announced once, not per call. */
const absenceReported = new Set<string>();

type Gates = { pre: HookCommand[]; post: HookCommand[] } | { absent: string } | { broken: string };

function loadGates(cwd: string): Gates {
  const path = join(cwd, ...HOOKS_CONFIG);
  let raw: string;
  try {
    raw = readFileSync(path, "utf-8");
  } catch {
    return { absent: `${path} does not exist` };
  }
  try {
    const parsed = JSON.parse(raw);
    return { pre: preToolUseCommands(parsed), post: postToolUseCommands(parsed) };
  } catch (error) {
    return { broken: `${path} is not valid JSON (${String(error)})` };
  }
}

/** How long after a group kill the spawn settles anyway, if a descendant that left the
 * group still holds the pipes open. */
const KILL_GRACE_MS = 1000;

/** One hook process, settled: it exited with its full output, it never finished, or it
 * never started because the signal was already aborted (`cancelled` — no spawn, no
 * reportable failure). */
type HookRun =
  | { kind: "exited"; code: number | null; stdout: string; stderr: string }
  | { kind: "failed"; reason: string }
  | { kind: "cancelled" };

/** Run `file args` with the JSON payload on stdin, in its own process group. Settles on
 * `close`, once every stdio stream has drained — never on `exit`, when output may still be
 * buffered. On timeout or abort the whole group is killed, so a shell's forked grandchild
 * dies with it, and a grace timer settles if something still holds the pipes. */
function runHook(
  file: string,
  args: string[],
  payload: unknown,
  opts: { cwd: string; signal?: AbortSignal; timeoutMs: number; label: string },
): Promise<HookRun> {
  return new Promise((settle) => {
    let child: ReturnType<typeof spawn> | undefined;
    let done = false;
    let stopped: string | undefined;
    let timeoutTimer: ReturnType<typeof setTimeout> | undefined;
    let graceTimer: ReturnType<typeof setTimeout> | undefined;
    const finish = (run: HookRun) => {
      if (done) return;
      done = true;
      clearTimeout(timeoutTimer);
      clearTimeout(graceTimer);
      opts.signal?.removeEventListener("abort", onAbort);
      settle(run);
    };
    const stop = (reason: string) => {
      if (done || stopped !== undefined) return;
      stopped = reason;
      try {
        if (child?.pid !== undefined) process.kill(-child.pid, "SIGKILL");
      } catch {
        // the group is already gone
      }
      graceTimer = setTimeout(() => finish({ kind: "failed", reason }), KILL_GRACE_MS);
    };
    const onAbort = () => stop(`${opts.label} was aborted`);

    if (opts.signal?.aborted) {
      // Cancelled, not failed: no process ever spawned, so there is nothing to report.
      // An interrupted turn used to surface `label was aborted before it started` once
      // per matched hook; callers map this to their silent skip instead.
      finish({ kind: "cancelled" });
      return;
    }
    try {
      child = spawn(file, args, {
        cwd: opts.cwd,
        env: { ...process.env, CLAUDE_PROJECT_DIR: opts.cwd },
        detached: true,
        stdio: ["pipe", "pipe", "pipe"],
      });
    } catch (error) {
      finish({ kind: "failed", reason: `${opts.label} could not start (${String(error)})` });
      return;
    }
    timeoutTimer = setTimeout(() => stop(`${opts.label} was killed after ${opts.timeoutMs}ms`), opts.timeoutMs);
    opts.signal?.addEventListener("abort", onAbort, { once: true });

    let stdout = "";
    let stderr = "";
    child.stdout?.setEncoding("utf8");
    child.stderr?.setEncoding("utf8");
    child.stdout?.on("data", (chunk: string) => {
      stdout += chunk;
    });
    child.stderr?.on("data", (chunk: string) => {
      stderr += chunk;
    });
    child.on("error", (error) => {
      finish({ kind: "failed", reason: `${opts.label} failed (${String(error)})` });
    });
    child.on("close", (code, signal) => {
      if (stopped !== undefined) {
        finish({ kind: "failed", reason: stopped });
      } else if (signal) {
        finish({ kind: "failed", reason: `${opts.label} was killed by ${signal}` });
      } else {
        finish({ kind: "exited", code, stdout, stderr });
      }
    });

    // A hook that exits or is killed before reading stdin makes this write fail with EPIPE.
    // That is the hook's failure, already reported by the close handler, not a crash for pi.
    child.stdin?.on("error", () => {});
    try {
      child.stdin?.end(JSON.stringify(payload));
    } catch {
      // same case, thrown synchronously
    }
  });
}

/** A non-zero exit as a reportable reason, carrying the tail of stderr. */
function exitReason(label: string, run: { code: number | null; stderr: string }): string {
  return `${label} exited ${run.code}: ${run.stderr.trim().slice(-400) || "(no stderr)"}`;
}

/** Run one gate command, converting every failure mode into a reportable error outcome —
 * except a signal already aborted before the spawn, which is a silent `cancelled` (the
 * turn is dying; no process ran, nothing to report).
 * `timeoutMs` defaults to the 5 s gate budget. */
export async function runGate(
  command: string,
  payload: unknown,
  opts: { cwd?: string; signal?: AbortSignal; timeoutMs?: number } = {},
): Promise<GateOutcome> {
  const label = hookLabel(command);
  const run = await runHook("/bin/sh", ["-c", command], payload, {
    cwd: opts.cwd ?? process.cwd(),
    signal: opts.signal,
    timeoutMs: opts.timeoutMs ?? GATE_TIMEOUT_MS,
    label,
  });
  if (run.kind === "failed") return { kind: "error", reason: run.reason };
  if (run.kind === "cancelled") return { kind: "cancelled" };
  if (run.code !== 0) return { kind: "error", reason: exitReason(label, run) };
  const decision = parseHookStdout(run.stdout);
  if (decision === null) {
    return {
      kind: "error",
      reason: `${label} printed output that is not a hook decision: ${run.stdout.trim().slice(0, 200)}`,
    };
  }
  return { kind: "decision", ...decision };
}

/** Every gate outcome for one tool call, including "there are no gates here". */
async function gateOutcomes(
  event: { toolName: string; input: Record<string, unknown> },
  ctx: ExtensionContext,
): Promise<GateOutcome[]> {
  const gates = loadGates(ctx.cwd);
  if ("broken" in gates) return [{ kind: "error", reason: gates.broken }];
  if ("absent" in gates) {
    if (absenceReported.has(ctx.cwd)) return [];
    absenceReported.add(ctx.cwd);
    return [{ kind: "absent", reason: gates.absent }];
  }

  const payload = toClaudePayload(event, {
    cwd: ctx.cwd,
    sessionId: resolveSessionId(ctx, process.env),
  });
  const broken: string[] = [];
  const commands = commandsForTool(gates.pre, payload.tool_name, (reason) => broken.push(reason));
  const outcomes = await Promise.all(
    commands.map((command) => runGate(command, payload, { cwd: ctx.cwd, signal: ctx.signal })),
  );
  // A matcher that does not compile skips its command; that is reported like a gate error
  // rather than vanishing, so a typo'd shipped matcher cannot silently gate nothing.
  return [...broken.map((reason): GateOutcome => ({ kind: "error", reason })), ...outcomes];
}

/** Run one PostToolUse command, converting every failure mode into a reportable outcome.
 * Same spawn discipline as runGate; its stdout is read as advice, never as a decision. */
async function runPostHook(
  command: string,
  payload: unknown,
  opts: { cwd: string; signal?: AbortSignal },
): Promise<PostOutcome> {
  const label = hookLabel(command);
  const run = await runHook("/bin/sh", ["-c", command], payload, {
    ...opts,
    timeoutMs: GATE_TIMEOUT_MS,
    label,
  });
  if (run.kind === "failed") return { kind: "error", reason: run.reason };
  if (run.kind === "cancelled") return { kind: "cancelled" };
  if (run.code !== 0) return { kind: "error", reason: exitReason(label, run) };
  return { kind: "ok", ...parsePostStdout(run.stdout) };
}

/** Every post-hook outcome for one tool result. A missing hooks config stays silent here —
 * the pre arm already reports absence once per cwd, and post hooks are advisory. */
async function postHookOutcomes(
  event: { toolName: string; input?: Record<string, unknown>; content?: unknown },
  ctx: ExtensionContext,
): Promise<PostOutcome[]> {
  const gates = loadGates(ctx.cwd);
  if ("broken" in gates) return [{ kind: "error", reason: gates.broken }];
  if ("absent" in gates) return [];

  const payload = toClaudePostPayload(event, {
    cwd: ctx.cwd,
    sessionId: resolveSessionId(ctx, process.env),
  });
  const broken: string[] = [];
  const commands = postCommandsForTool(gates.post, payload.tool_name, (reason) =>
    broken.push(reason),
  );
  const outcomes = await Promise.all(
    commands.map((command) => runPostHook(command, payload, { cwd: ctx.cwd, signal: ctx.signal })),
  );
  return [...broken.map((reason): PostOutcome => ({ kind: "error", reason })), ...outcomes];
}

/** Run one delivery-script firing for the message bus. Mirrors runGate's spawn
 * discipline (env-redirected CLAUDE_PROJECT_DIR, timeout, stdin JSON) but never parses a
 * decision — the response is the mail document the bridge parses. A project without the
 * script is an UNWIRED project (Rule 7 scenario 2): silent no-op, never a notice, never
 * a spawn — the adapter is installed user-globally and most projects have no bus.
 * `timeoutMs` separates the two budgets: seam spawns gate a turn (5 s), timer spawns do
 * not (30 s, CR-S5). */
async function runDelivery(
  payload: ClaudeDeliveryPayload,
  ctx: { cwd: string; signal: AbortSignal | undefined },
  timeoutMs: number = GATE_TIMEOUT_MS,
): Promise<DeliveryOutcome> {
  const script = join(ctx.cwd, ...DELIVERY_SCRIPT);
  if (!existsSync(script)) return { kind: "empty" };
  const run = await runHook("python3", [script], payload, {
    cwd: ctx.cwd,
    signal: ctx.signal,
    timeoutMs,
    label: script,
  });
  if (run.kind === "failed") return { kind: "error", reason: run.reason };
  // A dead turn's delivery never ran: report it as an error so the watermark stays
  // stale and the next tick retries — never silently advance past undelivered mail.
  if (run.kind === "cancelled") {
    return { kind: "error", reason: `${script} was not started — the signal was already aborted` };
  }
  if (run.code !== 0) return { kind: "error", reason: exitReason(script, run) };
  return parseDeliveryStdout(run.stdout);
}

export default async function (pi: ExtensionAPI, busDeps: BusDeps = realBusDeps()) {
  /** The gate's model-side context, stashed per tool call until that call's result carries
   * it. A blocked call never gets a result, so nothing is stashed for it. */
  const gateContext = new Map<string, string[]>();
  // Away mode lives here because pi has no API letting one extension answer another's dialog:
  // the confirm this adapter raises can only be pre-empted by this adapter.
  const away = createAwayState(process.env);

  if (typeof pi?.on !== "function") {
    console.error(
      "ai-badger: pi.on is not a function — this pi build's extension API has moved; the hook gate is not installed.",
    );
    return;
  }

  // Mail card: the python delivery prints each mail as a JSON envelope string
  // and the wake path forwards it verbatim as message content. Without a
  // renderer pi shows `[ai-badger]` + the raw JSON in every session; with one
  // the envelope becomes head (sender short id + timestamp) + body, and plain
  // strings pass through like the message-bus-event card.
  if (typeof pi.registerMessageRenderer === "function") {
    pi.registerMessageRenderer(AI_BADGER_CUSTOM_TYPE, (message, options, theme) => {
      const content = (message as { content?: unknown } | null | undefined)?.content;
      const split = splitMailCard(content);
      if (!split) return undefined;
      const box = new Box(options.outputPad, 1, (line: string) => theme.bg("customMessageBg", line));
      const first = split.head ?? split.body.split("\n")[0] ?? "";
      const rest = split.head !== null ? split.body : split.body.split("\n").slice(1).join("\n");
      box.addChild(new Text([theme.fg("success", first), ...(rest !== "" ? [rest] : [])].join("\n"), 0, 0));
      return box;
    });
  } else {
    console.error(
      "ai-badger: pi.registerMessageRenderer is not a function — mail renders without its card.",
    );
  }

  const apiComplete = typeof pi.registerCommand === "function";
  let apiWarned = false;

  // -----------------------------------------------------------------------
  // Message-bus push state (plan aib-pi-message-bus-push-delivery P3). Per-session,
  // in-memory only — a lost watermark just means "probe once more". `busGeneration`
  // invalidates every in-flight timer callback at shutdown/rebind: a tick that resumes
  // after teardown must not touch the dead session's ctx (an uncaught stale-ctx throw
  // inside a timer callback is FATAL in pi — Lane A F7, measured).
  // -----------------------------------------------------------------------
  interface BusSessionState {
    tick: BusTickState;
    inFlight: boolean;
    /** `session_before_compact` timestamp; cleared by session_compact(_failed) and
     * agent_start, and expired by age (C11). */
    compactingAt: number | null;
    /** agent_start..agent_end hint; `ctx.isIdle()` is the wake-time authority (C11). */
    streaming: boolean;
    /** The timer path's notice latch: at most one failure line per failure streak. */
    failNotified: boolean;
  }
  interface BusSession {
    gen: number;
    state: BusSessionState;
    /** The manager's session id (C6) — may be "": nothing is addressable then. */
    sessionId: string;
    cwd: string;
    policy: WakePolicy;
    ctx: ExtensionContext;
  }

  const freshState = (): BusSessionState => ({
    tick: { lastClean: null, lastSpawnAt: null },
    inFlight: false,
    compactingAt: null,
    streaming: false,
    failNotified: false,
  });

  let busGeneration = 0;
  let busSession: BusSession | null = null;
  let busState: BusSessionState | null = null;
  let busTimer: BusTimerHandle | null = null;

  function notifyQuietly(ctx: ExtensionContext, line: string): void {
    try {
      ctx.ui.notify(line, "warning");
    } catch {
      // the UI may already be tearing down; the state change itself has fired either way
    }
  }

  /** At most one failure line per consecutive-failure streak (per D31's taxonomy): the
   * first failure notifies, continuations are silent, any marker-free parseable outcome
   * (timer or seam) resets the latch. */
  function notifyLatched(session: BusSession, line: string): void {
    if (session.state.failNotified) return;
    session.state.failNotified = true;
    notifyQuietly(session.ctx, line);
  }

  function failureReason(outcome: DeliveryOutcome): string {
    return outcome.kind === "error" ? outcome.reason : "the delivery reported a failure marker";
  }

  /** C11: `ctx.isIdle()` is the wake-time authority; the agent_start/agent_end flag is
   * only the fallback for a context that cannot answer. */
  function sessionIdle(session: BusSession): boolean {
    try {
      return session.ctx.isIdle();
    } catch {
      return !session.state.streaming;
    }
  }

  /** How to queue a card for the live session right now; no session counts as busy. */
  function queuedRouting(): MailRouting {
    return routeDecision("queue", busSession !== null && sessionIdle(busSession))!;
  }

  /** The decision gate: ask the user what to do with one delivered batch. The title carries
   * the batch's own excerpt, so the user decides on content they can read; it stays visible
   * for the whole dialog (the card is the only surface, and it never reaches the agent). No
   * UI, a throw, or an unanswered dialog all mean queue — an unanswered card never starts a
   * turn. */
  async function askMailDecision(session: BusSession, content: string): Promise<MailDecision> {
    const ctx = session.ctx as ExtensionContext & { hasUI?: boolean };
    const select = (ctx.ui as unknown as { select?: unknown } | undefined)?.select;
    if (ctx.hasUI === false || typeof select !== "function") return "queue";
    try {
      const choice = await (
        select as (title: string, choices: string[], opts?: { timeout?: number }) => Promise<string | undefined>
      ).call(ctx.ui, `ai-badger: ${summarizeMailBatch(content)}`, gateChoices(), { timeout: MAIL_GATE_TIMEOUT_MS });
      return decisionFromChoice(choice);
    } catch {
      // a torn-down UI or a stale ctx: the mail stays queued, never lost, never a turn
      return "queue";
    }
  }

  /** The shared spawn tail: run the delivery, then — and only then — advance the watermark
   * to the TICK-TIME fingerprint captured before the spawn (CR-M3, never a post-spawn
   * re-read) on a parseable outcome without the failure marker (CR-M1). A failure-marked,
   * errored or timed-out outcome leaves the watermark stale, so the next tick retries. */
  async function spawnAndSettle(
    payload: ClaudeDeliveryPayload,
    timeoutMs: number,
    state: BusSessionState,
    tickFingerprint: BusFingerprint | undefined,
  ): Promise<DeliveryOutcome> {
    state.inFlight = true;
    try {
      const outcome = await busDeps.deliver(payload, timeoutMs);
      if (advanceAllowed(outcome)) {
        if (tickFingerprint !== undefined) state.tick.lastClean = tickFingerprint;
        state.failNotified = false; // success — timer or seam — resets the notice latch
      }
      return outcome;
    } finally {
      state.inFlight = false;
    }
  }

  /** The seam decorator AROUND the delivery router's spawn closure: every seam spawn runs
   * the same prefilter the timer runs (C1's CR-N4a), so a provably-empty inbox skips the
   * python spawn entirely and every error fails OPEN to today's behavior. Gating is spawn
   * economy and is wake-policy-INDEPENDENT — under `off` the seams still prefilter (C7).
   * An in-flight spawn for the session makes a concurrent txn provably return nothing (the
   * store's exactly-once txn serializes; the loser reads the advanced cursor), so the
   * second spawn skips silently. */
  async function gatedDelivery(payload: ClaudeDeliveryPayload, timeoutMs: number): Promise<DeliveryOutcome> {
    const state = busState ?? (busState = freshState());
    if (state.inFlight) return { kind: "empty" };
    const probe = await busDeps.probeBus(payload.cwd);
    const decision = decideTick(state.tick, probe, Date.now());
    state.tick = decision.state;
    if (decision.action === "skip") return { kind: "empty" };
    return spawnAndSettle(payload, timeoutMs, state, decision.tickFingerprint);
  }

  /** Re-queue a batch the store already consumed when the session moved under the open
   * card (a `/reload` keeps the session id, so nothing re-reads those rows). Best effort:
   * a dead runtime still leaves the rows in the user DB, and the log names the failure. */
  async function requeueConsumed(content: string): Promise<void> {
    try {
      await pi.sendMessage(
        { customType: AI_BADGER_CUSTOM_TYPE, content, display: true },
        queuedRouting(),
      );
    } catch (error) {
      console.error(
        "ai-badger: mail consumed while the decision card was open could not be re-queued — read it from the user DB",
        error,
      );
    }
  }

  /** The batch whose card is open. A `/reload`, `/new` or quit during the dialog would
   * otherwise lose it: the store txn already consumed it and the old runtime's
   * `sendMessage` throws once the reload completes (pi 1.8.0 invalidates the runner).
   * session_shutdown therefore queues it while the runtime is still alive; a successful
   * route clears it, so nothing is delivered twice. */
  let pendingGate: { generation: number; content: string } | null = null;

  async function flushPendingGate(): Promise<void> {
    const pending = pendingGate;
    pendingGate = null;
    if (pending === null) return;
    try {
      await pi.sendMessage(
        { customType: AI_BADGER_CUSTOM_TYPE, content: pending.content, display: true },
        queuedRouting(),
      );
    } catch (error) {
      console.error(
        "ai-badger: mail consumed for an open decision card could not be queued at shutdown — read it with message-bus list",
        error,
      );
    }
  }

  /** One timer tick (C1 as amended). Full try/catch and a generation re-check after every
   * await: a stale callback must never throw out of the interval (F7) and never touch a
   * dead session. */
  async function busTick(session: BusSession): Promise<void> {
    try {
      if (busSession !== session || busGeneration !== session.gen) return;
      const state = session.state;
      if (compactingActive(Date.now(), state.compactingAt)) return; // C11: defer while compacting
      if (!session.sessionId) return; // nothing addressable — skip silently
      if (state.inFlight) return; // one spawn per session at a time; ticks are 2s, spawns 5–30s

      const probe = await busDeps.probeBus(session.cwd);
      if (busSession !== session || busGeneration !== session.gen) return;
      const decision = decideTick(state.tick, probe, Date.now());
      state.tick = decision.state;
      if (decision.action === "skip") return;

      if (probe.kind === "error") {
        notifyLatched(
          session,
          `ai-badger: message bus probe failed, delivery spawned anyway — ${probe.reason}`,
        );
      }

      const outcome = await spawnAndSettle(
        toClaudeDeliveryPayload("before_agent_start", { cwd: session.cwd, sessionId: session.sessionId }),
        BUS_SPAWN_TIMEOUT_MS,
        state,
        decision.tickFingerprint,
      );
      if (busSession !== session || busGeneration !== session.gen) {
        // The spawn consumed the batch before the rebind: re-queue it rather than swallow it.
        if (outcome.kind === "context" && advanceAllowed(outcome)) await requeueConsumed(outcome.content);
        return;
      }

      if (!advanceAllowed(outcome)) {
        // failure marker / error / timeout: the cursor may not have moved — the watermark
        // stays stale (the next tick retries) and the streak's first failure notifies.
        notifyLatched(session, `ai-badger: message delivery tick failed — ${failureReason(outcome)}`);
        return;
      }
      if (outcome.kind === "context") {
        // The decision gate (ADR 2026-12-08): acks are terminal and dropped; an idle,
        // eligible batch is offered to the user; everything else queues for the next
        // prompt. A busy session is never steered — mail does not pre-empt running work.
        const route = decideMail({
          ackOnly: isAckBatch(outcome.content),
          idle: sessionIdle(session),
          wakeEligible: wakeEligibleMail(mailSummary(outcome.bus), session.policy),
        });
        if (route === "discard") return;
        let decision: MailDecision = "queue";
        const gate = { generation: session.gen, content: outcome.content };
        if (route === "gate") {
          // Hold the tick while the dialog is open: a later tick must not stack a second
          // card behind this one (the seam decorator reads the same flag).
          pendingGate = gate;
          state.inFlight = true;
          try {
            decision = await askMailDecision(session, outcome.content);
          } finally {
            state.inFlight = false;
          }
          // A session replacement during the dialog leaves nothing to deliver to, and the
          // store txn already consumed the batch. An explicit discard still wins; anything
          // else is re-queued for the next prompt — unless session_shutdown already queued
          // it while the runtime was alive (it clears pendingGate), which is the only path
          // that works once a reload has invalidated this runner.
        }
        const routing = routeDecision(decision, sessionIdle(session));
        if (routing === null) {
          if (pendingGate === gate) pendingGate = null;
          return;
        }
        if (busSession !== session || busGeneration !== session.gen) {
          if (pendingGate === gate) {
            pendingGate = null;
            await requeueConsumed(outcome.content);
          }
          return;
        }
        if (pendingGate === gate) pendingGate = null;
        try {
          await pi.sendMessage(
            { customType: AI_BADGER_CUSTOM_TYPE, content: outcome.content, display: true },
            routing,
          );
        } catch (error) {
          // stale ctx: silent — the session is gone and a notice has no UI left (F7)
          if (!String(error).includes("stale")) {
            notifyLatched(session, `ai-badger: message wake failed — ${String(error)}`);
            // C3's compensation retry (ADR-0026 consume-then-lose residual): the txn already
            // consumed this mail, so a failed wake would lose it silently. One retry through
            // the append-without-turn path — no turn, no wake, rides the next prompt — and a
            // second failure stays at the single latched notice above. A stale-ctx throw does
            // not retry (nothing is left to deliver to).
            try {
              await pi.sendMessage(
                { customType: AI_BADGER_CUSTOM_TYPE, content: outcome.content, display: true },
                queuedRouting(),
              );
            } catch {
              // swallowed: the notice already fired; nothing else is recoverable here
            }
          }
        }
      }
    } catch {
      // never fatal: anything thrown inside a timer callback kills the process (F7)
    }
  }

  function disarmBus(): void {
    if (busTimer !== null) {
      try {
        busDeps.clearInterval(busTimer);
      } catch {
        // a spy or a dead loop must not block shutdown
      }
      busTimer = null;
    }
    busGeneration += 1;
    busSession = null;
    busState = null;
  }

  // Skills contribution (plan §1 M4, decision D2): UNGATED. pi honors
  // source-verified skillPaths in all modes (agent-session.js:1920-1941) and
  // derives the event from the session cwd (runner.js:935-947), so the handler
  // reads event.cwd and never the extension context — no ctx.cwd, no
  // isProjectTrusted(): the effective trust decision is installing this adapter
  // user-globally (ADR-0023's recorded asymmetry, calibrated by the pre-existing
  // hooks-shell-command channel, ADR-0022). Absent-safe: a project without
  // .ai-badger/skills contributes no paths and never throws.
  pi.on("resources_discover", (event) => {
    const skillsDir = join(event.cwd, ".ai-badger", "skills");
    if (!existsSync(skillsDir)) return { skillPaths: [] };
    // Contribute canonical skill entries, never the tree root: pi scans contributed
    // paths recursively, and the learned/ subtree is ai-badger's separate per-session
    // namespace reusing canonical skill names — contributing the root flattens both
    // into pi's flat name pool and warns one collision per duplicated name. Gateway
    // containers (e.g. dotnet-workload/) stay contributed so pi still discovers their
    // references/ members; only learned/ is excluded.
    let entries;
    try {
      entries = readdirSync(skillsDir, { withFileTypes: true });
    } catch {
      return { skillPaths: [skillsDir] }; // fail-open: today's behavior beats no skills
    }
    const paths = entries
      .filter((entry) => entry.isDirectory() && entry.name !== "learned")
      .map((entry) => join(skillsDir, entry.name));
    return { skillPaths: paths.length > 0 ? paths : [skillsDir] };
  });

  pi.on("tool_call", async (event, ctx) => {
    if (!apiWarned && !apiComplete) {
      apiWarned = true;
      ctx.ui.notify(
        "ai-badger: pi.registerCommand is missing — this pi build's extension API has moved; commands are unavailable.",
        "warning",
      );
    }

    const outcomes = await gateOutcomes(
      { toolName: event.toolName, input: event.input as Record<string, unknown> },
      ctx,
    );
    const resolution = resolve(outcomes, { armed: away.armed(), hasUI: ctx.hasUI });
    for (const notice of resolution.notices) ctx.ui.notify(notice, "warning");
    if (resolution.action === "block") {
      return { block: true, reason: resolution.reason ?? "blocked by an ai-badger hook gate" };
    }
    if (resolution.action === "confirm") {
      const approved = await ctx.ui.confirm(
        "ai-badger hook gate",
        resolution.reason ?? "Allow this tool call?",
      );
      if (!approved) return { block: true, reason: resolution.reason ?? "declined" };
    }

    // A pre-hook's context rides the tool result: the model reads it in the same turn, and the
    // user channel stays the user's.
    const callId = (event as { toolCallId?: string }).toolCallId;
    if (callId) {
      for (const context of resolution.context) {
        const stashed = gateContext.get(callId) ?? [];
        stashed.push(context);
        gateContext.set(callId, stashed);
      }
      while (gateContext.size > GATE_CONTEXT_MAX) {
        const oldest = gateContext.keys().next();
        if (oldest.done) break;
        gateContext.delete(oldest.value);
      }
    }
    return undefined;
  });

  pi.on("tool_result", async (event, ctx) => {
    const outcomes = await postHookOutcomes(
      {
        toolName: event.toolName,
        input: (event.input ?? {}) as Record<string, unknown>,
        content: (event as { content?: unknown }).content,
      },
      ctx,
    );
    const { notices, context } = resolvePost(outcomes);
    for (const notice of notices) ctx.ui.notify(notice, "warning");
    // The gate's context for this call (and for the calls nested under it) rides the tool
    // result: pi persists that message and sends it on every later call. A `context`-event
    // rewrite would reach one request and vanish.
    const pre = takeGateContext(gateContext, (event as { toolCallId?: string }).toolCallId);
    const withPre = withPreContext(event.content, pre);
    const content = withPostContext(withPre ?? event.content, context) ?? withPre;
    return content === undefined ? undefined : { content };
  });

  // Message-bus delivery (plan aib-user-db-message-bus §3 P6; start-spawn deferred per
  // D4/P4): the same Claude-shaped delivery script Claude and Copilot run, translated
  // through the bridge's router. There is no session_start delivery — a session that
  // never turns consumes nothing. before_agent_start injects through the result-message
  // seam; turn_end steers mail that arrived between LLM calls into the transcript;
  // session_shutdown is cursor cleanup.
  const deliveryCtx = (ctx: ExtensionContext) => ({
    cwd: ctx.cwd,
    sessionId: resolveSessionId(ctx, process.env),
  });
  // The router's spawn closure, decorated with the same prefilter the timer runs. The one
  // exception is the close event: cursor cleanup is NOT mail (its response is discarded),
  // so it stays ungated — the prefilter must never decide whether cleanup happens.
  const router = createDeliveryRouter((payload) =>
    payload.hook_event_name === "SessionEnd"
      ? busDeps.deliver(payload, GATE_TIMEOUT_MS)
      : gatedDelivery(payload, GATE_TIMEOUT_MS),
  );

  // Timer arm/disarm (F8's sanctioned lifecycle: defer background work to session_start,
  // clean it up in session_shutdown). Arming conditions, all three required: a delivery
  // script in this project (the silent-unwired rule — no timer, no probe, no spawn), a
  // mode with a persistent idle session (tui/rpc — print/json bind at stdin EOF, F7), and
  // a non-off wake policy (C7 keeps the seam decorator above ON under off). Rebinds
  // (/new, /resume, /fork, /clone re-fire session_start after session_shutdown, F10)
  // clear any prior timer and reset state: the first tick of a session always probes.
  pi.on("session_start", (_event, ctx) => {
    // The gate's counters are per session: a rebind (/new, /resume, /fork, /clone)
    // re-fires this handler, and the new session must not inherit the old one's numbers.
    if (busTimer !== null) {
      try {
        busDeps.clearInterval(busTimer);
      } catch {
        // same tolerance as disarmBus
      }
      busTimer = null;
    }
    busGeneration += 1;
    busState = freshState();

    const wake = wakePolicyFromEnv(process.env);
    if (wake.warn) notifyQuietly(ctx, wake.warn);
    const poll = pollSecsFromEnv(process.env);
    if (poll.warn) notifyQuietly(ctx, poll.warn);

    const session: BusSession = {
      gen: busGeneration,
      state: busState,
      sessionId: managerSessionId(ctx),
      cwd: ctx.cwd,
      policy: wake.policy,
      ctx,
    };
    busSession = session;

    if (
      wake.policy !== "off" &&
      (ctx.mode === "tui" || ctx.mode === "rpc") &&
      existsSync(join(ctx.cwd, ...DELIVERY_SCRIPT))
    ) {
      busTimer = busDeps.setInterval(() => busTick(session), poll.secs * 1000);
      busTimer.unref?.(); // an unref'd tick never delays pi's exit (F8)
    }
  });

  // The flag pairs are two boolean writes each — no I/O (C11/CR-S3). A missed clear cannot
  // wedge push: the compacting timestamp expires and agent_start clears it; the wake
  // routing consults ctx.isIdle() as the authority regardless.
  pi.on("session_before_compact", () => {
    if (busState) busState.compactingAt = Date.now();
  });
  pi.on("session_compact", () => {
    if (busState) busState.compactingAt = null;
  });
  pi.on("session_compact_failed", () => {
    if (busState) busState.compactingAt = null;
  });
  pi.on("agent_start", () => {
    if (!busState) return;
    busState.compactingAt = null; // a live agent run also clears a stuck compaction flag
    busState.streaming = true;
  });
  pi.on("agent_end", () => {
    if (busState) busState.streaming = false;
  });

  pi.on("before_agent_start", async (_event, ctx) => {
    // A user prompt is not mail's transport: in a UI session mail waits for the decision
    // gate (ADR 2026-12-08). Headless keeps the seam — no user, and losing mail is worse.
    if (ctx.hasUI !== false) return undefined;
    const { injection, notices } = await router.beforeAgentStart(deliveryCtx(ctx));
    for (const notice of notices) ctx.ui.notify(notice, "warning");
    return injection; // undefined = inject nothing this turn
  });

  // Mid-run mail rides pi's steering queue, which the loop drains right after turn_end:
  // the message is emitted, persisted and kept for every later call. The `context` event
  // cannot carry it — its result is a per-request copy, so consumed mail would reach one
  // call and vanish. A turn without tool results is the run's last: its mail stays in the
  // store for the timer's wake routing or the next run, so delivery never adds an LLM call.
  pi.on("turn_end", async (event, ctx) => {
    // In a UI session nothing steers: the tick queues new mail for the next prompt, so a
    // running turn is never pre-empted (ADR 2026-12-08). Headless keeps the steer.
    if (ctx.hasUI !== false) return undefined;
    if (event.toolResults.length === 0) return undefined;
    const { injection, notices } = await router.turnEnd(deliveryCtx(ctx));
    for (const notice of notices) ctx.ui.notify(notice, "warning");
    if (injection) pi.sendMessage(injection.message, { deliverAs: "steer" });
    return undefined;
  });

  pi.on("session_shutdown", async (_event, ctx) => {
    // An open decision card owns an already-consumed batch. Queue it NOW: after the reload
    // completes this runner's sendMessage throws, so this is the last live moment.
    await flushPendingGate();
    // Disarm + invalidate NEXT (before the router's cursor-cleanup spawn): an in-flight
    // tick's post-await checks then fail, and its sends are bounded (CR-N5i).
    disarmBus();
    const { notices } = await router.sessionShutdown(deliveryCtx(ctx));
    for (const notice of notices) {
      try {
        ctx.ui.notify(notice, "warning");
      } catch {
        // the UI may already be tearing down; the cleanup itself has fired either way
      }
    }
    return undefined;
  });

  if (!apiComplete) return;
  pi.registerCommand("away", {
    description: "Toggle ai-badger away mode: auto-approve hook gates that ask (never a deny)",
    handler: async (_args, ctx) => {
      const armed = away.toggle();
      ctx.ui.notify(
        armed
          ? "ai-badger away mode ON — an explicit 'ask' is auto-approved and notified; denials and gate errors are unaffected."
          : "ai-badger away mode OFF — an 'ask' prompts again.",
        "info",
      );
    },
  });
}
