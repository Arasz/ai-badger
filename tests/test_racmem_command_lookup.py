"""Both binary lookups prefer `racmem` and still find the pre-rename `ai-raccoon`."""

import importlib.util
from pathlib import Path

import pytest

SKILLS = Path(__file__).resolve().parents[1] / "features" / "common" / "skills"


def _load(relative, name):
    spec = importlib.util.spec_from_file_location(name, SKILLS / relative)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _memory_context(env, home):
    return _load("ai-raccoon-memory/scripts/memory_context.py", "mc_lookup").find_executable(env, home)


def _project_id(env, home):
    return _load("welcome-ai-badger/scripts/project_id.py", "pid_lookup").find_raccoon(dict(env, HOME=home))


def _install(directory, name):
    directory.mkdir(parents=True, exist_ok=True)
    tool = directory / name
    tool.write_text("#!/bin/sh\n")
    tool.chmod(0o755)
    return str(tool)


@pytest.mark.parametrize("lookup", [_memory_context, _project_id])
@pytest.mark.parametrize("installed, expected", [
    (["racmem", "ai-raccoon"], "racmem"),
    (["racmem"], "racmem"),
    (["ai-raccoon"], "ai-raccoon"),
])
@pytest.mark.parametrize("on_path", [True, False])
def test_lookup_prefers_racmem_and_falls_back(tmp_path, lookup, installed, expected, on_path):
    directory = tmp_path / ("bin" if on_path else "home/.dotnet/tools")
    paths = {name: _install(directory, name) for name in installed}
    env = {"PATH": str(directory) if on_path else str(tmp_path / "empty")}
    assert lookup(env, str(tmp_path / "home")) == paths[expected]
