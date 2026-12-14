/**
 * The message-bus push prefilter's PURE decision core (plan aib-pi-message-bus-push-delivery,
 * package P3; rulings C1 as amended by CR-M1/CR-M2/CR-M3, C3/C4, C7, C10, C11).
 *
 * Purity contract (the hook-bridge rule): no `node:*` imports, no I/O, nothing here can
 * touch a file, a database, or a process. Everything a decision needs arrives as injected
 * state — the tick fingerprint comes from bus-store.ts's probe, the clock comes in as a
 * `now` number, the wake summary comes from the parsed delivery stdout. That is what makes
 * the whole state machine unit-testable without a database, a stat call, or a python spawn.
 *
 * The invariants this module owns:
 *  - The tick SKIP is the narrowest gate in the adapter: exact MAX AND COUNT equality,
 *    file identity unchanged, a spawn younger than the 60 s staleness bound (CR-M2), on a
 *    probe that actually read the DB. ENOENT is the one other sound skip (QA-9: a read-only
 *    probe must not create the user DB). Every error ⇒ spawn (fail-open, D31).
 *  - The watermark advances only to the TICK-TIME fingerprint captured before the spawn
 *    (CR-M3 — never re-read post-spawn), only on a parseable outcome that does not carry
 *    the failure marker (CR-M1 — a fail-open `{}` from a broken store must read as "unknown",
 *    not "empty").
 *  - Wake routing consults the P2 summary (`aiBadgerBus`) per the owner matrix; a missing
 *    summary on a mail-bearing response is treated as addressed (C10 — old hook copies on
 *    un-refreshed projects wake on day one).
 */

import type { DeliveryBus, DeliveryOutcome } from "./hook-bridge.ts";

// ---------------------------------------------------------------------------
// env parsing (read once per session at arm time — the awayFromEnv discipline)
// ---------------------------------------------------------------------------

/** `AI_BADGER_PI_BUS_WAKE`: `off` never arms the timer, `addressed` (default) wakes on
 * 1:1/project mail, `all` additionally wakes on broadcasts. */
export type WakePolicy = "off" | "addressed" | "all";

export function wakePolicyFromEnv(
  env: Record<string, string | undefined>,
): { policy: WakePolicy; warn?: string } {
  const raw = env.AI_BADGER_PI_BUS_WAKE;
  if (raw === undefined || raw.trim() === "") return { policy: "addressed" };
  if (raw === "off" || raw === "addressed" || raw === "all") return { policy: raw };
  return {
    policy: "addressed",
    warn: `ai-badger: AI_BADGER_PI_BUS_WAKE='${raw.slice(0, 40)}' is not off|addressed|all — using 'addressed'.`,
  };
}

/** The floor any poll interval clamps up to: a faster tick cannot make delivery more
 *  timely (the store txn is the bottleneck) and turns every error path into a spawn storm. */
export const MIN_POLL_SECS = 0.5;

export function pollSecsFromEnv(
  env: Record<string, string | undefined>,
): { secs: number; warn?: string } {
  const raw = env.AI_BADGER_PI_BUS_POLL_SECS;
  if (raw === undefined || raw.trim() === "") return { secs: 2 };
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return {
      secs: 2,
      warn: `ai-badger: AI_BADGER_PI_BUS_POLL_SECS='${raw.slice(0, 40)}' is not a usable number — using 2s.`,
    };
  }
  if (parsed < MIN_POLL_SECS) {
    return {
      secs: MIN_POLL_SECS,
      warn: `ai-badger: AI_BADGER_PI_BUS_POLL_SECS='${raw.slice(0, 40)}' is under the 0.5s floor — clamped.`,
    };
  }
  return { secs: parsed };
}

// ---------------------------------------------------------------------------
// session identity (C6: the push path keys on the session manager's id only)
// ---------------------------------------------------------------------------

/**
 * The session id the push path keys on: `ctx.sessionManager.getSessionId()` with NO env
 * fallback. `PI_SESSION_ID` is injected only into shell-tool subprocesses and can carry a
 * DIFFERENT session's id inside the pi process (measured, pi API evidence F9) — keying the
 * watermark or the wake on it would deliver another session's mail. An empty return means
 * nothing is addressable: the timer skips silently.
 */
export function managerSessionId(
  ctx: { sessionManager?: { getSessionId?: () => string } },
  _env?: Record<string, string | undefined>,
): string {
  try {
    const id = ctx.sessionManager?.getSessionId?.();
    if (typeof id === "string" && id) return id;
  } catch {
    // fall through — an older build's session manager shape must not take down the tick
  }
  return "";
}

// ---------------------------------------------------------------------------
// the tick decision (C1 as amended)
// ---------------------------------------------------------------------------

/** The tick-time capture: one read of MAX(id)+COUNT(*) plus the DB file's stat identity. */
export interface BusFingerprint {
  maxId: number;
  count: number;
  dev: number;
  ino: number;
}

/** Per-session in-memory tick state. Nothing is persisted: process death, /new, /resume,
 *  /fork and /clone all lose it, and a lost watermark only means "probe once more". */
export interface BusTickState {
  /** Fingerprint at the last watermark advance; null = unknown (the first tick spawns). */
  lastClean: BusFingerprint | null;
  /** Epoch ms of the last spawn (any outcome) — the freshness half of the skip rule. */
  lastSpawnAt: number | null;
}

/** What one probe of the user DB observed. Every failure is data, never a throw — the
 * caller cannot forget to handle an error shape that never reaches it. */
export type BusProbe =
  | { kind: "ok"; fingerprint: BusFingerprint }
  | { kind: "missing" }
  | { kind: "error"; reason: string };

/** A skipped tick names its reason — the only observable difference between the two
 * sound silences (unchanged DB vs absent DB file). */
export type TickDecision =
  | { action: "skip"; reason: "unchanged-since-last-clean-probe" | "db-file-missing"; state: BusTickState }
  | { action: "spawn"; tickFingerprint?: BusFingerprint; state: BusTickState };

/** Exact-equality skips strand deliverable mail when deliverability changes without a new
 *  row (D7 project resolution is re-evaluated per read — CR-M2). A spawn older than this
 *  bound forces one re-probe: ~1 spawn/min/session at worst, against the per-LLM-call
 *  spawns the prefilter removes. */
export const MAX_SKIP_STALENESS_MS = 60_000;

/**
 * The tick decision over injected state (C1 as amended). Errors never skip; the only skips
 * are the two sound silences. A spawn decision carries the tick-time fingerprint the caller
 * may advance to LATER — only once the delivery outcome comes back parseable without the
 * failure marker. Nothing here re-reads anything after the spawn (CR-M3).
 */
export function decideTick(
  state: BusTickState,
  probe: BusProbe,
  now: number,
  stalenessMs: number = MAX_SKIP_STALENESS_MS,
): TickDecision {
  // ENOENT: no file ⇒ no rows. Skipping is sound AND keeps a read-only probe from
  // creating the user DB as a side effect on bus-less machines (QA-9). The fingerprint
  // is discarded: when a sender recreates the file, the first tick spawns.
  if (probe.kind === "missing") {
    return {
      action: "skip",
      reason: "db-file-missing",
      state: { lastClean: null, lastSpawnAt: state.lastSpawnAt },
    };
  }
  // Every other failure (stat error, sqlite error, node:sqlite unavailable) ⇒ spawn.
  // Fail-open is the sound direction: never silent when unsure (D31). No fingerprint is
  // captured, so this spawn can never advance the watermark.
  if (probe.kind === "error") {
    return { action: "spawn", state: { lastClean: state.lastClean, lastSpawnAt: now } };
  }

  const f = probe.fingerprint;
  const clean = state.lastClean;
  const unchanged =
    clean !== null &&
    f.maxId === clean.maxId &&
    f.count === clean.count &&
    f.dev === clean.dev &&
    f.ino === clean.ino;
  const fresh = state.lastSpawnAt !== null && now - state.lastSpawnAt < stalenessMs;
  if (unchanged && fresh) {
    return { action: "skip", reason: "unchanged-since-last-clean-probe", state };
  }
  // Spawn, and carry the tick-time capture. lastClean stays as-is here: it advances only
  // after the outcome comes back marker-free parseable. Any row committed after this read
  // has id > f.maxId, so a mail-bearing advance can never strand it (CR-M3).
  return { action: "spawn", tickFingerprint: f, state: { lastClean: state.lastClean, lastSpawnAt: now } };
}

// ---------------------------------------------------------------------------
// the watermark-advance rule (C1 as amended by CR-M1 + CR-M3)
// ---------------------------------------------------------------------------

/** The hook's fail-open net (C2b): on an internal failure the response is parseable JSON
 *  carrying `aiBadgerBus: {error: true}` with exit 0 — indistinguishable from a genuine
 *  empty inbox unless this marker is checked. The marker (or a non-parseable stdout) means
 *  the cursor may not have moved: the watermark must stay stale so the next tick retries. */
export function carriesFailureMarker(outcome: DeliveryOutcome): boolean {
  if (outcome.kind === "error") return true;
  return outcome.bus !== undefined && "error" in outcome.bus;
}

/** The watermark may advance only on a parseable outcome without the failure marker —
 *  clean-empty `{}`, mail with a summary, and mail without one (old hook copies). The
 *  advance VALUE is always the tick-time fingerprint captured before the spawn (CR-M3). */
export function advanceAllowed(outcome: DeliveryOutcome): boolean {
  return !carriesFailureMarker(outcome);
}

// ---------------------------------------------------------------------------
// wake routing from the P2 summary (C3, C4, C10, C11)
// ---------------------------------------------------------------------------

/** The delivered-batch counts the Python txn merged into `hookSpecificOutput.aiBadgerBus`. */
export interface MailSummary {
  addressed: number;
  broadcast: number;
}

/**
 * The summary the wake routing acts on. A mail-bearing response with NO summary is an old
 * hook copy on an un-refreshed project (C10): treat as addressed — fail-open toward the
 * wake, which never loses mail and makes push work machine-wide on day one. A failure
 * marker never reaches routing (the outcome is not injected), but stays total: zero counts.
 */
export function mailSummary(bus: DeliveryBus | undefined): MailSummary {
  if (bus !== undefined && "addressed" in bus) return bus;
  if (bus !== undefined && "error" in bus) return { addressed: 0, broadcast: 0 };
  return { addressed: 1, broadcast: 0 };
}

/**
 * The wake matrix is replaced by the decision gate (ADR 2026-12-08). The policy still
 * decides whether broadcast-only mail is eligible at all; addressed mail always is.
 */
export function wakeEligibleMail(mail: MailSummary, policy: WakePolicy): boolean {
  if (mail.addressed > 0) return true;
  return mail.broadcast > 0 && policy === "all";
}

// ---------------------------------------------------------------------------
// the decision gate: act / queue / discard (ADR 2026-12-08)
// ---------------------------------------------------------------------------

/** The ack prefix — the same `ack:` marker message-bus-core refuses to reply to. */
export const ACK_PREFIX = "ack:";

/** The dialog's three labels, in the order the user sees them. */
export const GATE_LABELS = ["act on it", "queue it", "discard it"] as const;

/** The decision behind each label (`GATE_LABELS[i]` ⇒ `GATE_DECISIONS[i]`). */
export const GATE_DECISIONS: readonly MailDecision[] = ["act", "queue", "discard"];

/** How long an unanswered card waits before it queues itself. */
export const MAIL_GATE_TIMEOUT_MS = 120_000;

/** What the user chose for one delivered batch. */
export type MailDecision = "act" | "queue" | "discard";

/** What the wiring does before it asks: gate the user, queue silently, or drop. */
export type MailRoute = "gate" | "queue" | "discard";

/** True when the body is an ack — terminal by protocol, never work. */
export function isAckContent(content: unknown): boolean {
  return typeof content === "string" && content.trimStart().toLowerCase().startsWith(ACK_PREFIX);
}

/** The `content` field of each delivered document, or null when the shape is not a doc set. */
function deliveredBodies(parsed: unknown): string[] | null {
  const docs = Array.isArray(parsed) ? parsed : [parsed];
  const bodies: string[] = [];
  for (const doc of docs) {
    if (doc === null || typeof doc !== "object") return null;
    const content = (doc as { content?: unknown }).content;
    if (typeof content !== "string") return null;
    bodies.push(content);
  }
  return bodies;
}

/**
 * True when every document in the delivered content is an ack. Accepts the three shapes
 * the delivery script has produced: one document, a JSON array of documents, and one
 * document per line. Anything unparseable or empty is NOT ack-only — it fails open to the
 * gate, because an unrecognised body must never be dropped silently.
 */
export function isAckBatch(content: unknown): boolean {
  if (typeof content !== "string") return false;
  const text = content.trim();
  if (text === "") return false;
  const candidates: unknown[] = [];
  try {
    candidates.push(JSON.parse(text));
  } catch {
    // not a single JSON value — a JSONL batch may still be one
  }
  const lines = text.split("\n").filter((line) => line.trim() !== "");
  if (lines.length > 1) {
    try {
      candidates.push(lines.map((line) => JSON.parse(line)));
    } catch {
      // a line that is not JSON leaves only the single-value candidate
    }
  }
  for (const candidate of candidates) {
    const bodies = deliveredBodies(candidate);
    if (bodies !== null && bodies.length > 0 && bodies.every(isAckContent)) return true;
  }
  return false;
}

/**
 * One-line human summary of a delivered batch, for the decision dialog's title. The user
 * must see WHAT they are deciding about: without this the card offers act / queue /
 * discard for a batch they cannot read. User-only (a dialog title), never agent context.
 */
export function summarizeMailBatch(content: unknown, cap = 120): string {
  const text = typeof content === "string" ? content.trim() : "";
  let bodies: string[] = [];
  if (text !== "") {
    try {
      bodies = deliveredBodies(JSON.parse(text)) ?? [];
    } catch {
      bodies = [];
    }
    if (bodies.length === 0 && text.split("\n").every((line) => line.trim() === "" || line.trim().startsWith("{"))) {
      try {
        bodies = deliveredBodies(text.split("\n").filter((line) => line.trim() !== "").map((line) => JSON.parse(line))) ?? [];
      } catch {
        bodies = [];
      }
    }
  }
  if (bodies.length === 0) return "1 new message";
  const first = bodies[0]!.replace(/\s+/g, " ").trim();
  const excerpt = first.length > cap ? `${first.slice(0, cap)}…` : first;
  const label = bodies.length === 1 ? "1 new message" : `${bodies.length} new messages`;
  const more = bodies.length > 1 ? ` (+${bodies.length - 1} more)` : "";
  return `${label} — \u201c${excerpt}\u201d${more}`;
}

/**
 * The route for one delivered batch, before any UI: acks are dropped, an idle eligible
 * batch is offered to the user, everything else queues for the next prompt. A busy session
 * is never steered — mail does not take priority over running work.
 */
export function decideMail(input: { ackOnly: boolean; idle: boolean; wakeEligible: boolean }): MailRoute {
  if (input.ackOnly) return "discard";
  if (input.idle && input.wakeEligible) return "gate";
  return "queue";
}

/** The pi send options for one decision; `discard` sends nothing at all. */
export interface MailRouting {
  deliverAs: "followUp" | "nextTurn";
  triggerTurn: boolean;
}

/** act starts a turn, queue waits for the next prompt, discard returns null. */
export function routeDecision(decision: MailDecision, idle = false): MailRouting | null {
  if (decision === "act") return { deliverAs: "followUp", triggerTurn: true };
  // Idle: append to the session now. Busy: pi would hand an appended card to the running
  // turn, so it waits (in memory) for the next prompt.
  if (decision === "queue") return { deliverAs: idle ? "followUp" : "nextTurn", triggerTurn: false };
  return null;
}

/** The labels the dialog offers, in order. */
export function gateChoices(): string[] {
  return [...GATE_LABELS];
}

/** The decision behind a dialog answer; an unanswered or unknown answer queues. */
export function decisionFromChoice(choice: string | undefined | null): MailDecision {
  const index = choice === undefined || choice === null ? -1 : GATE_LABELS.indexOf(choice as (typeof GATE_LABELS)[number]);
  return index >= 0 ? GATE_DECISIONS[index]! : "queue";
}

// ---------------------------------------------------------------------------
// the compaction flag's age half (C11: timestamped, expires, cleared by agent_start)
// ---------------------------------------------------------------------------

/** A stuck compacting flag must not defer ticks forever (CR-S3): the timestamp expires. */
export const COMPACT_FLAG_TTL_MS = 10 * 60_000;

/** True while a `session_before_compact` timestamp is still young enough to defer ticks.
 *  The clearing half (session_compact / session_compact_failed / agent_start) lives in the
 *  wiring; this is the passive expiry that bounds a missed clear. */
export function compactingActive(now: number, flagAt: number | null): boolean {
  return flagAt !== null && now - flagAt < COMPACT_FLAG_TTL_MS;
}
