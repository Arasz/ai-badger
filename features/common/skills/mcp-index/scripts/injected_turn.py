"""Whether a submitted prompt was written by a harness rather than typed by the user."""
from __future__ import annotations

#: The first line of the block this hook injects. It is also the guard's own prefix: a
#: host that renders the block back as a prompt must not send the hook searching for the
#: identifiers inside the block it just produced.
BLOCK_HEADER = "Memory context (racmem query, snippets — query: "


# Turns a harness writes, not a person: a prompt starting with one is never searched.
INJECTED_PREFIXES = (
    BLOCK_HEADER,
    "Memory context (ai-raccoon query, snippets — query: ",
    "<task-notification>",
    "<agent-message from=",
    "<cross-session-message from=",
    "[Cross-session idle notice]",
    "[SYSTEM NOTIFICATION",
    "Another Claude session sent a message:",
    "[Subagent hand-back]",
    "<system-reminder>",
)


# ECMAScript WhiteSpace and LineTerminator: what JS `.trim()` and `\s` match.
JS_SPACE = ("\t\n\v\f\r   "
            + "".join(chr(c) for c in range(0x2000, 0x200B))
            + "    　﻿")


REMINDER_OPEN, REMINDER_CLOSE = "<system-reminder>", "</system-reminder>"


def js_trim(text: str) -> str:
    """JS `String.prototype.trim`: strips `JS_SPACE`, unlike `str.strip()`."""
    return text.strip(JS_SPACE)


def without_reminders(prompt: str) -> str:
    """*prompt* trimmed, minus leading closed `<system-reminder>` blocks; "" when one is unclosed."""
    text = js_trim(prompt or "")
    while text.startswith(REMINDER_OPEN):
        end = text.find(REMINDER_CLOSE)
        if end == -1:
            return ""
        text = js_trim(text[end + len(REMINDER_CLOSE):])
    return text


def injected_turn(prompt: str) -> bool:
    """True when *prompt* is harness-written: only reminder blocks, or, after them, text that
    starts with one of `INJECTED_PREFIXES`."""
    if not js_trim(prompt or ""):
        return False
    text = without_reminders(prompt)
    return not text or text.startswith(INJECTED_PREFIXES)
