# ADR-0052 — The ai-raccoon-memory skill and its hooks leave the framework

**Date:** 2026-12-13
**Status:** Accepted (2026-12-13, 0.223.0)
**Author:** Rafał Araszkiewicz (Arasz) with Claude Code
**Supersedes:** ADR-0017, ADR-0031, ADR-0045

## Context

`ai-raccoon-memory` carried the memory skill and five hook behaviours: the memory-first gate, the
per-prompt memory context, the memory broker, and the retrieval grade. The memory server is now
`racmem`, and [racmem-integrations](https://github.com/Arasz/racmem-integrations) ships its skills
and prompt-time context for Claude Code, Codex and pi. Two copies of that behaviour load side by side.

## Decision

Remove the skill, `get-raw-text-search` (it reads the gate's captures), and every hook, adapter and test that exists only for it, on all harnesses. A
re-scaffold removes what earlier runs placed (ADR-0049).

The `ai-raccoon` MCP server entry, its instructions, the project id and the decision tools stay:
they configure the server, which this change does not touch.

## Consequences

- Nothing in ai-badger blocks text search before a memory search, or grades retrieval. racmem-integrations does not replace these two.
- Hermes and Copilot get no replacement for the skill from either project.
- The release is breaking: a scaffolded project needs a re-scaffold.
