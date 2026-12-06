# Skills

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:cd586dd3736eda90c89ddc2dfde7553a50db10b06644f44bb593e1ab56c696df -->

This page catalogs 54 skills — everything under `features/common/skills/` and
`features/claude/skills/`.
53 live under `features/common/skills/` and split by the `scope:` each declares in its own
`SKILL.md` frontmatter ([ADR-0018](adr/0018-where-the-skill-routing-declaration-lives.md)):
**50 are `default`** and arrive in every scaffolded project without being asked for, and
**3 are `optIn`** — the sqlite pair, which stays out of the default set because it is specific
to a SQLite-backed project ([ADR-0029](adr/0029-sqlite-skills-stay-opt-in.md)), and
`run-manual-checklist`, which needs a project-owned checks file ([ADR-0050](adr/0050-manual-checks-are-project-owned.md)). Everything else
moved to `default` in 0.169.0 ([ADR-0028](adr/0028-all-catalog-skills-ship-by-default.md)); a
project that wants less declines by name in `config.exclude`, and `config.include` asks for the
opt-in skills. The last one,
`auto-wm`, sits under `features/claude/skills/`, stack-local to the `claude` agent
([ADR-0010](adr/0010-stack-local-skill-discovery.md)) and therefore **claude-only**: it does not
reach a Copilot or Hermes project.

<!-- /coderabbit-ai-generated:v1 -->

**These 54 are not the whole tree.** `features/*/skills/*/SKILL.md` matches **59** files:
the 54 above plus 5 more that belong to a single stack and arrive only with it — the
`dotnet-workload` gateway under
`features/dotnet/skills/`, 2 under `features/hermes/skills/`, 1 under `features/mcp/skills/` and 1 under `features/github/skills/`.
Those 5 have no row below and are documented by their own `SKILL.md`. Derive the number rather
than trusting this sentence: `python3 gates/skills_lint.py` prints how many `SKILL.md` files the
catalog holds.

Those four numbers, and every row of the table below, are checked against the declared scopes by
`tests/test_docs_match_the_catalog.py`. A skill added to the catalog without a row here fails
that test, and so does a row naming a skill the catalog no longer has — **but only for the
common and `claude` stacks**: that test's `STACK_LOCAL_SKILL_DIRS` names `claude` alone, so the
stack-local skills are outside its reach and their absence here fails nothing.

You invoke most skills **by name**: a slash command or a phrase the agent recognizes from the
`SKILL.md` frontmatter description. A few are **hook-backed**. Scaffolding wires them into
`.claude/settings.json` (or the Hermes equivalent) and they fire on
their own, on every matching event, whether or not anyone asked. The table after [Install modes](#install-modes) names which is
which and which arrive unasked; the per-skill sections say what changes on disk either way.

## Install modes

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:88edb6c3a468c8280066a9ce99abe995ecafbc8576a88c75ab80c87932dfbe66 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:1781569b46f07581ecf10bbb271f25a3bb21846102c55adba8be7d685f384b50 -->

The whole common catalog is `default` since 0.169.0
([ADR-0028](adr/0028-all-catalog-skills-ship-by-default.md)): installing the plugin delivers
every skill unasked, and `config.exclude.skills` declines one by name.
The sqlite pair stays `optIn` because a repo with no SQLite database should not receive
it unasked ([ADR-0029](adr/0029-sqlite-skills-stay-opt-in.md)).
`run-manual-checklist` also stays `optIn`: it needs a project-owned checks file
([ADR-0050](adr/0050-manual-checks-are-project-owned.md)). The `auto-wm` skill is stack-local to
`claude` rather than opt-in, so it reaches a project only when Claude is one of its stacks.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

Claude Code users add the framework as a plugin:

```text
/plugin marketplace add https://github.com/Arasz/ai-badger
/plugin install ai-badger@ai-badger
```

The catalog also declares two external Claude plugins, `superpowers` and `pr-review-toolkit`
(both `default` in `features/common/skills.json`, sourced from `claude-plugins-official`). The
scaffolder resolves each to the install command your agent uses; they are not skills in this
tree, so the table below does not list them.

An `optIn` skill is asked for by name in `.ai-badger/config.json`:

```jsonc
{
  "include": { "skills": ["documentation"] }
}
```

Two skills are **gateways** ([ADR-0021](adr/0021-gateway-skills.md)): they register once and
carry their specialized members one nesting level deeper, under `references/`, where agents
never look on their own. The gateway's `SKILL.md` is a short router and its `manifest.json`
names every member with its triggers; `skills_lint` rule 13 keeps that declaration honest.
Naming the gateway delivers the whole bundle — members, their reference material and their
extensions — in one tree.

A config naming a name a gateway absorbed keeps working: `badger_lib.gateway_aliases` is derived
from the manifests on disk, so

```jsonc
{
  "include": { "skills": ["update-documentation"] }
}
```

resolves to the `documentation` gateway and says so in the scaffold report
(`included 'update-documentation' — resolved to gateway 'documentation'`). Excluding a stale
member name declines the gateway the same way. An ambiguous member name claimed by two gateways
is refused loudly rather than resolved silently.

The one remaining group is declared in `badger_lib.SKILL_GROUPS`: `testing` (design-tests +
review-tests). Groups expand in configuration only: naming either member installs both.

`welcome-ai-badger` and `den-refresh` both honour the opt-in set, a `config.json` edit is drift so the next
refresh delivers the skill on its own, and every report lists any `optIn` skills a project has
not installed with the exact edit that adds each. The mechanism — and what to weigh when
declaring a new skill's scope — is in
[`authoring-a-feature.md`](authoring-a-feature.md#default-or-optin).

## At a glance

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:2339751ee1164b9f72a3b6a1449aebec3367d1880bfdcf90a55566c05ea0d721 -->

`Ships` is the scope: **default** arrives unasked, **opt-in** only when `config.include.skills`
names it (the sqlite pair and `run-manual-checklist`), **claude-only** when the stack decides.

<!-- /coderabbit-ai-generated:v1 -->

| Skill | Purpose | Ships | Invoked how |
|---|---|---|---|
| [welcome-ai-badger](#welcome-ai-badger) | Scaffold `.ai-badger/` into a repo for the first time | default | by name |
| [den-refresh](#den-refresh) | Pull framework updates into an already-scaffolded repo | default | by name |
| [feed-badger](#feed-badger) | Contribute project-agnostic improvements back to the catalog | default | by name |
| [simplified-technical-english](#simplified-technical-english) | Write responses and reports to the user by the ASD-STE100 writing rules | default | by name (the first invariant points to it) |
| [humanizer](#humanizer) | Strip AI writing artifacts, apply research-grounded humanization levers, and adopt a natural voice | default | by name |
| [archify](#archify) | Author architecture, workflow, sequence, data-flow and lifecycle diagrams as validated standalone HTML, with Mermaid as the fallback | default | by name |
| [task](#task) | Run one backlog task end to end with model delegation | default | by name (`/task <id>`) |
| [task-decomposition](#task-decomposition) | Turn a researched brief into the `step` DAG the task pipeline executes | default | by name (or from `task`) |
| [change](#change) | Make an ad-hoc, untracked small change — plan, plan review, test-first implementation, diff review — by the main agent alone | default | by name |
| [quick-task](#quick-task) | Ship a one-sentence, one-surface change as a single commit on a branch merged via PR with auto-merge — minimal plan, touched-surface tests, no review wait | default | by name |
| [status-report](#status-report) | Answer "where are we?" mid-task — current task, checklist progress, next, delegation status | default | by name |
| [qa](#qa) | Run a grounded Q&A session against a context and save the summary to docs | default | by name (`qa {context}`) |
| [send-message](#send-message) | Reach another agent session, a whole project, or the whole machine through the user-DB message bus | default | by name |
| [multi-agent-communication](#multi-agent-communication) | Coordinate parallel sessions in one project — announce work, PRs, review requests and merges on the project bus; ack once, never reply to an ack | default | by name |
| [git-work](#git-work) | Recover push failures, triage red CI, and run the PR lifecycle outside a tracked task | default | by name |
| [create-task-spec](#create-task-spec) | Interrogate an idea into a Gherkin specification plus a manifest `task` consumes | default | by name |
| [decision-record](#decision-record) | Record a feature or behaviour-change decision before implementation, in the project's own ADR log or spec framework — a linked pair when it keeps both | default | by name (or from `task`) |
| [owner-gate-review](#owner-gate-review) | Turn a document's open decisions into a per-decision review form | default | by name |
| [differential-feature-refactor](#differential-feature-refactor) | Reconcile a drifted feature against its ratified design before refactoring | default | by name |
| [design-tests](#design-tests) | Design and write tests to a fail-under-a-plausible-bug standard, target named or not | default | by name |
| [review-tests](#review-tests) | Judge tests that already exist against one shared ruleset and hand back an improvement plan | default | by name |
| [code-review-checklist](#code-review-checklist) | Aviation-style pass/fail checklist for a PR or diff | default | by name (a reference to work through) |
| [prompt-markers](#prompt-markers) | Detect `h:`/`f:`/`e:` prefixes and inject the matching behaviour | default | hook (`UserPromptSubmit`) |
| [commit-reminder](#commit-reminder) | Command a commit once uncommitted work crosses a threshold | default | hook (`PostToolUse`) |
| [test-economy](#test-economy) | Command the test-run economy once full-suite runs repeat; CI alive owns the full suite | default | hook (`PostToolUse`) |
| [call-behaviorist](#call-behaviorist) | Off-by-default audit log for ai-badger's own hooks | default | by name |
| [maintain-agent-instructions](#maintain-agent-instructions) | Reconcile CLAUDE.md/Copilot/Hermes instruction files against one model | default | by name (or CI) |
| [mcp-index](#mcp-index) | Curate the MCP tool index a hook uses to recommend tools per turn | default | by name; feeds a `pre_llm_call` hook |
| [ai-raccoon-memory](#ai-raccoon-memory) | Project memory server: search memory first, write durable facts with source paths, watch a docs directory | default | by name |
| [browser-usage](#browser-usage) | Universal browser automation and manual E2E verification via Playwright MCP | default | by name |
| [auto-wm](#auto-wm) | Auto-approve tool calls in partner/away mode | claude-only | by name (`/auto-wm`); installs a `PreToolUse` hook once enabled |
| [documentation](#documentation) | Route to the documentation-workflow member that matches — scaffold the tree, update its documents, or migrate it wholesale | default | by name |
| [review-changes](#review-changes) | Rank a diff's changed units by blast radius and check the riskiest are tested | default | by name |
| [explore-codebase](#explore-codebase) | Orient in an unfamiliar codebase before reading it file by file | default | by name |
| [debug-issue](#debug-issue) | Trace the call chain from a symptom to its entry point before hypothesizing | default | by name |
| [refactor-safely](#refactor-safely) | Enumerate every affected location before a rename, extraction, or removal | default | by name |
| [evidence-first-research](#evidence-first-research) | Produce a dated research record whose findings are graded by how they are known | default | by name |
| [research-record-audit](#research-record-audit) | Re-derive a written record's claims from its cited sources | default | by name |
| [multi-lane-report-assembly](#multi-lane-report-assembly) | Assemble parallel research or review lanes into one evidence-graded record | default | by name |
| [complete-project-scope-code-review](#complete-project-scope-code-review) | Review a whole project through parallel expert lanes, an adversarial pass, and a waved plan | default | by name |
| [code-review-evidence](#code-review-evidence) | Catch claims about wrapped libraries and tests that assert their own input | default | by name |
| [review-flow](#review-flow) | Coordinator-driven PR review: context, change model, parallel lanes, compact comments, learned rules | default | by name |
| [review-gate-diff-verification](#review-gate-diff-verification) | Establish a branch diff's true base before a gate judges it | default | by name |
| [design-gate-audit](#design-gate-audit) | Audit a design doc's acceptance gates before anyone builds against them | default | by name |
| [artifact-verification](#artifact-verification) | Verify specs, docs, manifests and packages that no code test covers | default | by name |
| [documentation-drift-audit](#documentation-drift-audit) | Audit documentation against the real tree and fix only what is verifiably false | default | by name |
| [spec-driven-refactoring](#spec-driven-refactoring) | Gate a large multi-file refactor on a spec, before and after | default | by name |
| [scripts-tooling-refactor](#scripts-tooling-refactor) | Convert a `scripts/` directory into a tested, tooling-language-native layout | default | by name |
| [worktree-agent-isolation](#worktree-agent-isolation) | Give each parallel agent its own git worktree and integrate via PRs | default | by name |
| [pre-push-gate-debugging](#pre-push-gate-debugging) | Debug a blocked pre-push quality gate one lane at a time | default | by name |
| [get-raw-text-search](#get-raw-text-search) | Retrieve the raw output of an asynchronous memory-first text-search capture by pattern or pattern hash | default | by name |
| [sqlite-schema-review](#sqlite-schema-review) | Review SQLite DDL and migrations against scratch-database evidence | opt-in | by name |
| [run-manual-checklist](#run-manual-checklist) | Hand-verify a live build against the project's own checks file, with scripts that validate and summarise the run | opt-in | by name |
| [sqlite-bank-space-diagnosis](#sqlite-bank-space-diagnosis) | Diagnose a bloated SQLite file and its WAL read-only before reclaiming | opt-in | by name |

---

## Setting up and staying current

### welcome-ai-badger

[`SKILL.md`](../features/common/skills/welcome-ai-badger/SKILL.md)

**What it is.** The first-run skill: turns an unscaffolded repository into one with a
project-tailored slice of the ai-badger catalog.

**What it does.** `detect.py` proposes a config from the repo's package/project files and agent
traces; the agent authors `project.summary`, `project.domain`, and `personaRouting` into it;
`validate.py` checks it against `schemas/config.schema.json`; `scaffold.py` then writes
`.ai-badger/` (`config.json`, `manifest.json`, `CLAUDE.md`, `agents/`, `instructions/`,
`invariants/`, `skills/`, `agent-instructions/`, `state.json`) and copies the agent-discovery
files each coding agent looks for (`CLAUDE.md`, `.github/copilot-instructions.md`,
`HERMES.md`, `AGENTS.override.md`, `AGENTS.md`) to their conventional locations.
Codex also receives native skills, personas, MCP and bounded hooks; see
[Codex support](codex.md).

**When to use it.** A repository has never been scaffolded — "welcome-ai-badger", "scaffold this
project", "add agent instructions here", "onboard this repo".

**Shared scopes.** A group of repositories can share one parent `.ai-badger/`: the parent
carries the union of their stacks, each repository keeps its own identity and state, and
`shared_scope.py` enrolls, refreshes and removes members. It also starts a collection from
the parent side: `discover` lists the repositories next to the target and their stacks,
`init` initializes the parent and every member. The how-to is
[share-a-parent-scope-across-repositories.md](how-to/share-a-parent-scope-across-repositories.md).

### den-refresh

[`SKILL.md`](../features/common/skills/den-refresh/SKILL.md)

**What it is.** The update direction of the framework, for a repo `welcome-ai-badger` already
ran on.

**What it does.** `refresh.py` validates `config.json`/`manifest.json`, runs drift detection
against the framework's current catalog, and — if anything drifted — re-scaffolds using the
existing config (no re-detection, no questions). It backs up `.ai-badger/` first and prints a
JSON report (`drift.changed`, `drift.removed`, `drift.orphaned`, `drift.newItems`,
`skillUsage`, …). Seed-once files (`state.json`, `markers-context.json`, `model.json`) and
content between `<!-- ai-badger:keep-start -->`/`<!-- ai-badger:keep-end -->` markers survive
the re-scaffold.

**When to use it.** A `SessionStart` drift notice appeared, a new ai-badger version shipped, or
someone asks to "refresh"/"update ai-badger".

### feed-badger

[`SKILL.md`](../features/common/skills/feed-badger/SKILL.md)

**What it is.** The reverse of `welcome-ai-badger`: harvests project-local improvements back
into the framework catalog.

**What it does.** `detect_additions.py` diffs `.ai-badger/` against `manifest.json` to list
`new` and `changed` candidates; the agent classifies each as agnostic, generalizable, or
project-specific, generalizes the keepers (strips repo names, domain nouns, absolute paths),
and writes them into a framework checkout under `features/{stack}/{feature}/`. `open_pr.py`
then stages exactly the declared paths (literally, into a clean index), scans what it staged for
credential-shaped literals and — if clean — opens a **draft** PR (`git` branch/commit/push plus
`gh pr create --draft`).

**When to use it.** Something learned in this repo — a new skill, persona, invariant,
instruction, or fix — is project-agnostic and worth contributing back.

### simplified-technical-english

[`SKILL.md`](../features/common/skills/simplified-technical-english/SKILL.md)

**What it is.** The ASD-STE100 Simplified Technical English writing rules, adapted to messages from an agent to the user.

**What it does.** Gives a message shape (result, warnings, evidence, decisions, next step), a procedure shape with each warning above its step, and one rule for each of the nine STE sections. Code, commands, paths, identifiers and quoted error text stay unchanged. The `simplified-technical-english` invariant, first in every agent file, tells agents to use it.

**When to use it.** Writing a response, a report, a status update, a question or a hand-back to the user.

### humanizer

[`SKILL.md`](../features/common/skills/humanizer/SKILL.md)

**What it is.** Anti-AI writing and natural voice editing skill grounded in empirical text detection research.

**What it does.** Applies the numbered humanization levers in its `SKILL.md` (burstiness injection, anti-vocabulary/n-gram purge, zero em-dash rule, active clause conversion, structural flattening, specificity insertion) and a two-pass self-audit protocol to make AI-generated or edited prose sound natural, human, and direct.

**When to use it.** Writing or editing documentation, READMEs, tutorials, how-tos, release notes, or PR descriptions.

### archify

[`SKILL.md`](../features/common/skills/archify/SKILL.md)

**What it is.** The catalog's diagram authoring tool: the vendored upstream Archify skill
(MIT, pinned at v2.16.0) renders typed JSON into a self-contained interactive HTML diagram,
validated by its own checker before delivery. It covers architecture, workflow, sequence,
data-flow and lifecycle diagrams, reads repository evidence when the diagram must reflect real
code, and converts Mermaid input. Node.js 18+ is its only runtime requirement, declared as a
`system` dependency; Mermaid remains the fallback when Node or the skill is unavailable, when
the diagram must render inline in committed Markdown, or when the user asks for text.

**What it does.** `node bin/archify.mjs validate <type> <candidate.json> --quality showcase --json`
checks a candidate; `deliver` is the final acceptance command and freezes the specification bytes
into the artifact with a SHA-256 receipt; `visual-check` collects optional browser evidence.
`vendor.json` pins the vendored packet to the v2.16.0 release asset and
`tooling/vendor_archify.py --check` verifies the tree offline, while re-vendoring against a new
upstream release is an explicit `--revendor <archify.zip> --expect-sha256 <sha>` PR.

**When to use it.** "draw the architecture", "diagram this flow", "show the sequence",
"visualize the data pipeline", or converting a Mermaid diagram into a polished, shareable
artifact — see [ADR-0030](adr/0030-vendored-archify-and-diagram-default.md) for why it ships
by default and how it is kept honest.

---

## Running work

### send-message

[`SKILL.md`](../features/common/skills/send-message/SKILL.md)

**What it is.** Agent-to-agent messaging over the machine-wide user-DB message bus: one session
sends, other sessions receive through their delivery hooks.

**What it does.** `send_message.py` writes a schema-conformant message row to the user DB —
targeted 1:1 by session id, broadcast to a whole project, or broadcast to the whole machine —
with the sender's `sessionId` and `projectId` mandatory on every send.

**When to use it.** An agent session needs to reach another agent session, every session in a
project, or every session on this machine without the human relaying between windows.

### multi-agent-communication

[`SKILL.md`](../features/common/skills/multi-agent-communication/SKILL.md)

**What it is.** The coordination protocol for parallel sessions in one project: announce
started work, opened PRs, review requests and merges as project broadcasts, ack each one
once, and never reply to an ack.

**What it does.** Sends `starting`, `pr-opened`, `review-request`, `review-feedback`,
`merged` and `blocked` announcements (taskId, branch, files, PR number) through the
`send-message` transport at package boundaries.

**When to use it.** Two or more agent sessions share a project and must coordinate without
stepping on each other — announcing work, asking for review, and reporting merges to main.

### task

[`SKILL.md`](../features/common/skills/task/SKILL.md)

**What it is.** The day-to-day orchestration skill: runs one backlog task end to end as a
cleanly separated, token-tracked unit of work, delegating planning and review to a
high-reasoning model and implementation to persona-routed agents.

**What it does.** `task_tracker.py` records phase transitions to `.ai-badger/task-tracking/`
(gitignored) so a dead session can be resumed. The skill dispatches implementation subagents per
`personaRouting` in `config.json`, runs the configured `commands.build`/`test`/`lint`, and — when
`sourceControl.platform == "github"` — follows `extensions/github/` for PR-open, review-loop, and
squash-merge.

**When to use it.** "/task \<id\>", "start task X", "work on the next task", "finish this task".

### task-decomposition

[`SKILL.md`](../features/common/skills/task-decomposition/SKILL.md)

**What it is.** The planning half of the `task` pipeline: turns a researched brief into one
validated `task-plan` — a DAG of `step`s, each one lane's dispatch carrying acceptance
criteria whose `check` can go red, real dependencies, effort and owned files. The spec from
`create-task-spec` stays the requirements artifact; the plan is the executable decomposition
that consumes it, and every non-deferred scenario maps to at least one step AC.

**What it does.** Applies the five decomposition rules (granularity, actionability, error
propagation, completeness, stop rules), enforces the join rule for multi-sink workflows, and
records the result through the `task-graph` MCP server (`plan_create` → `steps_ready` →
`plan_export` → `plan_replace`) or the CLI twin
`uv run --script .ai-badger/skills/task-decomposition/scripts/task_graph_cli.py <tool-name> --json <args>`.
With neither available it falls back to a hand-written plan file under
`.ai-badger/task-tracking/plans/`, marked "hand-written — graph off", and never writes
`tracking.db`.

**When to use it.** After analyze, when planning starts: "decompose this", "split this into
steps", "turn the research into a plan".

### change

[`SKILL.md`](../features/common/skills/change/SKILL.md)

**What it is.** The smallest lane, for an edit with no issue or task behind it: fix a unit test,
refactor a method, a rename, a config tweak. It keeps the core of `task` at the size of the
change, and the main agent runs it alone, with no delegation.

**What it does.** Four phases in order: a four-line plan (goal, files, the proof test, and an
impact sweep that searches docs, README, and the repo's VERSION and changelog rules); a review
of that plan; test-first implementation, with the proof test seen failing before the fix; and a
diff review that reads every hunk against the plan. Any change that outgrows one surface, needs
a design decision, or needs another agent's review escalates to `task`.

**When to use it.** Any small, distinct, ad-hoc change, including one requested with "no
ceremony": that request limits how long each phase is, not which phases run.

### quick-task

[`SKILL.md`](../features/common/skills/quick-task/SKILL.md)

**What it is.** The fast lane between "just edit it" and the full `task` pipeline: one focused
change, planned in minutes, verified on the surface it touches, reviewed once, shipped as a
single commit on a branch cut from fresh `main` and merged via PR with auto-merge. No worktree,
no plan document, no multi-lane review, no waiting for review.

**What it does.** Five shape questions gate entry — one sentence, one surface, one commit,
reversible, no rulings needed — and any "no" escalates to `task`. Inside the shape it runs a
minimal three-to-six-bullet plan, a branch cut from freshly pulled `main` (never on `main`, no
worktree), touched-surface tests plus the fast gates, one focused review before the push
(delegated for auth/money/data/contracts), a version bump only when the repo has no auto-bump
chain, docs updated in-branch, and one conventional commit whose PR auto-merges on all-green
with rules bypassed.

**When to use it.** A change small enough to skip the full task pipeline — a dependency bump,
a doc fix, a lint cleanup, a config tweak — as long as the five shape questions all answer yes.

### create-task-spec

[`SKILL.md`](../features/common/skills/create-task-spec/SKILL.md)

**What it is.** Turns a rough idea into an exact specification by interrogating the person for
what they know, rather than drafting something plausible for them to approve. The structure is
Gherkin, and that is load-bearing: the grammar decides which questions must be asked, and an
empty required slot is a question rather than a blank to fill.

Because incompleteness is structural — a `Rule` with no example, an example with no steps —
`scripts/spec_holes.py` can count the outstanding questions, so the loop stops when the document
is complete rather than when the conversation feels finished. Unresolved points go to
`owner-gate-review`; nothing is emitted while a decision card is unanswered.

It emits two files that cannot be derived from one another: a `.feature` behavioural contract,
and a `spec.json` manifest carrying scope, constraints, gate verdicts and deferrals. `task`
accepts the manifest path in place of freeform text. `scripts/render_spec.py` renders either into
a self-contained page for review, with the holes shown rather than merely counted.

Reasoning and prior-art comparison: [`references/why-elicitation.md`](../features/common/skills/create-task-spec/references/why-elicitation.md).

**When to use it.** "spec this out", "create a task spec", "turn this idea into requirements",
"what exactly should we build" — before planning anything too big to describe in one sentence.

### decision-record

[`SKILL.md`](../features/common/skills/decision-record/SKILL.md)

Writes a decision down where the project already keeps decisions. `scripts/detect_formats.py`
reads the tree: an ADR log (found by a numbered record in an `adr`/`decisions` folder, or declared by
`.adr-dir` or `.log4brains.yml`), an OpenSpec, Spec Kit or Kiro spec folder, and which of
`openspec`, `specify`, `adr` and `log4brains` are on PATH. The tree picks the format. A CLI only
decides whether the record is written through it. With both an ADR log and a spec framework, the
spec change carries the requirements and the ADR carries the rationale, each linking to the
other. With neither, the record is a MADR 4 minimal file in `docs/decisions/`. The `task` loop
runs it as the `decision record` step, between plan review and implementation, and the
`record-decisions` invariant states the rule. Research:
[`docs/work/2026-10-23-decision-record-formats.md`](work/2026-10-23-decision-record-formats.md).

**When to use it.** "record this decision", "write an ADR", "open a spec change", or any change
that adds a feature or meaningfully changes how something works, before the first line of code.

### owner-gate-review

[`SKILL.md`](../features/common/skills/owner-gate-review/SKILL.md)

**What it is.** Turns a document's open decisions into a per-decision review form, so a
reviewer's answers come back bound to the decision they belong to instead of as an
unattributable wall of prose.

**What it does.** Writes an HTML review form (from `references/form-template.html`) beside the
document it reviews — one card per decision, with an APPROVE / CHANGE / REJECT / DEFER control
and a notes box. The agent starts a capped, backgrounded watch for the result file the reviewer
saves, then reads it back: every verdict and note matched to its card by id, never by paragraph
order.

**When to use it.** A design, refactor, or review document has decisions that must each be
approved, changed, rejected, or deferred before work is scoped — or pasting a long document into
chat has produced a reply that cannot be matched back to its questions.

![Generated dark-themed review page titled "Fourteen open decisions from the night's work". Each decision is a card with an id such as G1 or W1, a summary of the trade-off, a row of APPROVE / CHANGE / REJECT / DEFER buttons, and a notes textarea. A sticky footer reads "0 of 14 answered" with SAVE FEEDBACK, COPY FEEDBACK, SHOW AS TEXT, and CLEAR ALL buttons.](screenshots/owner-gate-review.png)

*The generated review form for a differential-refactor document: one card per decision, a
verdict row, and a running answered count in the sticky footer.*

### differential-feature-refactor

[`SKILL.md`](../features/common/skills/differential-feature-refactor/SKILL.md)

**What it is.** Produces a **differential document** — what a feature currently has versus what
it will have — before scoping a refactor of something that has drifted from, or was never
reconciled with, its intended design.

**What it does.** Writes `docs/work/YYYY-MM-DD-<feature>-differential.md` from
`references/differential-template.md`, with current-state claims cited `path:line` and one
Undefined-Point (`UP-N`) block per open question, each with exactly three lettered propositions.
It invokes `owner-gate-review` to collect rulings on those points as a generated form, then feeds
the resolved answers into `superpowers:brainstorming` (a refactor specification) and
`superpowers:writing-plans` (an implementation plan) — the differential document is a midpoint,
not the deliverable.

**When to use it.** Two parallel implementations of the same thing exist, code reads as dead but
may be a ratified extension point, an architecture nobody can tell from accumulated cruft, or a
refactor is about to be scoped off review documents instead of decisions.

### design-tests

[`SKILL.md`](../features/common/skills/design-tests/SKILL.md)

**What it is.** Gets a test suite designed and written to one standard — a test earns its place
by failing under a plausible bug — whether or not a target is named, and finishes green rather
than stopping at the first red.

**What it does.** Stage 0 works out a target when none is named (an uncommitted change, a bug
report, a coverage artifact, or a risk-ranked candidate set); Stages 1–4 fix the contract, the
behaviour list, the oracle, and the isolation plan; Stage 5 writes one test at a time, watched
failing before it is made to pass, using `scripts/red_proof.py` to prove RED against existing
production code; Stage 6 self-reviews the result with `review-tests`' own walk and
`scripts/scan_uncontrolled_resources.py`. It shares one ruleset
(`../review-tests/references/`) with `review-tests` rather than duplicating it.

**When to use it.** "write tests for X", "add coverage here", "what should I test", a new
behaviour with no test yet, a bug that needs a reproduction test, or a bare "write some tests"
with nothing named. Not for judging tests that already exist (`review-tests`) or diagnosing one
already-flaky failure (`dotnet-flaky-test-diagnosis`).

### review-tests

[`SKILL.md`](../features/common/skills/review-tests/SKILL.md)

**What it is.** Judges tests that already exist against one shared ruleset and hands back an
improvement plan — green is the symptom, not the verdict — and never writes a fix itself.

**What it does.** Resolves its scope from a directory, a file list, a diff/PR/branch, or a named
symbol, and refuses to run with nothing named. Walks the suite cheapest-falsifier-first across
nine passes (0–8): can the suite claim anything, can any test fail, determinism, name-vs-body,
oracles, doubles, states/wiring, cost/hygiene, then the verdict. Reads
`references/walk-review.md` and the matching `kind-*.md`/`stack-*.md` files only when a pass or
a finding needs them, and writes one fixed-column improvement plan per
`references/plan-format.md`.

**When to use it.** Reviewing a PR or diff that changes test files, checking whether an existing
test suite actually covers its contract, finding flaky/non-deterministic tests, or converting
vague "we need better tests" requests into actionable improvement tasks. Not for designing a
new suite from scratch (`design-tests`) or writing the production fixes.

### code-review-checklist

[`SKILL.md`](../features/common/skills/code-review-checklist/SKILL.md)

**What it is.** An aviation-style preflight checklist for reviewing a PR or diff: sequential
phases, each item a concrete pass/fail check rather than an impression.

**What it does.** The `SKILL.md` itself is the checklist — pre-takeoff gates (build, test, lint,
no hardcoded secrets, VERSION bumped), architecture and layering, TDD compliance, security,
client-server contract alignment, accessibility, and a post-merge smoke test. A
`<!-- MERGE_EXTENSIONS -->` marker lets `scaffold.py` merge in stack-specific phases from
`extensions/<stack>/` (dotnet, react, cosmos, azure, ts, mcp); project-specific checks go in a
seed-once `project-local.md`.

**When to use it.** Reviewing a PR before approving, a milestone or sprint review, self-review
before `git push`, or checking a subagent's output before merging.

---

## Keeping the agent honest

### prompt-markers

[`SKILL.md`](../features/common/skills/prompt-markers/SKILL.md)

**What it is.** A small set of one- or two-word prefixes — `h:`/`hint:`, `f:`/`feedback:`,
`e:`/`extension:`, `q:`/`queue:`, `i:`/`important:` and `i!:`/`important!:`. You can put one at the start of a prompt to give the agent an explicit,
machine-detectable signal instead of relying on it to infer intent from phrasing.

**What it does.** A `UserPromptSubmit` hook (`scripts/user_prompt_hook.py`) reads the prompt,
matches it case-insensitively against the prefixes declared in `markers-context.json`, and — on
a match — appends the marker's instruction text via the hook's `additionalContext` field (never
prepends or rewrites, so prompt caching stays intact). When a `.ai-badger/` directory exists
above the prompt's `cwd`, the detection is also logged to the `marker_state` table in the
project tracking DB (`.ai-badger/task-tracking/tracking.db`).

A `!` between the alias and the colon (`f!:`, `queue!:`) makes any marker interrupt-grade: the
agent stops and handles it before the work in flight instead of queueing it. `i!:` is exactly
`i` plus `!`. The prefixes, their meanings and the injected text live in `markers-context.json`.

**When to use it.** A prompt starts with one of the six prefixes, or someone asks to add,
change, or inspect a marker.

### commit-reminder

[`SKILL.md`](../features/common/skills/commit-reminder/SKILL.md)

**What it is.** A command, not a gate: watches uncommitted work accumulate and tells the agent
to commit before it is lost — it never blocks or denies the tool call that triggered it.

**What it does.** A `PostToolUse` hook (`commit_reminder_hook.py`) runs `git status --porcelain`
after every edit-shaped tool call and fires once the file count first crosses a threshold
(`AI_BADGER_COMMIT_REMINDER_THRESHOLD`, default 5) and again on each new high. After three
unanswered firings the project's entry is marked at risk; `scripts/ensure_committed.py` reports
every at-risk project — path, session, and how long — to a parent session that can take over,
commit, or stop the agent.

**When to use it.** Several edits have landed with no commit in between, or a subagent may be
stuck and about to lose its work — "did that agent commit?", "is anything at risk?".

### test-economy

[`SKILL.md`](../features/common/skills/test-economy/SKILL.md)

**What it is.** A command, not a gate: counts full-suite test runs per session and commands the
test-run economy once they repeat — it never blocks the tool call that triggered it.

**What it does.** A `PostToolUse` hook (`suite_economy_hook.py`) classifies every shell command
as a test run (full or filtered), counts full-suite runs per project and session, and fires on
the run past the budget (`AI_BADGER_TEST_ECONOMY_MAX_FULL`, default 2 allowed — the nudge lands
on the 3rd); from the escalation bar (default 5) every further full run nags with the STOP form.
Filtered runs (a path, `-k`, `--filter`) never count. The message names the local gate wiring it
detected (lefthook, pre-commit, husky, a git pre-push hook) so the CI-dead branch is actionable.

**When to use it.** Deciding what to run locally for a change (modified surface plus consumers,
once), what to leave to CI (the full suite, when CI is alive), and what to do when CI is dead —
hooked-up gates once, else one manual full-suite run before push. Deliberate flake diagnosis is
the one exempted repetition.

### call-behaviorist

[`SKILL.md`](../features/common/skills/call-behaviorist/SKILL.md)

**What it is.** An off-by-default audit log for ai-badger's own machinery, so "did that hook
fire?" has an answer instead of a guess.

**What it does.** `python3 .../behaviorist.py on [DURATION]` switches on logging for up to 24h;
every wired ai-badger hook then appends a compact JSON record (`component`, `event`, `version`,
`project`) to the `hook_audit` table in `~/.ai-badger/debug/audit.db`. `behaviorist.py analyze --json` compares what a
project **registers** (`.claude/settings.json`, `.ai-badger/hooks/hooks.json`) against what was
**observed**, and returns findings — `never_observed`, `version_skew`, `always_skipped`,
`unexpected_component` — plus a health verdict of `ok`/`warn`/`degraded`/`unknown`.

**When to use it.** "Did that hook even run?", "why is the drift notice silent?", "enable debug
logging" — or producing a health report on ai-badger's own hooks in this project.

### auto-wm

[`SKILL.md`](../features/claude/skills/auto-wm/SKILL.md) — **claude-only**

**What it is.** Autonomic Work Mode: auto-approves most tool calls, in two variants — **partner**
(someone is at the keyboard, questions are left alone) and **away** (nobody is, questions are
denied outright).

**What it does.** `/auto-wm [partner|away DURATION|off|status|forget]` writes an `awm_state` row
in `~/.ai-badger/ai-badger.db` for the project it was run in (mode, expiry, capped at 12h). A
`PreToolUse` hook (`awm_gate.py`) then auto-approves calls inside that project, except a denylist
(destructive shell commands, force-pushes, network egress, writes outside the project) which
always falls through to the normal permission prompt; every decision is logged to the
`awm_decisions` table (rows older than 60 days are pruned).

`forget [PATH] [--force]` (0.75.0) removes an entry outright — `disable` only flips one off, so
without it `awm_state` accumulates a row for every directory AWM was ever enabled in,
including deleted worktrees. It refuses a live window unless forced.

**State is per project** (0.74.0). Each entry carries its own mode and its own clock, so two
checkouts can be armed at once and `off` in one leaves the other running. Before that a single
scope meant enabling AWM in a second repo silently disarmed the first — and the `UserPromptSubmit`
banner ignored scope entirely, announcing away mode in projects where the gate denied every call
(#296). Both hooks now read the same entry.

The state **store** is machine-wide (the user-level DB), not project-scaffolded — the skill files are versioned per
project so `den-refresh` updates them, but they must be copied to `~/.claude/skills/auto-wm/` by
hand once, and re-copied after an update that touches `hooks/`.

**When to use it.** "Enable autonomic/autonomous work mode", "/auto-wm", "partner mode", "work
by yourself for N hours", "no one will be around to approve/answer" — or to check status, switch
modes, or turn it off.

---

## Keeping the instructions true

### maintain-agent-instructions

[`SKILL.md`](../features/common/skills/maintain-agent-instructions/SKILL.md)

**What it is.** Reconciles agent instruction files — `CLAUDE.md`, `copilot-instructions.md`,
`AGENTS.md`, path-scoped instruction files — against each other and against a machine-readable
policy model, instead of hand-editing each one and letting them drift.

**What it does.** `node scripts/validate-agent-instructions.mjs` and
`scripts/check-agent-drift.mjs` (stdlib Node 18+, no dependencies) read the model at
`.ai-badger/agent-instructions/model.json` and report precise file/rule failures. The agent then
updates the model if policy changed, edits the smallest affected instruction file, and reruns
both scripts until they pass.

**When to use it.** Agent instruction files have drifted from each other or from the policy
model, or validation/drift checks fail in CI.

### mcp-index

[`SKILL.md`](../features/common/skills/mcp-index/SKILL.md)

**What it is.** Manages the MCP tool index — which tools exist, their tags, and their
intent — that a hook reads to recommend tools per turn instead of every MCP server's full tool
list bloating the system prompt.

**What it does.** `mcp_index.py init`/`update`/`tag`/`intent`/`list`/`validate`/`migrate` write
and curate `.ai-badger/mcp-tools.json`: each tool's tags (from a closed taxonomy), a one-sentence
intent, and each server's `status` (`ok`, `disabled`, `empty`, `unauthenticated`, …).
`init --discover` and `update --discover` (0.200.0, stdlib stdio client) additionally start each
configured server and ask it for its own tool list, so a server that lists no tool names still
gets indexed; they resolve `claude.ai` synced plugins since 0.200.1. Discovery runs each server's
configured command, so use it only on a project whose `.mcp.json` you trust. The
`ai_badger_hooks.py` plugin's `pre_llm_call` hook reads that file, extracts terms from the user's
message, and injects the top-matching tool recommendations as context on the next turn.

**When to use it.** The agent keeps picking the wrong MCP tool, server tool definitions are
bloating the prompt, or MCP servers were just added or removed.

---

### ai-raccoon-memory

[`SKILL.md`](../features/common/skills/ai-raccoon-memory/SKILL.md)

**What it is.** The AiRaccoon memory server (`ai-raccoon`, MCP stdio): semantic search
over committed project memory and a shared promotion tier, durable-fact writes that carry
source paths, workspace outboxes for in-progress notes, and directory watching that mirrors a
docs tree into memory.

**What it does.** The watch-on-docs ritual runs first — `get_watch_status(project_id)`, and
`add_watch` when the docs directory is not watched — then search-first:
`query(project_id, scope=all)` with 2-3 formulations before web search, code search,
or asking the user. Results escalate by outcome: a decisive hit is cited as evidence, a
partial hit gets one targeted external search, and a miss gets an external search followed by
a `add_memory` of the finding (source path included). Durable cross-project facts are
promoted with `share_memory`, never automatically.

**The per-prompt hook (0.178.0).** The skill also ships `memory_context_hook.py`, which
searches memory before the model sees each gated prompt and injects a "Memory context" block,
the same one pi's `mem-based-rag` produces. It runs on Claude Code, on Copilot CLI (flat
`additionalContext`, and only in a repo listed in `trustedFolders`) and in Hermes CLI sessions,
never on pi. Every run spawns the `ai-raccoon` proxy once and never touches its token. Only when
you opt in (`AI_BADGER_ALLOW_THIRD_PARTY=1` with `OPENROUTER_API_KEY` set, and no `dataPolicy`
lock in the project's config) do an OpenRouter planner and the Jev scorer turn one search into
several (90 s cap, 25 s under Hermes), sending the gated prompt plus the matched memory and
source-code excerpts to OpenRouter. Otherwise (the default since 0.185.0) it runs one local
search capped at 5 s; see [data access](reference/data-access.md). `AI_BADGER_MEMORY_CONTEXT=0` turns the hook off. The
skill's section 8 and [ADR-0031](adr/0031-per-prompt-memory-context-through-the-ai-raccoon-proxy.md)
carry the details.

**Companion plugins.** The public repo
[ai-raccoon-integrations](https://github.com/Arasz/ai-raccoon-integrations) ships Claude plugins
for ai-raccoon: `raccoon` (skills), `raccoon-stats` and, later, `raccoon-rag`. They do not
change this skill. With `raccoon-rag` installed, set `AI_BADGER_MEMORY_CONTEXT=0` so one prompt
gets one memory-context block; the skill's section 8 has the details.

**When to use it.** Any session in a project that has the server installed — the MCP entry is
declared when `ai-raccoon` is on PATH. Install it with
`dotnet tool install -g ai-raccoon`.

---

### browser-usage

[`SKILL.md`](../features/common/skills/browser-usage/SKILL.md)

**What it is.** Universal browser automation and manual E2E verification skill using Playwright MCP (`@playwright/mcp`).

**What it does.** Employs a text-first architecture based on structured accessibility tree snapshots and element reference tokens (`[ref=eN]`), enabling LLMs to navigate, click, fill forms, handle dialogs, take screenshots, monitor network requests, and execute custom Playwright scripts without requiring vision models.

**When to use it.** Interacting with live web applications, running manual E2E verification journeys, reproducing browser-specific issues, inspecting network traffic/console errors, and asserting accessibility landmarks across UI states.

---

## Formerly opt-in, now shipped

The skills below were `optIn` until 0.169.0, when the catalog moved to `default`
([ADR-0028](adr/0028-all-catalog-skills-ship-by-default.md)). They now arrive with every
scaffold; a project that does not want one declines it by name in `config.exclude.skills` — see
the opening of this page for both edits, and
[`authoring-a-feature.md`](authoring-a-feature.md#default-or-optin) for the mechanism.
The two sqlite skills keep `optIn` and are listed under [Still opt-in](#still-opt-in).

### documentation

[`SKILL.md`](../features/common/skills/documentation/SKILL.md)

**What it is.** The documentation workflow as one gateway: a registered router skill whose
`manifest.json` names the three specialized members — `scaffold-documentation`,
`update-documentation` and `migrate-documentation` — living under its `references/`.

**What the members do.** `scaffold-documentation` creates the canonical `docs/` tree, not any
document in it. `update-documentation` is the steady-state half: documentation changes to match
something that already changed, and every new page gets decided a home before it is written.
`migrate-documentation` is the one-off half: an existing tree reorganised wholesale, resumably,
with accuracy established before anyone relies on it.

**When to use it.** A repository has no docs tree (scaffold), a doc contradicts the code or a
change landed without its page (update), or hundreds of files with no structure (migrate).
Naming any absorbed member name in config resolves to this gateway.

### review-changes

[`SKILL.md`](../features/common/skills/review-changes/SKILL.md)

**What it is.** Risk prioritization for a diff: rank changed units by blast radius, then check
whether the riskiest ones are actually covered. It composes with `code-review-checklist` rather
than replacing it — the checklist runs the mechanical gates, this decides where attention goes.

**When to use it.** "Is this safe to merge", "what's the blast radius", "did anything untested
change".

### explore-codebase

[`SKILL.md`](../features/common/skills/explore-codebase/SKILL.md)

**What it is.** Orientation: establish the shape, the module boundaries and the entry points,
then follow one real path end to end before reading anything else.

**When to use it.** Arriving at an unfamiliar codebase, or an unfamiliar region of a known one,
where the question is *what is here* rather than *where is this specific thing*.

### debug-issue

[`SKILL.md`](../features/common/skills/debug-issue/SKILL.md)

**What it is.** The tracing step of debugging: walk the call chain from symptom to entry point
before forming a hypothesis.

**When to use it.** A bug report or failing test names a symptom and the code path producing it
is not yet known.

### refactor-safely

[`SKILL.md`](../features/common/skills/refactor-safely/SKILL.md)

**What it is.** Preview, apply, verify: enumerate every affected location before the first edit,
and confirm a removal has zero *reachable* callers rather than zero grep hits.

**When to use it.** A rename that spans call sites, an extraction that changes a signature, or a
removal that might delete something still in use.

Each of those last three names an accelerated path through a code-graph MCP server and a
baseline that needs none. Their workflows derive from the skill templates the
`code-review-graph` project auto-installs (MIT, © 2026 Tirth Kanani), rewritten to be
tool-agnostic — which is also why they were `optIn`: a project already running that tool
receives its own copies, and ai-badger did not contend for the same files uninvited. Since
0.169.0 they ship by default (ADR-0028); a project already running `code-review-graph` can
decline any of the three with `config.exclude.skills`.

### evidence-first-research

[`SKILL.md`](../features/common/skills/evidence-first-research/SKILL.md)

**What it does.** Produces a dated research record under `docs/work/` where every finding is
graded by *how it is known* — `MEASURED`, `READ`, `INFERRED`, `UNVERIFIED` — plus a
self-contained HTML view rendered outside the repository.

**What it actually changes on disk.** One markdown record you commit, and one HTML file in a temp
directory that you do not. `scripts/render_report.py` refuses a target inside the repo: the record
is the artefact, and a committed view becomes a second source of truth nobody can date.

**When to use it.** A question whose answer someone will act on or quote — a benchmark, an option
comparison, "is this worth doing". Not for locating code (`explore-codebase`), tracing one symptom
(`debug-issue`), or judging a diff (`review-changes`).

**Why the grading is enforced rather than encouraged.** The renderer refuses a record with an
ungraded finding, an unknown grade, or a `MEASURED`/`READ` claim carrying no `**Evidence:**` line —
so a clean render is itself a check. `UNVERIFIED` deliberately requires nothing: every requirement
attached there makes silence cheaper than admission, and a gap that simply goes unmentioned reads
to the next person as a gap nobody had a concern about.

Five chart kinds (`provenance`, `bars`, `line`, `matrix`, `range`) render as inline SVG with no
external hosts. The provenance chart is drawn first and always, including grades with zero
findings — a mix of one `MEASURED` and nine `INFERRED` is a hypothesis, not a finding, and the
reader needs to see that before the conclusion.

### research-record-audit

[`SKILL.md`](../features/common/skills/research-record-audit/SKILL.md)

**What it is.** The adversarial counterpart to `evidence-first-research`: it re-derives every
load-bearing claim in a written record from the cited primary sources instead of trusting the
record's own account of them. Quotes are checked verbatim, `MEASURED` claims are re-run, and the
grades themselves are audited for honesty.

**When to use it.** A research record, findings document, review write-up or incident report is
about to be acted on or quoted, and nobody has checked it against its sources.

### multi-lane-report-assembly

[`SKILL.md`](../features/common/skills/multi-lane-report-assembly/SKILL.md)

**What it is.** Merges the output of parallel research or review lanes into one graded record. It
lifts each `### F# — <claim> [GRADE]` block verbatim from the lane's authoritative full summary
rather than the truncated delegation transcript, truncates at an embedded `## Still open` header,
dedupes cross-cutting themes, and renumbers with a pass over the stale cross-references.

**When to use it.** Two or more dispatched lanes have each returned graded finding blocks that
have to become a single deliverable a strict renderer will parse.

### complete-project-scope-code-review

[`SKILL.md`](../features/common/skills/complete-project-scope-code-review/SKILL.md)

**What it is.** A review campaign for a whole codebase rather than a diff. It measures a
ground-truth baseline, derives its lane roster from the repository instead of a fixed list,
dispatches read-only expert lanes on the evidence-first grade contract, integrates them, then
runs an adversarial pass whose job is to falsify the record and publish what it refuted.
Severity is calibrated against the live system — a defect that has never fired is real but is
not a hotfix — and the plan that follows is itself reviewed twice before anyone builds. Its
`references/` carry the eight failure modes it exists to catch: circular benchmarks, vacuous
gates, specifications that encode the defect, join defects, in-sample numbers, findings that
turn out to be refutations, silent ratchets, and expectations pinned where they should be
derived. Stack, agent and platform specifics arrive from config-gated extensions.

**When to use it.** The whole project is the target and the findings will become work someone
implements. For one diff, use `review-changes` with `code-review-checklist`; for one design
document's gates, `design-gate-audit`.

**Replaces `parallel-expert-review`,** whose lane-dispatch job is this skill's Phase 1 and whose
plan-review variant is its Phase 5.

### code-review-evidence

[`SKILL.md`](../features/common/skills/code-review-evidence/SKILL.md)

**What it is.** A companion to `code-review-checklist` and `review-changes` aimed at one question:
is this claim evidence, or is it a restatement? It catches behaviour claims about wrapped
third-party code — native extensions, SDKs, CLIs — taken from the wrapper's own comments or from
the feature spec, and integration tests that assert values the method under test constructed.

**When to use it.** Reviewing code that wraps an external library, SDK or CLI, or judging whether
a test harness would actually catch a regression.

### review-flow

[`SKILL.md`](../features/common/skills/review-flow/SKILL.md)

**What it is.** A coordinator-driven pull request review: gather context, build a change model,
run parallel review lanes, check global scope, post compact GitHub comments, and carry learned
review rules across rounds. Design: [ADR-0051](adr/0051-review-flow-coordinator.md). How it
works, with diagrams: [explanation/review-flow.md](explanation/review-flow.md).

**When to use it.** A pull request needs an end-to-end review, or a re-review after changes.

### review-gate-diff-verification

[`SKILL.md`](../features/common/skills/review-gate-diff-verification/SKILL.md)

**What it is.** Establishes that a branch diff is real before a review gate judges its contents.
A moved `origin/main` produces phantom `D`/`M` rows; `git show --name-status` greps that are not
anchored after the status tab match the wrong thing; build output under `bin`/`obj` pollutes
symbol greps; and a committed plan document can differ from the amended version that was accepted.

**When to use it.** Immediately before a code-review, phase or plan-versus-implementation gate
reads a diff.

### design-gate-audit

[`SKILL.md`](../features/common/skills/design-gate-audit/SKILL.md)

**What it is.** Audits a design document's acceptance-criteria table before implementation starts.
Each gate row answers two questions: would it fail if the feature were broken (honest), and does
the test file, framework or seam it names actually exist (feasible) — established by reading the
real test project, never taken from the document.

**When to use it.** A design document's gates need checking for vacuous negatives, timing-window
vacuity, port races, environment poisoning or unprovable real-time halves.

### artifact-verification

[`SKILL.md`](../features/common/skills/artifact-verification/SKILL.md)

**What it is.** The verification playbook for work products no code test covers — specs,
documents, manifests, generated files, published packages. It reaches for the workflow's own
checker first (`spec_holes.py` for a `create-task-spec` spec, for instance) rather than inventing
a parallel one, reviews manual fresh-install protocols against a false-pass checklist, and
separates a mid-workflow red that is expected from a real failure.

**When to use it.** Something claims to be done, the evidence matters, and `pytest` or
`dotnet test` does not apply to it.

### documentation-drift-audit

[`SKILL.md`](../features/common/skills/documentation-drift-audit/SKILL.md)

**What it is.** Audits documentation against the tree it describes — scaffolder behaviour,
manifests, hook registration, config schemas — and sorts every claim into exactly one bucket:
verifiably false, design position, ambiguous, or historical record. Only the verifiably false
bucket is edited; the rest are reported for a person to rule on.

**When to use it.** A feature just merged and the user docs or `CLAUDE.md` need checking against
it, or a document claims something about what the code does or ships.

### spec-driven-refactoring

[`SKILL.md`](../features/common/skills/spec-driven-refactoring/SKILL.md)

**What it is.** Two review gates around a large refactor: before implementation, that the written
spec is internally consistent and matches the real codebase; after it, a consistency and quality
review. Schema migrations, concept renames and structural reorganisations carry more surface area
for a stale assumption than a normal feature does.

**When to use it.** A refactor, migration or codebase-wide rename, or any change touching five or
more files across schemas, scripts, tests and documentation.

### scripts-tooling-refactor

[`SKILL.md`](../features/common/skills/scripts-tooling-refactor/SKILL.md)

**What it is.** Turns an accumulated `scripts/` directory into a maintained one: non-native
scripts converted to the repo's own tooling language, logic moved into `src/` behind thin wrappers
that keep the call sites working, tests written first, and dead scripts pruned only on usage
evidence — every reference classified live or historical before anything is deleted.

**When to use it.** Converting shell scripts, splitting logic out of a monolithic entrypoint, or
removing scripts nothing appears to reference any more.

### worktree-agent-isolation

[`SKILL.md`](../features/common/skills/worktree-agent-isolation/SKILL.md)

**What it is.** Runs several coding agents in parallel, each in its own git worktree branched from
`origin/main`, integrating through pull requests. The main checkout stays read-only, so agents
neither collide on shared build artefacts nor race each other's edits.

**When to use it.** Multiple independent tasks can run at once, or the instruction is "worktrees
only", "agent isolation", "parallel workstreams" or "don't touch main".

### pre-push-gate-debugging

[`SKILL.md`](../features/common/skills/pre-push-gate-debugging/SKILL.md)

**What it is.** An operating guide for a heavy local pre-push gate — a lefthook hook running docs,
unit, end-to-end, infrastructure and frontend lanes. Read the gate's own logs before anything
else, reproduce one lane at a time rather than the whole gate, and build a manual repro harness
when a lane's buffered output hides the real error.

**When to use it.** A pre-push quality gate is blocking `git push`, or one lane fails and the hook
output does not say why.

### git-work

[`SKILL.md`](../features/common/skills/git-work/SKILL.md)

**What it is.** Git work outside the quality gate: non-fast-forward push recovery with the
force-with-lease decision, branch-protection and auth rejections, crashed-hook replay, CI failure
triage (`gh run view --log-failed`, reproduce-vs-rerun, env-only failures, flake attribution), the
draft-to-squash PR lifecycle with reviewer-quota fallback, squash-merge conventions, and
join-time conflict resolution on plain branches — with worked cases from this repo's history in
`references/case-playbooks.md`.

**When to use it.** A push fails for a reason the quality gate did not cause, CI goes red on a
pushed branch, or a PR moves through review and merge outside the tracked-task flow.

---

## Still opt-in

The two skills below keep `scope: optIn` ([ADR-0029](adr/0029-sqlite-skills-stay-opt-in.md)):
they are specific to a SQLite-backed project, so they are not written into a repo until its
`config.include.skills` names them. Ask for one with the edit at the top of this page, or
decline it explicitly — and note that `den-refresh` lists any opt-in skill a project has not
installed, so nobody has to know these exist in advance.

### run-manual-checklist

[`SKILL.md`](../features/common/skills/run-manual-checklist/SKILL.md)

**What it is.** The general rules for a hand-run pass over a live build: record the command and
the evidence behind every item, derive facts instead of pinning them, make every item able to
fail, and never inherit an earlier verdict. The checks belong to the project, in a checks file it keeps
in its own docs; the skill requires that file's path, and `init` writes the first one.
`scripts/checklist.py` validates the checks file (`check`), starts a run and derives its facts
(`new-run`), and validates and summarises a filled run (`report`).

### sqlite-schema-review

[`SKILL.md`](../features/common/skills/sqlite-schema-review/SKILL.md)

**What it is.** Review for SQLite DDL, on-open migrations, unique indexes and insert-path dedup
logic, under one rule: every claim about semantics — `ON CONFLICT` scope, `last_insert_rowid`
staleness, when a trigger fires and what a failure inside one does, how a UNIQUE index treats
`NULL` — is verified against a scratch database rather than accepted from the plan, the PR or the
documentation.

**When to use it.** A change touches SQLite schema, a migration that runs on open, a unique index,
or the dedup logic on an insert path.

### sqlite-bank-space-diagnosis

[`SKILL.md`](../features/common/skills/sqlite-bank-space-diagnosis/SKILL.md)

**What it is.** Diagnoses a bloated SQLite file or write-ahead log read-only first: snapshot the
file, measure per-table space with `sqlite3_analyzer`, run `PRAGMA wal_checkpoint(TRUNCATE)` on
the snapshot to size the checkpoint debt, and `VACUUM INTO` to quantify what the freelist would
give back — all before the live file is touched. It also covers WAL growth under connection
pooling and the `vec0` chunk `count(*)` trap.

**When to use it.** A SQLite bank file or its WAL has grown large and neither the cause nor a safe
way to reclaim the space is established.

---

## Related docs

- [`framework-architecture.md`](framework-architecture.md) — the catalog model these skills are
  filed under, and the script-vs-agent split each one follows.
- [`getting-started.md`](getting-started.md) — `welcome-ai-badger` and `den-refresh` walked end
  to end with real command output.
- [`README.md`](README.md) — the full documentation map.
