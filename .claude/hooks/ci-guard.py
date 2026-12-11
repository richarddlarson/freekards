#!/usr/bin/env python3
"""PreToolUse hook (Bash): keep CI waits off the main session (spec 04 §CI hand-off, D-101).

Pushes, PR merges, and CI watches start or wait on GitHub Actions runs, so the main session hands
them to the background `ci-shipper` agent. The agent marks each such command with the prefix
FREEKARDS_CI_AGENT=1, which this hook lets through. A merge is the exception: `.claude/settings.json`
allows the marked merge command without the auto-mode check (D-144), so the marker alone is not
enough for `gh pr merge`; only the `ci-shipper` agent itself may run it. Any other command is
allowed unchanged.
"""
import json
import re
import sys

MARKER = "FREEKARDS_CI_AGENT=1"

# Commands that start a CI run or wait for one.
GUARDED = [
    (re.compile(r"\bgit\s+push\b"), "git push"),
    (re.compile(r"\bgh\s+pr\s+merge\b"), "gh pr merge"),
    (re.compile(r"\bgh\s+pr\s+checks\b[^\n;&|]*--watch\b"), "gh pr checks --watch"),
    (re.compile(r"\bgh\s+run\s+watch\b"), "gh run watch"),
]


def main() -> int:
    try:
        payload = json.load(sys.stdin)
    except (json.JSONDecodeError, ValueError):
        return 0  # Not our business; never break the tool call on bad input.

    if payload.get("agent_type") == "ci-shipper":
        return 0
    command = str((payload.get("tool_input") or {}).get("command", ""))
    hits = [name for pattern, name in GUARDED if pattern.search(command)]
    if not hits:
        return 0
    # The marker lets the agent's pushes and CI waits through, but never a merge (D-144).
    if MARKER in command and "gh pr merge" not in hits:
        return 0

    reason = (
        f"Blocked in the main session: {', '.join(hits)} starts or waits on a GitHub CI run "
        "(spec 04 §CI hand-off, D-101). Hand it to the background agent instead: "
        "Agent(subagent_type='ci-shipper', run_in_background) with the branch, the action "
        "(push / push and merge / tag), and the PR title and body if a new PR is needed. "
        "Keep working while it runs, and relay its report to the owner when it finishes."
    )
    if "gh pr merge" in hits:
        reason += (
            " A merge needs the owner's OK: start a new ci-shipper task with the action "
            "'push and merge' or 'merge' and quote the owner's words (D-144)."
        )
    json.dump(
        {
            "hookSpecificOutput": {
                "hookEventName": "PreToolUse",
                "permissionDecision": "deny",
                "permissionDecisionReason": reason,
            }
        },
        sys.stdout,
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
