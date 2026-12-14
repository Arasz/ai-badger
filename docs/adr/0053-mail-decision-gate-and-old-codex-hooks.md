# ADR-0053 — Bus mail waits for the user in pi; old Codex hooks of removed skills are dropped

**Date:** 2026-12-14
**Status:** Accepted (2026-12-14, 0.224.0)
**Author:** Rafał Araszkiewicz (Arasz) with Claude Code

## Context

Three faults remained after 0.223.0.

- **pi bus mail started agent runs by itself.** pi-badger-integration measured 935 mail wakes in one
  project across 13 sessions; 476 were pure acks. Mail also steered into running turns. The fix
  (act / queue / discard) is decided in pi-badger-integration's ADR 2026-12-08 and merged there,
  but the adapter copy in this repo never received it.
- **Some `.codex/hooks.json` files hold Claude-shaped hooks.** The Codex adjuster removes only
  handlers it wrote (`env AI_BADGER_CODEX_HOOK=1 …`). Handlers for removed skills stayed and
  printed "hook skipped" on each tool call.
- **The Codex plugin manifest stayed at 0.204.1** while the content moved, so `codex plugin list`
  reported the wrong version.

## Decision

1. Vendor the adapter with the mail decision gate. The design record stays in
   pi-badger-integration, which owns the adapter source. In an idle session, queued mail is
   appended to the session (`followUp`, no turn). A busy session uses `nextTurn`, because an
   appended card joins the running turn.
2. The Codex adjuster applies the rule the Claude side already uses (`hook_wiring.drop_retired`):
   drop a hook whose skill has no catalog source and whose script is gone. Claude-shaped hooks of
   skills that still exist are left alone.
3. `tooling/version_sync.py` stamps and checks `.codex-plugin/plugin.json` with the other manifests.

## Consequences

- **Breaking (pi):** an idle session no longer starts a turn for new mail without a choice from the
  user, and a busy session is never steered. Unattended UI sessions queue the mail. Headless runs
  keep the earlier delivery.
- A re-scaffold cleans old Codex hooks. Codex can ask for a new `/hooks` review.
- Open: pi holds `nextTurn` cards, and all cards before the first prompt, in memory only. `/new`
  or quit then loses mail the store already marked read.
- Open: old Claude-shaped hooks of skills that still exist can duplicate the native Codex hooks.
