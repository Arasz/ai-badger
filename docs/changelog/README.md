<!-- Managed by ai-badger. Source of truth: tooling/changelog_index.py. Regenerate with: python3 tooling/changelog_index.py -->

# Changelog

All notable changes to the ai-badger framework are documented here.

Format: one file per release under `docs/changelog/<version>-<slug>.md`, named after
the version it went out at. Each file carries:
- A `# <version> — <title>` heading
- A classification: **Major** (breaking), **Minor** (additive), or **Patch** (fixes)
- The date and headline changes
- Sections for new features, changes, fixes, and upgrade notes where relevant

When cutting a release:
1. Add `docs/changelog/<version>-<slug>.md`
2. Run `python3 tooling/changelog_index.py` to regenerate the index table below
3. Commit both files together with the `VERSION` bump

<!-- changelog-index:start -->
| Version | Entry |
|---|---|
| 0.224.1 | [PyYAML, pytest-xdist and CodeQL updates](0.224.1-dependency-bumps.md) |
| 0.224.0 | [pi mail waits for you; old Codex hooks and version label fixed](0.224.0-pi-mail-gate-and-codex-cleanup.md) |
| 0.223.0 | [the ai-raccoon-memory skill and its hooks are removed](0.223.0-remove-ai-raccoon-memory.md) |
| 0.222.1 | [0.222.1: planner depth limit no longer depends on the Python version](0.222.1-local-test-failures.md) |
| 0.222.0 | [the memory server's command is `racmem`](0.222.0-racmem-command.md) |
| 0.221.4 | [link to the ai-raccoon-integrations repo](0.221.4-ai-raccoon-integrations-link.md) |
| 0.221.3 | [dependency bumps: pydantic 2.14.4, pylint 4.1.5, pi 1.8.0, action pins](0.221.3-dependency-bumps.md) |
| 0.221.2 | [a guide to the review-flow skill](0.221.2-review-flow-guide.md) |
| 0.221.1 | [review-flow reads and writes UTF-8 on any locale](0.221.1-review-flow-utf8-child-output.md) |
| 0.221.0 | [review-flow: a coordinator-driven code review with a typed flow model](0.221.0-review-flow.md) |
| 0.220.3 | [a declined MCP server loses its instructions section; ai-badger drops its own Hermes stack](0.220.3-declined-mcp-server-drops-its-doc-section.md) |
| 0.220.2 | [den-refresh's skill-usage window reads real timestamps](0.220.2-skill-usage-window-reads-real-timestamps.md) |
| 0.220.1 | [run-manual-checklist: facts ignore Git overrides, runs are never replaced](0.220.1-checklist-fact-env-and-exclusive-runs.md) |
| 0.220.0 | [The manual checklist is generic; each project owns its checks](0.220.0-generic-manual-checklist.md) |
| 0.219.0 | [A re-scaffold removes what ai-badger wrote for a retired catalog entry](0.219.0-scaffold-prunes-retired-catalog-entries.md) |
| 0.218.1 | [ai-raccoon scaffold hygiene](0.218.1-ai-raccoon-scaffold-hygiene.md) |
| 0.218.0 | [ai-raccoon decision records replace Semantica](0.218.0-ai-raccoon-decision-records.md) |
| 0.217.4 | [dependency bumps: pydantic 2.14.3, pytest 9.2, codeql-action 4.39.3](0.217.4-dependency-bumps.md) |
| 0.217.3 | [the ai-raccoon MCP section fits its line budget again](0.217.3-ai-raccoon-mcp-section-line-budget.md) |
| 0.217.2 | [decision recording in the ai-raccoon checklist and its CLI fallback](0.217.2-ai-raccoon-checklist-decision-items.md) |
| 0.217.1 | [limited-mode check-in works on Windows](0.217.1-limited-mode-windows-checkin.md) |
| 0.217.0 | [agents write to the user in Simplified Technical English](0.217.0-simplified-technical-english.md) |
| 0.216.0 | [change: the smallest lane, still planned, tested and reviewed](0.216.0-change-skill.md) |
| 0.215.0 | [decisions are recorded before they are built, in the project's own format](0.215.0-decision-record.md) |
| 0.214.0 | [the framework speaks the ai-raccoon 2.0.0 tool names](0.214.0-ai-raccoon-2.0.0-tool-names.md) |
| 0.213.0 | [ai-raccoon 2.0.0 MCP tool rename](0.213.0-ai-raccoon-2.0.0-rename.md) · [rtk is out of ai-badger](0.213.0-remove-rtk.md) |
| 0.212.1 | [The memory gate's footer share is a percentage again](0.212.1-memory-gate-footer-share-percent.md) |
| 0.212.0 | [The map pins only the ids the key may route](0.212.0-the-map-pins-only-routable-ids.md) |
| 0.211.1 | [The memory gate's footer status counts every search](0.211.1-memory-gate-footer-status-searches.md) |
| 0.211.0 | [instruction-only scaffolds for limited environments](0.211.0-limited-env-instruction-only.md) |
| 0.210.3 | [The memory gate's footer status, counted right](0.210.3-memory-gate-footer-share.md) |
| 0.210.2 | [The memory gate's footer status](0.210.2-memory-gate-footer-status.md) |
| 0.210.1 | [A nested call's memory result reaches the model again](0.210.1-nested-call-memory-result.md) |
| 0.210.0 | [The memory context never feeds itself](0.210.0-memory-context-never-feeds-itself.md) |
| 0.209.0 | [A project's own scope decision for an MCP server](0.209.0-project-scope-decision-for-an-mcp-server.md) |
| 0.208.1 | [The raw text-search capture stops losing its result](0.208.1-raw-text-search-capture-defects.md) |
| 0.208.0 | [the model map, and a group that means what it says](0.208.0-the-model-map.md) |
| 0.207.4 | [A collection can be initialized from the parent side](0.207.4-parent-side-collection-initialization.md) |
| 0.207.3 | [the memory-first gate goes quiet: the memory result is the agent's, not the user's](0.207.3-quiet-memory-first-gate.md) |
| 0.207.2 | [the shared parent scope, reviewed](0.207.2-shared-parent-scope-review-fixes.md) |
| 0.207.1 | [the pi read gate is withdrawn: text search is the subject](0.207.1-pi-read-gate-withdrawn.md) |
| 0.207.0 | [Shared parent scopes](0.207.0-shared-parent-scopes.md) |
| 0.206.0 | [the memory-first gate reaches pi's read tool](0.206.0-pi-memory-first-read-gate.md) |
| 0.205.2 | [Memory-first JSONL pattern handoff](0.205.2-memory-first-jsonl-pattern-payload.md) |
| 0.205.1 | [Safe raw grep capture](0.205.1-safe-raw-grep-capture.md) |
| 0.205.0 | [host-only MCP servers get real tags and intents](0.205.0-host-only-servers-get-real-intents.md) |
| 0.204.1 | [native Codex auto-wm approvals](0.204.1-codex-auto-wm-approvals.md) |
| 0.204.0 | [Async raw grep capture](0.204.0-async-raw-grep-capture.md) |
| 0.203.0 | [Codex user scope and marketplaces](0.203.0-codex-user-scope-and-marketplaces.md) |
| 0.202.0 | [one memory proxy per session, not one per search](0.202.0-memory-broker-per-session-proxy.md) |
| 0.201.0 | [`mcp-index --discover` reads tool names from Claude Code's init event](0.201.0-discover-reads-claude-code-init.md) |
| 0.200.2 | [semantica catalog covers the tools 0.6.8 serves](0.200.2-semantica-catalog-current-tools.md) |
| 0.200.1 | [`--discover` finds claude.ai-synced plugins; ai-raccoon and semantica catalogs refreshed](0.200.1-synced-plugins-and-catalog-refresh.md) |
| 0.200.0 | [`mcp-index --discover` asks servers for their tools without hermes](0.200.0-stdlib-mcp-client-discovery.md) |
| 0.199.0 | [the /task skill no longer probes for usage limits](0.199.0-remove-usage-limit-probe.md) |
| 0.198.0 | [the user-scope rtk guard hook no longer depends on the checkout](0.198.0-rtk-user-hook.md) |
| 0.197.1 | [scaffolded `$schema` paths resolve; `open_pr.py` resumes a failed run](0.197.1-schema-paths-and-open-pr-resume.md) |
| 0.197.0 | [0.197.0: an rtk guard hook keeps Claude and Codex rules on the original command](0.197.0-rtk-guard-hook.md) |
| 0.196.1 | [manual checklist: drop the chmod 000 decoy from the watch catch-up item](0.196.1-manual-checklist-chmod-decoy.md) |
| 0.196.0 | [memory-first gate: each grep pattern is memory-searched first](0.196.0-grep-memory-checked-gate.md) |
| 0.195.1 | [0.195.1: rtk is propose-only for Claude and Codex](0.195.1-rtk-claude-propose.md) |
| 0.195.0 | [task-graph: clear argument errors, tolerated runtime fields](0.195.0-task-graph-actionable-validation-errors.md) |
| 0.194.0 | [0.194.0: rtk ships as the first `tools` feature](0.194.0-rtk-tools-feature.md) |
| 0.193.0 | [limited mode for machines where hooks are disabled](0.193.0-limited-mode-without-hooks.md) |
| 0.192.0 | [the prompt prefix stays byte-stable](0.192.0-prompt-cache-stable-prefix.md) |
| 0.191.2 | [task-graph launch reuses the outer uv](0.191.2-task-graph-launch-reuses-outer-uv.md) |
| 0.191.1 | [pi test harness and two workflow actions refreshed](0.191.1-pi-harness-and-action-refresh.md) |
| 0.191.0 | [0.191.0: Compact agent instruction files](0.191.0-compact-agent-instruction-files.md) |
| 0.190.0 | [0.190.0: Codex harness support](0.190.0-codex-harness-support.md) |
| 0.189.4 | [CodeQL, setup-node and pylint toolchain bumps](0.189.4-dependency-bumps.md) |
| 0.189.3 | [task-graph MCP server survives a non-UTF-8 console](0.189.3-task-graph-utf8-stdout.md) |
| 0.189.2 | [task tracker runs on Windows again](0.189.2-windows-task-tracker-fcntl.md) |
| 0.189.1 | [vendored adapter comment sync](0.189.1-vendored-adapter-hook-bridge-comment-sync.md) |
| 0.189.0 | [pi native provider/model IDs](0.189.0-pi-native-provider-model-ids.md) |
| 0.188.0 | [ai-badger reuses or registers its project id with ai-raccoon](0.188.0-project-id-registered-with-ai-raccoon.md) |
| 0.187.7 | [task-graph launches on every OS](0.187.7-task-graph-launches-on-every-os.md) |
| 0.187.6 | [AiRaccoon checklist checks the long-query keyword cap](0.187.6-checklist-long-query-item.md) |
| 0.187.5 | [task-graph starts from any subdirectory](0.187.5-task-graph-root-finding-launch.md) |
| 0.187.4 | [task-graph starts in Claude Code again](0.187.4-task-graph-relative-launch.md) |
| 0.187.3 | [the rendered HERMES.md fits the agent-doc budget again](0.187.3-hermes-doc-fits-budget.md) |
| 0.187.2 | [the MCP recommender and the fixture harvest skip harness-injected turns too](0.187.2-injected-turn-predicate-shared.md) |
| 0.187.1 | [the memory hook no longer treats harness-injected turns as prompts](0.187.1-memory-hook-skips-injected-turns.md) |
| 0.187.0 | [opted-in egress goes through the corporate `HTTPS_PROXY`](0.187.0-egress-https-proxy-tunnel.md) |
| 0.186.0 | [a locked project can allow named hosts; plaintext and mismatched project ids are refused](0.186.0-egress-allowlist-project-binding.md) |
| 0.185.0 | [third-party egress is opt-in, and a project can lock it](0.185.0-local-only-data-policy.md) |
| 0.184.1 | [the home-form dead entry cannot hide behind a hand-edit note](0.184.1-pi-unavailable-home-form-candidates.md) |
| 0.184.0 | [the scaffold writes pi's native `.pi/mcp.json`, union-merged; `.mcp.json` is Claude's and Copilot's again](0.184.0-scaffold-pi-native-mcp-config.md) |
| 0.183.0 | [the pi MCP migration gate keys on native pi capability](0.183.0-native-capability-mcp-gate.md) |
| 0.182.1 | [the pi MCP instruction catches up with pi's built-in MCP](0.182.1-pi-mcp-instruction-catches-native-mcp.md) |
| 0.182.0 | [a project's keep region survives in instruction, invariant and persona files](0.182.0-instruction-keep-regions-survive.md) |
| 0.181.0 | [persona `model:` pins become optional: route by level only](0.181.0-persona-model-pins-become-optional.md) |
| 0.180.0 | [`.mcp.json` carries the launch every configured reader can start](0.180.0-mcp-json-launches-for-pi-too.md) |
| 0.179.0 | [task-decomposition plans on a graph, with the task-graph MCP server](0.179.0-task-decomposition-graph.md) |
| 0.178.0 | [per-prompt memory context, wired through the ai-raccoon proxy](0.178.0-per-prompt-memory-context.md) |
| 0.177.3 | [AiRaccoon checklist items that go red on the defects they cover](0.177.3-raccoon-checklist-defect-items.md) |
| 0.177.2 | [the Hermes plugin's two counters stop losing updates](0.177.2-hermes-atomic-updates.md) |
| 0.177.1 | [five skill-script correctness fixes, and MCP content-block shapes for two hooks](0.177.1-skill-script-correctness-fixes.md) |
| 0.177.0 | [welcome-ai-badger scaffold writes that do not clobber](0.177.0-welcome-scaffold-writes-that-do-not-clobber.md) |
| 0.176.2 | [no second skill inventory to drift](0.176.2-skill-inventory-drift.md) |
| 0.176.1 | [candidate stacks are tracked-and-present; archify exemptions need a vendor marker](0.176.1-candidate-stacks-and-archify-exemption.md) |
| 0.176.0 | [test-run economy: real persistence, real classification, counted failures](0.176.0-test-run-economy-fixes-and-failure-arm.md) |
| 0.175.5 | [mcp-index: reappeared tools, honest folding, honest counts, honest errors](0.175.5-mcp-index-tools-that-come-back.md) |
| 0.175.4 | [lint lane closes three blind spots](0.175.4-lint-lane-closes-three-blind-spots.md) |
| 0.175.3 | [task-tracker: usage, cron marker, session conflict and worktree fixes](0.175.3-task-tracker-session-cron-worktree-fixes.md) |
| 0.175.2 | [the tokenizer's suffix fold unifies singular/plural and base/past tense](0.175.2-tokenizer-fold-unifies-singular-plural-and-past-tense.md) |
| 0.175.1 | [one shell parser for every guard](0.175.1-one-shell-parser-for-every-guard.md) |
| 0.175.0 | [grounded feedback reaches Claude's PostToolUseFailure](0.175.0-grounded-feedback-post-tool-use-failure.md) |
| 0.174.1 | [Store fixes: test_economy table, D7 landing, audit doctor, torn legacy files](0.174.1-store-audit-db-d7-landing-and-torn-legacy-files.md) |
| 0.174.0 | [pi adapter: bounded hook spawns, hook advice that persists, Claude's matcher rules](0.174.0-pi-adapter-hooks-behave-like-claude.md) |
| 0.173.2 | [exclusion resolution and engine robustness](0.173.2-exclusion-resolution-and-engine-robustness.md) |
| 0.173.1 | [SessionEnd stops deleting the bus cursor, plugin-server tags stop showing empty](0.173.1-session-end-stops-deleting-the-bus-cursor.md) |
| 0.173.0 | [Copilot agents: documented tool aliases and ownership](0.173.0-copilot-agents-tool-aliases-and-ownership.md) |
| 0.172.16 | [den-refresh's backup stays out of git](0.172.16-den-refresh-backup-stays-out-of-git.md) |
| 0.172.15 | [open_pr scans what it stages; red_proof checks a journal before restoring](0.172.15-outbound-staging-and-journal-restore.md) |
| 0.172.14 | [the commit-reminder report fails closed, the hook stays fail-open](0.172.14-commit-reminder-fails-closed.md) |
| 0.172.13 | [release tooling agrees on what ships](0.172.13-release-tooling-agrees-on-what-ships.md) |
| 0.172.12 | [codeql-action 4.38.1](0.172.12-codeql-action-4381.md) |
| 0.172.11 | [status-report matches a plan only on the whole task id](0.172.11-status-report-plan-matching.md) |
| 0.172.10 | [dependency bumps: mutmut 3.8.0, codeql-action 4.38.0, semantica 0.6.8](0.172.10-dependency-bumps.md) |
| 0.172.9 | [pi bus mail consumed mid-run persists and stays on every later call](0.172.9-pi-mail-persists.md) |
| 0.172.8 | [usage-limit resume only reaches tracked sessions that have stopped](0.172.8-limit-resume-only-tracked-sessions.md) |
| 0.172.7 | [the away-mode gate never auto-approves what it promised not to](0.172.7-awm-gate-never-auto-approves-destructive.md) |
| 0.172.6 | [MCP hook matchers fire on the real tool names](0.172.6-mcp-hook-matchers-fire.md) |
| 0.172.5 | [the consumer journey deletes only its own scratch](0.172.5-consumer-journey-deletes-only-its-own-scratch.md) |
| 0.172.1 | [registry evidence erratum: the demoted twin, and what `registryVersion` tracks](0.172.1-registry-evidence-erratum.md) |
| 0.172.0 | [medium tier prefers deepseek-v4.1-flash](0.172.0-medium-tier-prefers-deepseek-v41-flash.md) |
| 0.171.0 | [archify: vendored diagram skill, archify-first with a Mermaid fallback](0.171.0-archify-diagram-skill.md) |
| 0.170.0 | [the sqlite pair stays opt-in](0.170.0-sqlite-skills-stay-opt-in.md) |
| 0.169.0 | [the whole catalog ships by default](0.169.0-whole-catalog-ships-by-default.md) |
| 0.168.0 | [high tier prefers deepseek-v4.1-flash](0.168.0-high-tier-prefers-deepseek-v41-flash.md) |
| 0.167.1 | [model-groups registry stamps ride the release lineage](0.167.1-model-groups-frameworkversion-stamps.md) |
| 0.167.0 | [quick-task skill: the branch+PR fast lane with auto-merge](0.167.0-quick-task-branch-pr-shape.md) |
| 0.166.0 | [qa skill: grounded question-and-answer sessions with a saved summary](0.166.0-qa-question-answer-skill.md) |
| 0.165.1 | [dependency bumps: pylint 4.0.8, semantica 0.6.7](0.165.1-dependency-bumps.md) |
| 0.165.0 | [Model-groups registry: level→model pins with a validated seed (PKG-1)](0.165.0-model-groups-registry.md) |
| 0.164.0 | [pi adapter renders bus mail as a card, not raw JSON](0.164.0-pi-adapter-mail-card.md) |
| 0.163.1 | [pi skills discovery skips the learned/ subtree](0.163.1-pi-skills-skip-learned.md) |
| 0.163.0 | [pi-native message-bus transport: the message skills use the extension, not the subprocess](0.163.0-pi-native-message-bus-transport.md) |
| 0.162.2 | [status-report: fix tracker_lib import off-by-one](0.162.2-status-report-tracker-lib-import.md) |
| 0.162.1 | [ai-raccoon-memory: search-quality surface follow-through (sessionId, kind, rank)](0.162.1-ai-raccoon-memory-search-quality-surface.md) |
| 0.162.0 | [multi-agent-communication: parallel sessions get a protocol, not just a transport](0.162.0-multi-agent-communication-protocol.md) |
| 0.161.1 | [dotnet test --nologo documented as VSTest-only](0.161.1-dotnet-test-nologo-mtp.md) |
| 0.161.0 | [Claude turn-end delivery: mid-work bus mail surfaces without another prompt](0.161.0-claude-turn-end-delivery.md) |
| 0.160.0 | [The Test-Run Economy](0.160.0-test-run-economy.md) |
| 0.159.0 | [the pi bus pushes: idle sessions wake for their mail](0.159.0-pi-bus-push-delivery.md) |
| 0.158.1 | [the cross-stack reference scan skips vendored dependency trees](0.158.1-validate-skips-vendored-trees.md) |
| 0.158.0 | [code-review: the Copilot review entry point](0.158.0-copilot-code-review-entry-point.md) |
| 0.157.2 | [pi instructions session-format reference fix](0.157.2-pi-instructions-session-format-reference-fix.md) |
| 0.157.1 | [Leg-scoped cursor, defer seams, armed test hold](0.157.1-leg-scoped-cursor-defer-and-armed-hold.md) |
| 0.157.0 | [Contained families and project independence](0.157.0-contained-families-and-project-independence.md) |
| 0.156.0 | [the user-DB message bus: agents coordinate across harnesses without the human relaying](0.156.0-user-db-message-bus.md) |
| 0.155.0 | [session stores, the hook-audit collapse, and retention move to SQLite (P2)](0.155.0-session-stores-audit-and-retention-move-to-sqlite-p2.md) |
| 0.154.0 | [quick-task skill: the single-commit fast lane on main](0.154.0-quick-task-fast-lane-skill.md) |
| 0.153.0 | [the user-level runtime stores move to SQLite (P1: away mode, commit-reminder, feedback)](0.153.0-user-runtime-stores-move-to-sqlite-p1.md) |
| 0.152.0 | [the runtime stores move to SQLite (P0: store module + task family)](0.152.0-sqlite-runtime-store-p0.md) |
| 0.151.0 | [the config's prose surfaces for staleness review](0.151.0-config-prose-surfaces-for-staleness-review.md) |
| 0.150.0 | [the freshness guard cannot be blinded by its own remediation](0.150.0-remediation-cannot-be-narrowed.md) |
| 0.149.1 | [docs: the delegation token pointers say where the `<taskId>` goes](0.149.1-docs-delegation-token-pointers.md) |
| 0.149.0 | [pi delegation tokens become real: `delegation_usage` parses the subagent log, and the task skill teaches receipts](0.149.0-delegation-usage-parser-and-receipts-note.md) |
| 0.148.0 | [pi discovery is project-scoped: the fork reads `.mcp.json`, the adapter serves project skills, the scaffold stops writing global state](0.148.0-pi-project-scoped-mcp-and-skills.md) |
| 0.147.0 | [status-report skill: mid-task status without waiting for the task](0.147.0-status-report-skill.md) |
| 0.146.0 | [prompt markers: importance token (`!`) on every marker](0.146.0-prompt-markers-importance-token.md) |
| 0.145.0 | [pi PostToolUse arm: memory_search actually unlocks text search](0.145.0-pi-post-tool-use-arm.md) |
| 0.144.0 | [v0.144.0 — pi becomes a harness that runs (2026-08-29)](0.144.0-pi-becomes-a-harness-that-runs.md) |
| 0.143.0 | [v0.143.0 — pi review fixes (2026-08-28)](0.143.0-pi-review-fixes.md) |
| 0.142.0 | [v0.142.0 — git-dir guard review fixes: false positives, bypasses, and an honest fail-open story](0.142.0-git-dir-guard-review-fixes.md) |
| 0.141.0 | [v0.141.0 — pi agent registration and feature directory (2026-08-28)](0.141.0-pi-agent-support.md) |
| 0.140.1 | [v0.140.1 — Comment-hygiene invariant rewrite (2026-08-28)](0.140.1-comment-hygiene-invariant.md) |
| 0.140.0 | [Git owns its own storage](0.140.0-git-owns-its-own-storage.md) · [Hermes cannot be gated per dispatch, and its isolation switch is off by default](0.140.0-hermes-cannot-be-gated-per-dispatch.md) · [Task skill default loop: effort levels, MoE panels, task-ID derivation](0.140.0-task-skill-default-loop.md) |
| 0.139.0 | [semantica 0.6.6: transport fix, install pin, and an honesty pass](0.139.0-semantica-0-6-6-honesty-and-transport-fix.md) |
| 0.138.0 | [a contract with no gate behind it](0.138.0-a-contract-with-no-gate-behind-it.md) |
| 0.137.1 | [semantica export_graph wrapper fix](0.137.1-semantica-export-graph-wrapper.md) |
| 0.137.0 | [consolidate-stack-skills: two gateway skills replace fourteen registrations](0.137.0-consolidate-stack-skills.md) |
| 0.136.0 | [task skill: PLANNING phase, research stage, git-work skill](0.136.0-task-skill-planning-phase-and-git-work.md) |
| 0.135.3 | [Copilot round-2 review fixes for #431](0.135.3-copilot-round2-review-fixes.md) |
| 0.135.2 | [Prompt rules phase 2: hooks and validation scripts](0.135.2-prompt-rules-phase-2-hooks-validation.md) |
| 0.135.1 | [Prompt policy rules for short-horizon work](0.135.1-prompt-policy-short-horizon-rules.md) |
| 0.135.0 | [Research-based prompt and persona optimization](0.135.0-research-based-prompt-optimization.md) |
| 0.134.1 | [Path sanitization centralization & Copilot review fixes for #427](0.134.1-semantica-nudge-review-fixes.md) |
| 0.134.0 | [Semantica: once-per-session export nudge for Claude Code and GitHub Copilot](0.134.0-semantica-nudge-claude-copilot.md) |
| 0.133.0 | [QA personas, `design-tests` + `review-tests`, one layered test ruleset](0.133.0-qa-personas-and-test-skills.md) |
| 0.132.0 | [playwright-mcp and browser-usage skill](0.132.0-playwright-mcp-and-browser-usage-skill.md) |
| 0.131.1 | [ai-raccoon-memory relays the code-engine-not-configured warning](0.131.1-ai-raccoon-memory-relays-code-engine-warning.md) |
| 0.131.0 | [vue stack](0.131.0-vue-stack.md) |
| 0.130.1 | [Semantica: shim resolves the project dir; export probe runs in the resolved env](0.130.1-semantica-moe-followups.md) |
| 0.130.0 | [Semantica: export autosave reaches Claude & Copilot; upstream export bug probed](0.130.0-semantica-export-autosave-all-agents.md) |
| 0.129.1 | [Semantica Hook: Guard the Nudge Arm, Stage the CLI Temp Outside `.semantica/`](0.129.1-semantica-hook-guard-and-cli-temp.md) |
| 0.129.0 | [Semantica Gets Used, And Its Graph Survives The Session](0.129.0-semantica-session-graph-persistence.md) |
| 0.128.1 | [derive-facts Reads the VERSION File](0.128.1-derive-facts-reads-the-version-file.md) |
| 0.128.0 | [Background QoS and a Derived Worker Budget](0.128.0-background-qos-and-worker-budget.md) |
| 0.127.0 | [derive-facts Is Python, With Tests That Can Fail](0.127.0-derive-facts-is-python-with-tests-that-can-fail.md) |
| 0.126.0 | [A Stack's Skills Reach The Agent](0.126.0-a-stacks-skills-reach-the-agent.md) |
| 0.125.0 | [A Stack For Building AiRaccoon, Not Using It](0.125.0-a-stack-for-building-airaccoon-not-using-it.md) |
| 0.124.0 | [The Journey Moves To CI And `--risk` Is Deleted](0.124.0-the-journey-moves-to-ci-and-risk-is-deleted.md) |
| 0.123.1 | [Pin astroid Below pylint's Ceiling](0.123.1-pin-astroid-below-pylints-ceiling.md) |
| 0.123.0 | [The Push Stops Re-Proving What CI Proves](0.123.0-the-push-stops-re-proving-what-ci-proves.md) |
| 0.122.0 | [the floor claim was false](0.122.0-the-floor-claim-was-false.md) · [The Gate Bounds Its Own Wall Clock](0.122.0-the-gate-bounds-its-own-wall-clock.md) |
| 0.121.3 | [Design Lens Skills, and a Canonical `.github/mcp.json`](0.121.3-design-lens-skills-and-canonical-mcp-json.md) |
| 0.121.2 | [pytest-xdist Is Now a Declared Dependency](0.121.2-declare-pytest-xdist.md) |
| 0.121.1 | [The ai-raccoon Guidance Named a Parameter the Server Does Not Have](0.121.1-ai-raccoon-parameter-name.md) |
| 0.121.0 | [design is its own lens](0.121.0-design-is-its-own-lens.md) |
| 0.120.0 | [the index can see tools again](0.120.0-the-index-can-see-tools-again.md) |
| 0.119.0 | [One Skill For A Whole-Project Review](0.119.0-one-skill-for-a-whole-project-review.md) |
| 0.118.2 | [Hook-Error-Log Isolation Is Now Pinned](0.118.2-hook-error-log-isolation-pinned.md) |
| 0.118.1 | [The Standing Marker List Is Now Compared Against the Catalog](0.118.1-prompt-marker-standing-list.md) |
| 0.118.0 | [Audit Log Flood Fix and Permanent Debug Logging](0.118.0-audit-log-flood-and-permanent-logging.md) |
| 0.117.1 | [MCP Launch and Install Fixes](0.117.1-semantica-mcp-launch-fix.md) |
| 0.117.0 | [Structured Local and Global MCP Prerequisite Install Options](0.117.0-mcp-prerequisite-local-global.md) |
| 0.116.6 | [Semantica MCP Command Alignment](0.116.6-semantica-mcp-command-fix.md) |
| 0.116.5 | [Code-Review-Graph MCP Scripts & Smart .venv Stack Detection](0.116.5-code-review-graph-mcp-scripts.md) |
| 0.116.4 | [Semantica Export Hook & Schema Distribution](0.116.4-semantica-export-hook-and-schema-distribution.md) |
| 0.116.3 | [Semantica MCP Server + Integration Skill](0.116.3-semantica-integration.md) |
| 0.116.2 | [0.116.2](0.116.2-follow-through-hook.md) |
| 0.116.1 | [test write gate](0.116.1-test-write-gate.md) |
| 0.116.0 | [memory-grade file logging removed (metrics will replace it)](0.116.0-memory-grade-file-logging-removed.md) |
| 0.115.1 | [disjoint files are not isolation](0.115.1-disjoint-files-are-not-isolation.md) |
| 0.115.0 | [lanes stop reaching into each other](0.115.0-lanes-stop-reaching-into-each-other.md) |
| 0.114.0 | [run what you changed; the pipeline runs the rest](0.114.0-pipeline-runs-the-rest.md) |
| 0.113.1 | ["e.g." is not the end of the sentence](0.113.1-e-g-is-not-the-end-of-the-sentence.md) |
| 0.113.0 | [the agent files carry the rule, not the essay](0.113.0-the-agent-files-carry-the-rule-not-the-essay.md) |
| 0.112.0 | [a link that only works where it lives](0.112.0-a-link-that-only-works-where-it-lives.md) |
| 0.111.0 | [the default doc budget fits the floor](0.111.0-the-default-budget-fits-the-floor.md) |
| 0.110.0 | [the state-transition rule comes back, general this time](0.110.0-state-transitions-come-back-general.md) |
| 0.109.0 | [dogfood the consumer journey](0.109.0-dogfood-the-consumer-journey.md) |
| 0.108.0 | [the namespaces nothing was left to clean](0.108.0-the-namespaces-nothing-was-left-to-clean.md) |
| 0.107.0 | [the edit guard allows the files a project is told to own](0.107.0-the-guard-allows-the-files-a-project-owns.md) |
| 0.106.0 | [the review becomes catalog](0.106.0-the-review-becomes-catalog.md) |
| 0.104.0 | [a skill declares its own scope](0.104.0-a-skill-declares-its-own-scope.md) |
| 0.103.0 | [the run_git invariant reaches the code that violates it](0.103.0-run-git-covers-where-it-matters.md) |
| 0.102.0 | [the meta-gate proves gates run, and the workflow pins are enforced](0.102.0-gates-that-run-and-pins-that-stay.md) |
| 0.101.0 | [the edit guard agrees with the push gate](0.101.0-the-guard-agrees-with-the-gate.md) |
| 0.100.0 | [the release ritual's last step is checked](0.100.0-the-release-rituals-last-step-is-checked.md) |
| 0.99.0 | [a gate nobody enumerates, and a fix that landed on the dead branch](0.99.0-a-gate-nobody-enumerates.md) |
| 0.97.0 | [a stuck PR stops looking slow](0.97.0-a-stuck-pr-stops-looking-slow.md) |
| 0.96.0 | [state and edits land where they belong](0.96.0-state-and-edits-land-where-they-belong.md) |
| 0.95.0 | [the tooling layer reads the tree it was pointed at](0.95.0-tooling-reads-the-tree-it-was-pointed-at.md) |
| 0.94.0 | [one mechanism: a skill declares its own stack and its own scope](0.94.0-routing-is-by-directory.md) |
| 0.93.1 | [a dot directory under `features/` is not a candidate stack](0.93.1-a-dotdir-is-not-a-stack.md) |
| 0.93.0 | [jsonschema on first use, one finding shape, one guarded VERSION reader](0.93.0-lazy-schema-and-gate-chassis.md) |
| 0.92.0 | [the catalog's claims are checked, not just written down](0.92.0-catalog-claims-are-checked.md) |
| 0.91.0 | [the pre-push chain gets honest, and the gates that existed start blocking](0.91.0-the-pre-push-chain-gets-honest.md) |
| 0.90.1 | [`--no-install` leaves no links behind either](0.90.1-no-install-leaves-no-links-behind.md) |
| 0.90.0 | [the docs answer to the catalog, not to their own prose](0.90.0-the-docs-answer-to-the-catalog.md) |
| 0.89.0 | [the read-only freshness gate stops writing into `$HOME`](0.89.0-gate-stops-writing-to-home.md) |
| 0.88.6 | [the tracking store, the memory bank and the cwd all follow the checkout](0.88.6-tracking-and-isolation-floor.md) |
| 0.88.5 | [the dotnet catalog stops shipping one private project](0.88.5-purge-dotnet-harvest-leakage.md) |
| 0.88.4 | [the meta-gate sees every gate](0.88.4-meta-gate-sees-every-gate.md) |
| 0.88.3 | [the plugin-sync gate gets an oracle](0.88.3-plugin-sync-gets-an-oracle.md) |
| 0.88.2 | [the gate's logs record pushes, not test runs](0.88.2-gate-logs-are-honest.md) |
| 0.88.1 | [Duplicate `description:` keys fixed, and a lint rule to stop the next one](0.88.1-duplicate-skill-descriptions.md) |
| 0.88.0 | [the AWM denylist judges what a command does, not how it is spelled](0.88.0-awm-judges-intent-not-spelling.md) |
| 0.87.2 | [the catalog carries no real vault identifiers](0.87.2-purge-vault-identifiers.md) |
| 0.87.1 | [the shipped plugin copy's shape is the rendered shape](0.87.1-shape-assertion.md) |
| 0.87.0 | [Skills-lint gate in validate.py](0.87.0-skills-lint.md) |
| 0.86.1 | [Skills individual improvements (I1–I12)](0.86.1-skills-individual.md) |
| 0.86.0 | [Learned skills feed: dotnet/mcp/hermes stacks + optIn workflow skills](0.86.0-learned-skills-feed.md) |
| 0.85.0 | [Skills corpus conventions: Gotchas, frontmatter, checklists, disclosure conditions](0.85.0-skills-conventions.md) |
| 0.84.0 | [Memory-first gate: agents must consult memory before text search](0.84.0-memory-first-gate.md) |
| 0.83.0 | [Three agents, not four](0.83.0-junie-support-removed.md) |
| 0.82.0 | [ai-raccoon catalog: HTTP serve mode + migrated package id](0.82.0-ai-raccoon-http-default.md) |
| 0.81.0 | [Project-local invariants](0.81.0-project-local-invariants.md) |
| 0.80.0 | [Hermes hooks ship as a real directory plugin](0.80.0-hermes-plugin-fix.md) |
| 0.79.1 | [catalog intents reworded for the retrieval instrument](0.79.1-catalog-intents-reworded-for-retrieval.md) |
| 0.79.0 | [memory-grade hook grades every memory_search](0.79.0-memory-grade-hook.md) |
| 0.78.0 | [AiRaccoon becomes an optional common memory server](0.78.0-ai-raccoon-memory-store.md) |
| 0.77.3 | [Hermes task tracking actually lands on main](0.77.3-hermes-task-tracking-lands.md) |
| 0.77.2 | [freshness guard's `=all` override is host-independent](0.77.2-freshness-guard-host-independent.md) |
| 0.77.1 | [Task tracking treats every agent equally](0.77.1-hermes-session-source-adjustment.md) |
| 0.77.0 | [Hermes task tracking gathers real token data](0.77.0-hermes-task-token-tracking.md) |
| 0.76.1 | [the task skill's Hermes extension told a false story](0.76.1-hermes-task-extension-correction.md) |
| 0.76.0 | [Hermes becomes an optional common MCP server](0.76.0-hermes-common-mcp-server.md) |
| 0.75.0 | [Forgetting a project](0.75.0-awm-forget.md) |
| 0.74.0 | [AWM state is per project](0.74.0-awm-per-project-state.md) |
| 0.73.3 | [The cwd strip that never ran](0.73.3-dead-cwd-strip-removed.md) |
| 0.73.2 | [Portable MCP scaffolding](0.73.2-portable-mcp-scaffolding.md) |
| 0.73.1 | [A worktree belongs to no one agent](0.73.1-a-worktree-belongs-to-no-one-agent.md) |
| 0.73.0 | [review before you plan, and check every join](0.73.0-review-before-you-plan.md) |
| 0.72.0 | [rules that lived in the prompt](0.72.0-rules-that-lived-in-the-prompt.md) |
| 0.71.0 | [buying speed with coverage](0.71.0-buying-speed-with-coverage.md) |
| 0.70.2 | [squash-merged content is not lost](0.70.2-squash-merged-content-is-not-lost.md) |
| 0.70.1 | [a bump is upward](0.70.1-a-bump-is-upward.md) |
| 0.70.0 | [a finding carries how it is known](0.70.0-a-finding-carries-how-it-is-known.md) |
| 0.69.3 | [skills that cannot work alone travel together](0.69.3-skills-that-cannot-work-alone-travel-together.md) |
| 0.69.2 | [The merge tags itself](0.69.2-the-merge-tags-itself.md) |
| 0.69.1 | [A shipped page is not prose](0.69.1-a-shipped-page-is-not-prose.md) |
| 0.69.0 | [a task owns its worktree](0.69.0-a-task-owns-its-worktree.md) |
| 0.68.0 | [A spec is elicited, not drafted](0.68.0-a-spec-is-elicited-not-drafted.md) · [a task owns its worktree](0.68.0-a-task-owns-its-worktree.md) |
| 0.67.1 | [evidence moves out of the body](0.67.1-evidence-moves-out-of-the-body.md) |
| 0.67.0 | [work records get a legal home](0.67.0-work-records-get-a-legal-home.md) |
| 0.66.1 | [A release-only push skips the full suite](0.66.1-a-release-only-push-skips-the-full-suite.md) |
| 0.66.0 | [The plugin copy says it is the generic one](0.66.0-the-plugin-copy-says-it-is-the-generic-one.md) |
| 0.65.1 | [An included `optIn` skill reaches the agent](0.65.1-an-included-optin-skill-reaches-the-agent.md) |
| 0.65.0 | [`explore-codebase` joins the catalog, and `MANAGED_EXTERNALLY` empties](0.65.0-explore-codebase-joins-the-catalog.md) |
| 0.64.4 | [The remote-tag guard stops blocking its own tag push](0.64.4-the-guard-stops-blocking-its-own-tag.md) |
| 0.64.3 | [A release tag that never left this machine](0.64.3-a-tag-that-never-left-this-machine.md) |
| 0.64.2 | [A third-party skill call says what happens without it](0.64.2-a-third-party-call-says-what-happens-without-it.md) |
| 0.64.1 | [Five checks harvested from a third-party skills triage](0.64.1-checks-harvested-from-a-skills-triage.md) |
| 0.64.0 | [The `dotnet` and `aspire` stacks declare their upstream skill sources](0.64.0-dotnet-and-aspire-skill-sources.md) |
| 0.63.0 | [`optIn` becomes a scope a project can choose, and six skills use it](0.63.0-optin-becomes-reachable.md) |
| 0.62.0 | [A declared MCP server names what must already be installed](0.62.0-a-declared-server-names-its-prerequisite.md) |
| 0.61.4 | [The tracking-state guard names who wrote](0.61.4-the-guard-names-who-wrote.md) |
| 0.61.3 | [Naming the test that spawned a daemon, instead of guessing](0.61.3-naming-the-test-that-spawned-it.md) |
| 0.61.2 | [The usage-limit poller stops](0.61.2-a-poller-that-stops.md) |
| 0.61.1 | [The plugin sync can remove, so `--check` can see a surplus](0.61.1-the-plugin-sync-can-remove.md) |
| 0.61.0 | [a removed skill takes its directory with it](0.61.0-a-removed-skill-takes-its-directory.md) |
| 0.60.1 | [the docs catch up with the dispatch gate](0.60.1-the-docs-catch-up-with-the-dispatch-gate.md) |
| 0.60.0 | [delegation becomes a mechanism](0.60.0-delegation-becomes-a-mechanism.md) |
| 0.59.1 | [the banner yields line 1 to frontmatter](0.59.1-the-banner-yields-line-one-to-frontmatter.md) |
| 0.59.0 | [the aspire stack, and the MCP server the CLI already ships](0.59.0-the-aspire-stack-and-its-mcp-server.md) |
| 0.58.0 | [the review-form skill is named for what it is](0.58.0-owner-gate-review.md) |
| 0.57.0 | [usage accounting can see subagents](0.57.0-usage-accounting-can-see-subagents.md) |
| 0.56.1 | [`dir_count` is not compared when it cannot be answered](0.56.1-dir-count-is-not-compared-when-it-cannot-be-answered.md) |
| 0.56.0 | [a task records which model did the work](0.56.0-a-task-records-which-model-did-the-work.md) |
| 0.55.0 | [commit now, and say when work is at risk](0.55.0-commit-now-and-say-when-work-is-at-risk.md) |
| 0.54.4 | [the matcher answers conversational turns, and now we know how often](0.54.4-the-matcher-answers-conversational-turns.md) |
| 0.54.3 | [a test run leaves nothing behind](0.54.3-a-test-run-leaves-nothing-behind.md) |
| 0.54.2 | [a skill's exclusions stop at the skill's edge](0.54.2-exclusions-stop-at-the-skills-edge.md) |
| 0.54.1 | [review forms preserve feedback safely](0.54.1-review-form-safety.md) |
| 0.54.0 | [two skills for getting a decision out of a human](0.54.0-decision-collection-skills.md) |
| 0.53.2 | [a directory entry is hashed over the files it owns](0.53.2-dir-entry-hashes-what-it-owns.md) |
| 0.53.1 | [the query survives long enough to be a fixture](0.53.1-the-query-survives-long-enough-to-be-a-fixture.md) |
| 0.53.0 | [entry titles carry their casing and 0.51.0's build order](0.53.0-entry-titles-carry-their-meaning.md) · [fixtures people actually typed](0.53.0-fixtures-people-actually-typed.md) · [one declaration per server, per host](0.53.0-one-declaration-per-server-per-host.md) · [one frontmatter block, and the configured stacks' personas](0.53.0-one-frontmatter-block-and-the-configured-personas.md) · [personas reach Claude Code](0.53.0-personas-reach-claude-agents.md) · [the log a failing push cites tells the truth](0.53.0-the-cited-log-tells-the-truth.md) · [the index row stops being hand-written](0.53.0-the-index-row-stops-being-hand-written.md) · [the self-scaffold stops being taken on trust](0.53.0-the-self-scaffold-stops-being-taken-on-trust.md) · [the skills nobody here uses](0.53.0-the-skills-nobody-here-uses.md) |
| 0.52.1 | [curation reaches the name the host chose](0.52.1-curation-reaches-the-name-the-host-chose.md) |
| 0.52.0 | [discovery comes back, from the host that still answers](0.52.0-discovery-comes-back-from-the-host-that-answers.md) · [the manifest records what it does not own](0.52.0-the-manifest-records-what-it-does-not-own.md) |
| 0.51.2 | [one lint behaviour, not two](0.51.2-one-lint-behaviour.md) · [the skill that could not import on the floor](0.51.2-the-skill-that-could-not-import-on-the-floor.md) · [the skills tree gets its own collaborator](0.51.2-the-skills-tree-gets-its-own-collaborator.md) |
| 0.51.1 | [the observer emits when the index never heard of the server](0.51.1-the-observer-emits-on-an-unindexed-server.md) |
| 0.51.0 | [a build is not a dotnet](0.51.0-a-build-is-not-a-dotnet.md) · [MCP rebuild step 1 of 8: `mcp` becomes a catalog feature type](0.51.0-mcp-becomes-a-catalog-feature-type.md) · [`.mcp.json` stops shipping](0.51.0-mcp-json-stops-shipping.md) · [MCP rebuild step 3 of 8: one declaration set, three readers](0.51.0-one-declaration-set-three-readers.md) · [six tests that could not pass alone](0.51.0-six-tests-that-could-not-pass-alone.md) · [MCP rebuild step 6 of 8: the Claude adjuster approves, and the project can decline](0.51.0-the-claude-adjuster-approves-and-declines.md) · [MCP rebuild step 7 of 8: the file Copilot actually reads, and the two hosts that only get a proposal](0.51.0-the-file-copilot-actually-reads.md) · [MCP rebuild step 5 of 8: the index records curation, and admits when a server said nothing](0.51.0-the-index-records-curation-and-status.md) · [MCP rebuild step 8 of 8: the legacy MCP reader is gone](0.51.0-the-legacy-mcp-reader-is-gone.md) · [MCP rebuild step 4 of 8: the legacy MCP registries are deleted](0.51.0-the-legacy-mcp-registries-are-deleted.md) · [MCP rebuild step 2 of 8: the MCP catalog carries the instructions](0.51.0-the-mcp-catalog-carries-the-instructions.md) |
| 0.50.0 | [context-enrichment reaches Claude and Copilot, unconditionally](0.50.0-context-enrichment-reaches-claude-and-copilot.md) · [MCP support is configuration, not retrieval](0.50.0-mcp-support-is-configuration-not-retrieval.md) · [the stopword-count comment was wrong, and now it can't drift again](0.50.0-stopword-count-comment-was-wrong.md) · [the checkpoint hook users had to wire themselves](0.50.0-the-checkpoint-hook-users-had-to-wire-themselves.md) · [the coverage gate stops scaling with query length](0.50.0-the-coverage-gate-stops-scaling-with-query-length.md) · [the gap is answerability, not vocabulary](0.50.0-the-gap-is-answerability-not-vocabulary.md) · [what the MCP tool index is for](0.50.0-what-the-mcp-tool-index-is-for.md) |
| 0.49.0 | [a harder retrieval fixture set, and a runner to measure it](0.49.0-a-harder-retrieval-fixture-set-and-a-runner-to-measure-it.md) · [the easy fixtures were hiding the answer](0.49.0-the-easy-fixtures-were-hiding-the-answer.md) |
| 0.48.0 | [a Copilot hook event stops overwriting its neighbour](0.48.0-a-copilot-hook-event-stops-overwriting-its-neighbour.md) · [the BM25 coverage tie-break's direction is now tested](0.48.0-bm25-coverage-tie-break-direction-is-now-tested.md) · [how retrieval works, written down](0.48.0-how-retrieval-works-written-down.md) · [the MCP tool index becomes JSON, and the hook stops importing yaml](0.48.0-mcp-tools-json.md) · [the Claude hook wiring stops adopting a neighbour's script](0.48.0-the-claude-hook-wiring-stops-adopting-a-neighbours-script.md) |
| 0.47.0 | [a missing pyyaml no longer takes four hooks down with it](0.47.0-a-missing-package-stops-taking-four-hooks-with-it.md) · [Junie can finally see the skills ai-badger claimed to give it](0.47.0-junie-can-see-skills.md) · [retrieval tells you what it did, and a redact switch for the query](0.47.0-retrieval-tells-you-what-it-did.md) · [the MCP recommender ranks by BM25, and its accuracy can now fail a test](0.47.0-retrieval-that-can-fail.md) · [the scaffold detects itself](0.47.0-the-scaffold-detects-itself.md) |
| 0.46.0 | [a config edit is drift](0.46.0-a-config-edit-is-drift.md) · [an empty skill list is not an instruction](0.46.0-an-empty-skill-list-is-not-an-instruction.md) · [an invariant must be true](0.46.0-an-invariant-must-be-true.md) |
| 0.45.0 | [a project can raise the agent-doc size budget](0.45.0-agent-doc-budget-override.md) |
| 0.44.0 | [Shape D refuses to run stale plugin copies](0.44.0-shape-d-refuses-stale-copies.md) |
| 0.43.1 | [an agent is a catalog stack too](0.43.1-an-agent-is-a-catalog-stack-too.md) |
| 0.43.0 | [the delegations nothing called](0.43.0-the-delegations-nothing-called.md) |
| 0.42.0 | [drift sees a subtraction](0.42.0-drift-sees-a-subtraction.md) |
| 0.41.0 | [a record that names no project belongs to no project](0.41.0-a-record-that-names-no-project.md) |
| 0.40.0 | [drift compares the framework, and every check must prove it can fail](0.40.0-drift-compares-the-framework.md) |
| 0.39.1 | [the documentation describes the product, not the work that produced it](0.39.1-docs-describe-the-product-not-the-work.md) |
| 0.39.0 | [three trees claim to be ai-badger, and only one is ours to delete](0.39.0-three-trees-claim-to-be-ai-badger.md) |
| 0.38.0 | [an upgrade is not version skew](0.38.0-an-upgrade-is-not-version-skew.md) |
| 0.37.0 | [`scripts/` becomes `engine/` and `tooling/`](0.37.0-engine-and-tooling.md) · [`Scaffolder` stops being six mixins pretending to be one object](0.37.0-scaffolder-collaborators.md) |
| 0.36.2 | [the four repo gates move to `gates/`](0.36.2-the-gates-move-out-of-scripts.md) |
| 0.36.1 | [stack-local skill discovery](0.36.1-stack-local-skill-discovery.md) |
| 0.36.0 | [a project can decline a framework artifact](0.36.0-a-project-can-decline-an-artifact.md) · [an explicit debug sink, beneath the `$HOME` floor](0.36.0-an-explicit-debug-sink.md) |
| 0.35.6 | [the framework cache reports its own version skew](0.35.6-the-cache-reports-its-own-skew.md) |
| 0.35.5 | [the test suite cannot reach the real audit log](0.35.5-the-suite-cannot-reach-the-real-log.md) |
| 0.35.4 | [the behaviorist stops inventing failures](0.35.4-behaviorist-stops-inventing-failures.md) |
| 0.35.3 | [an untagged release fails the guard instead of mentioning it](0.35.3-an-untagged-release-fails-the-guard.md) |
| 0.35.2 | [test isolation fix for prompt-markers debug-log tests](0.35.2-test-isolation-fix.md) |
| 0.35.1 | [all hooks instrumented with debug_log](0.35.1-all-hooks-instrumented.md) |
| 0.35.0 | [lefthook summary logging](0.35.0-lefthook-summary-logging.md) |
| 0.34.1 | [a hook never breaks a session, and a gate that says so before you push](0.34.1-a-hook-never-breaks-a-session.md) |
| 0.34.0 | [skills that arrive, and one definition of "framework root"](0.34.0-skills-that-arrive-and-a-root-that-agrees.md) |
| 0.33.0 | [ai-badger no longer installs a plugin that intercepts every tool call](0.33.0-no-third-party-tool-call-interception.md) |
| 0.32.0 | [four defects a real refresh found, and the waves that landed with them](0.32.0-defects-found-by-a-real-refresh.md) |
| 0.31.1 | [orchestration files load their instructions](0.31.1-orchestration-files-load-their-instructions.md) |
| 0.31.0 | [a health report built from evidence](0.31.0-a-health-report-from-evidence.md) |
| 0.30.0 | [see what the framework actually did](0.30.0-see-what-the-framework-did.md) |
| 0.29.1 | [the PR rule has a named exception](0.29.1-pr-rule-has-a-named-exception.md) |
| 0.29.0 | [documentation that still points at the tree](0.29.0-docs-that-stay-true.md) |
| 0.28.3 | [the onboarding commands actually run](0.28.3-onboarding-commands-that-run.md) |
| 0.28.2 | [config.json says which version wrote it](0.28.2-config-says-which-version-wrote-it.md) |
| 0.28.1 | [plugin hooks load again](0.28.1-plugin-hooks-load-again.md) |
| 0.28.0 | [MCP servers that never started](0.28.0-mcp-user-tool-paths.md) |
| 0.27.1 | [task tracking actually runs](0.27.1-task-tracking-actually-runs.md) |
| 0.27.0 | [one way to extend a skill](0.27.0-one-extension-mechanism.md) |
| 0.26.0 | [the default skill set has one home](0.26.0-default-skill-set.md) |
| 0.25.0 | [the hardening pass](0.25.0-hardening.md) |
| 0.24.0 | [the path that publishes now checks what it publishes](0.24.0-outbound-scan.md) |
| 0.23.0 | [skill engineering, and the JavaScript that had no tests](0.23.0-skill-engineering-and-the-js-gap.md) |
| 0.22.0 | [portability, and documentation that matches the code](0.22.0-portability-and-truth.md) |
| 0.21.0 | [a gate that cannot fail is not a gate](0.21.0-gates-and-atomicity.md) |
| 0.20.0 | [shipped features are actually shipped](0.20.0-inert-features-activated.md) |
| 0.19.0 | [no command destroys state it did not create](0.19.0-destructive-write-guards.md) |
| 0.18.1 | [smaller agent files, one document outline](0.18.1-agent-file-size-and-outline.md) |
| 0.18.0 | [Hermes learned-skills sync (hook wiring)](0.18.0-hermes-learned-skills-hook.md) · [Hermes learned-skills sync (core module)](0.18.0-hermes-learned-skills-sync.md) · [plugin hooks: resolve cwd, read Hermes' kwarg names](0.18.0-plugin-hook-cwd.md) · [reverse #58: restore Hermes skill discovery](0.18.0-reverse-58-hermes-skill-discovery.md) |
| 0.17.4 | [factual corrections to the Claude model lanes](0.17.4-claude-lanes-factual-corrections.md) |
| 0.17.3 | [an optional embeddings dependency is detected, never installed](0.17.3-optional-embeddings-dependency.md) |
| 0.17.2 | [project-scoped skills only](0.17.2-project-scoped-skills.md) |
| 0.17.1 | [pylint hook + drift hash fix](0.17.1-pylint-hook-drift-fix.md) |
| 0.17.0 | [Claude model lanes for the `task` skill](0.17.0-claude-model-lanes.md) |
| 0.16.1 | [drift stops false-flagging config-gated extensions, and a pylint cleanup](0.16.1-drift-hash-fix.md) |
| 0.16.0 | [plugin skill discovery restored, and a stack-ignore list](0.16.0-plugin-skill-discovery.md) |
| 0.15.1 | [error recovery and GH issue creation for scaffold skills](0.15.1-error-recovery-gh-issues.md) |
| 0.15.0 | [feature dependencies are checked and installed at scaffold time](0.15.0-dependency-check.md) |
| 0.14.1 | [scaffold.py domain module split](0.14.1-scaffold-domain-module-split.md) |
| 0.14.0 | [external tools are scaffolded from the catalog](0.14.0-external-tools-catalog.md) |
| 0.13.1 | [scaffold re-runs stop appending duplicate hooks](0.13.1-hook-dedup-fix.md) |
| 0.13.0 | [stack MCP server declarations](0.13.0-stack-mcp-declarations.md) |
| 0.12.0 | [new stack detection in den-refresh](0.12.0-new-stack-detection.md) |
| 0.11.1 | [MCP index text parsing + tool indexing](0.11.1-mcp-index-text-parsing.md) |
| 0.11.0 | [external MCP tool integration](0.11.0-external-mcp-tools.md) |
| 0.10.2 | [known-gaps cleanup](0.10.2-known-gaps-cleanup.md) |
| 0.10.1 | [config-gated inline extensions](0.10.1-config-gated-inline-extensions.md) |
| 0.10.0 | [directory-content hash drift detection](0.10.0-dir-hash-drift-detection.md) |
| 0.9.4 | [fix adjust_task.py absolute path in record()](0.9.4-fix-adjust-task-path.md) |
| 0.9.3 | [commit-based drift detection for skills](0.9.3-commit-drift-detection.md) |
| 0.9.2 | [den-refresh version sync without drift](0.9.2-refresh-version-sync-fix.md) |
| 0.9.1 | [GitHub fallback for framework root discovery](0.9.1-github-fallback-framework-root.md) |
| 0.9.0 | [adjustment execution, Copilot support via adjustments](0.9.0-hook-wiring-execute-copilot.md) |
| 0.8.0 | [tier 2 drift: new items detection](0.8.0-tier2-drift-new-items.md) |
| 0.7.2 | [move auto-wm to the Claude stack](0.7.2-move-auto-wm-to-claude.md) |
| 0.7.1 | [Hermes `external_dirs` registration + den-refresh config update](0.7.1-hermes-external-dirs.md) — *this mechanism was later reverted; see [ADR-0003](../adr/0003-hermes-skill-discovery-via-namespaced-symlinks.md)* |
| 0.7.0 | [skills sources, hooks, and adjustments](0.7.0-skills-hooks-adjustments.md) · [work summary: skills sources, hooks, and adjustments](0.7.0-work-summary.md) |
<!-- changelog-index:end -->
