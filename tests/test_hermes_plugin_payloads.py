"""Hermes plugin callback payload adaptation (features/common/hooks/ai_badger_hooks.py).

Hermes invokes plugin callbacks with the payload shapes from model_tools
_emit_post_tool_call_hook / agent conversation loop / hooks.py _DEFAULT_PAYLOADS:
- post_tool_call: function_name, function_args, result, session_id, duration_ms, status, ...
  (the shell-hook spelling tool_name/args/cwd is NOT what the plugin emitter sends)
- pre_llm_call: session_id, user_message, conversation_history, is_first_turn, model, platform
- on_session_start: session_id

The observers must accept these verbatim (keyword args) and behave identically to
the legacy tool_name/args spelling. No cwd arrives in any payload — callbacks fall
back to os.getcwd() (the session process cwd), matching pre_llm's pop side.
"""
# pylint: disable=redefined-outer-name  # module-local fixture reuse; see pyproject.toml
from __future__ import annotations

import pytest


@pytest.fixture
def hooks(load_script):
    """Load a fresh copy of the Hermes plugin module."""
    return load_script("features/common/hooks/ai_badger_hooks.py")


def test_pre_llm_inject_context_accepts_real_pre_llm_payload(
        tmp_path, hooks, monkeypatch):
    """pre_llm_call arrives with session_id/user_message/model/platform — no cwd.
    The injector must not raise."""
    monkeypatch.chdir(tmp_path)
    context = hooks.pre_llm_inject_context(
        session_id="sess-1", user_message="hello", conversation_history=[],
        is_first_turn=True, model="gpt-4", platform="cli")
    assert context is None or isinstance(context["context"], str)


def test_on_session_start_drift_notice_accepts_session_only_payload(hooks):
    """on_session_start arrives with just session_id — the drift notice must not raise."""
    hooks.on_session_start_drift_notice(session_id="sess-1")
