"""Hook matchers follow the rules each host documents.

The matcher rules come from each host's docs (see hook_matcher_rules). pi's bridge is covered in
features/pi/tests/hook-bridge.test.ts; Hermes has no matcher and filters by name in its plugin.
"""
from __future__ import annotations

import json
import re
from pathlib import Path


from hook_matcher_rules import claude_is_exact, claude_matches, copilot_matches


CLAUDE_TOOLS = {"Agent", "Bash", "Edit", "Glob", "Grep", "MultiEdit", "NotebookEdit", "Read",
                "Write"}
# Another host's spelling of a read tool; an exact-match token Claude never delivers is inert there.
OTHER_HOST_TOOLS = {"ReadFile"}


def _load(root: Path, rel: str) -> dict:
    return json.loads((root / rel).read_text(encoding="utf-8"))


# ------------------------------------------------------------------ the rules themselves
def test_claude_rule_reproduces_the_documented_examples():
    assert claude_matches("Bash", "Bash")
    assert claude_matches("Edit|Write", "Write") and claude_matches("Edit, Write", "Edit")
    assert not claude_matches("Bash", "BashOutput")
    assert claude_matches("^Notebook", "NotebookEdit")
    assert claude_matches("Edit.*", "NotebookEdit")
    assert claude_matches("mcp__memory__.*", "mcp__memory__create_entities")
    assert not claude_matches("mcp__memory", "mcp__memory__create_entities")
    assert not claude_matches("query", "mcp__ai-raccoon__query")


def test_copilot_rule_is_a_whole_name_regex():
    assert copilot_matches("bash|Bash", "bash")
    assert not copilot_matches("bash", "bash2")
    assert not copilot_matches("query", "ai-raccoon-query")


def test_no_exact_matcher_names_a_tool_claude_never_delivers(root):
    """An exact-match token that is no Claude tool is an MCP name written bare: it matches nothing."""
    source = _load(root, "features/common/hooks/hooks.json")["hooks"]
    stray = []
    for event in ("PreToolUse", "PostToolUse"):
        for entry in source.get(event, []):
            matcher = entry.get("matcher") or ""
            if not claude_is_exact(matcher):
                continue
            stray += [(event, token.strip()) for token in re.split(r"[|,]", matcher)
                      if token.strip() not in CLAUDE_TOOLS | OTHER_HOST_TOOLS]
    assert stray == []
