# 04 — Development Process

These rules apply to everyone working on FreeKards, including the AI coding assistant (Claude Code).

## Spec discipline
1. **Every decision goes into `/spec`.** That includes look, feel, behavior, build, packaging,
   install, runtime, and process. Record it in `02-decisions.md`, and also update whichever
   document it affects (requirements, game rules, art, and so on).
2. **Record decisions in the same commit that makes them.** Code and spec must never drift apart.
   A change to behavior with no matching spec update is incomplete.
3. **Rebuildability test.** Before finishing a piece of work, ask: "If the code were lost, could it be
   rebuilt from `/spec`?" If not, add what is missing.
4. **Open questions** go in `03-open-questions.md` until answered, then move to the decision log.
   **Feature requests and to-dos** go in `14-roadmap.md` as R-NNN items, keeping the owner's wording.
5. **`00-provenance.md` is never edited.**
6. **Keep core and runtime separate.** Before writing a spec entry, decide whether it is
   engine-neutral (core document) or specific to one runtime (`spec/runtimes/<runtime>.md`).
   Follow the rules in `05-portability.md`.
7. **License check.** Every new dependency, asset, or build tool is checked against the allowed
   licenses and added to the SBOM or asset register in the same commit (`09-licensing-and-sbom.md` §6).

## AI assistant working rules
- Ask the owner when a choice really belongs to him: anything about how the game looks, feels, or
  plays, and anything about distribution. Choose sensible defaults for purely technical details and
  record them as decisions.
- Read `spec/README.md` and the relevant spec documents before starting work in a new session.
- The repository root `CLAUDE.md` only points to this folder. The rules themselves live here.

## Git
- Default branch is `main`. Make small commits with descriptive messages. Each commit still pairs a
  code change with its spec update.
- Commits made by the AI assistant end with its `Co-Authored-By` attribution line.

### Repository files (D-130)
The root has the usual files for an open-source project: `README.md` (badges for CI, license,
latest release and platforms (D-149); what it is, downloads, features), `CHANGELOG.md` (each
release, newest first; updated when a release is cut),
`CONTRIBUTING.md` (how to build, the commit gate, and the rules that matter, pointing here),
`SECURITY.md` (private reporting and checking a download), and `LICENSE`. `.github/` holds issue forms
(bug report, idea; blank issues off, with a link to private security reporting) and a pull request
template with the sections of §Git step 3.

### Repository protection (D-128)
Set on GitHub (Settings → Rules, Code security, Actions), not in files:
- **`main`** (ruleset "Protect main"): changes only through pull requests, merged with a **merge
  commit** (squash and rebase are turned off for the repository); every CI check must pass first
  (Test, build, license gate; the five installers; both Mac launch tests); no force-pushes and no
  deletion. The owner's admin role may bypass **only through a pull request** (to merge in an
  emergency with a check failing), never by pushing. Merged branches are deleted automatically.
- **Release tags `v*`:** only the owner can create them ("Release tags: only the owner creates
  them"), and nobody can move or delete one ("Release tags: never moved or deleted", no bypass). To
  replace a tag whose build failed, delete the ruleset's protection deliberately in Settings first.
- **Dependabot** alerts and security updates are on, with weekly grouped version updates for npm and
  the pinned Actions (`.github/dependabot.yml`). Every Dependabot PR is a dependency change: it goes
  through the license check like any other (spec 09 §6). Dependabot can't regenerate the SBOMs, so its
  npm PRs fail the "SBOMs must match" step until someone checks the branch out, runs `npm ci` and
  `npm run licenses` (which also checks the new versions' licenses), and pushes the updated
  `sbom/*.cdx.json` to it (D-134). A Dependabot PR made obsolete by another change is closed.
- **Code scanning:** CodeQL default setup (JavaScript/TypeScript, Python, and the Actions workflows).
- **Secret scanning** with push protection is on. **Private vulnerability reporting** is on
  (`SECURITY.md`).
- **Actions:** every action must be pinned to a full commit SHA (enforced by GitHub), workflows get a
  read-only token by default, and pull requests from any outside contributor need approval before
  their workflows run.

### One pull request per working session (D-059)
1. **Start of a session:** update `main` from GitHub, then create a branch named
   `session/YYYY-MM-DD-<short-topic>` from it. All of the session's commits go on that branch.
   Nobody commits directly to `main`.
2. **Push only when the owner asks.** The owner may still be testing or adding changes. Committing
   locally is fine at any time.
3. **When the owner asks to push,** push the branch and open one pull request for the session (as a
   draft if more changes are expected). Its title names the session's main change. Its body lists
   what changed, the decisions recorded (D-numbers), roadmap items touched, and how it was tested.
   Later pushes to the same branch update the same PR. Confirm CI is green on the PR. The push, the
   PR, and the CI wait are handed to the background `ci-shipper` agent (§CI hand-off, D-101).
4. **The owner merges** when ready, or asks the AI assistant to, with a **merge commit**, not squash or rebase. This keeps each
   commit, and the decision it records, in `main`'s history, grouped under the session's merge.
   The AI assistant never merges a PR unless the owner asks, and never pushes to `main`.
5. **After the merge:** delete the branch (on GitHub and locally) and fast-forward local `main`.

## Parallel work (background agents)
- When a background agent is editing files, the main session holds its own edits to the same
  files, drafting them in the scratchpad if needed, and applies them after the agent finishes.
  This avoids overwriting each other's changes.
- When the background work finishes, the main session re-runs the tests, build, and license
  check itself before building on it.

## CI hand-off (D-101)
Pushes and merges start GitHub Actions runs that take several minutes, so the main session never
waits on them.
1. **What is handed off:** every push the owner asks for (branch or tag), opening or updating the PR,
   waiting for CI, and a merge the owner asked for, with the branch cleanup after it.
2. **Who does it:** the background agent `ci-shipper`, defined in `.claude/agents/ci-shipper.md`
   (Haiku model, Bash tool only). The main session starts it in the background with the branch, the
   action (`push`, `push and merge`, `merge`, or `push tag vX.Y.Z`), and, for a new PR, the title and
   body, written in full by the main session to the rules in §Git step 3. If that agent type is not loaded
   (for example in a session started before the file existed), use a general-purpose agent on the
   Haiku model and give it the file's instructions.
3. **What stays in the main session:** local commits and the commit gate (license check, tests,
   build), since a commit must not happen until they pass.
4. **The agent's limits:** it never edits files, commits, switches branches, force-pushes, pushes to
   `main`, deletes tags, or publishes a release. It merges only on the owner's request, with
   `--merge`, after every check has passed. If a check fails, it stops and reports the failing job's
   log; the main session fixes the problem and hands off again.
5. **Shared working folder:** the agent and the main session share one checkout, so the agent
   updates local `main` with `git fetch origin main:main` and deletes the old local branch only if it
   is not checked out. When the owner asks to merge and then start new work, the main session starts
   the new branch from the tip of the branch being merged. After the merge, the new branch's PR shows
   only its own commits.
6. **The guard:** a `PreToolUse` hook (`.claude/settings.json` running `.claude/hooks/ci-guard.py`)
   blocks `git push`, `gh pr merge`, `gh pr checks --watch`, and `gh run watch` in the main session.
   The agent starts those commands with `FREEKARDS_CI_AGENT=1`, which the hook allows. The hook
   matches the command text, so a command that merely mentions those words (for example in a
   commit message) is blocked too; reword it.
7. **Merging with the owner's OK (D-144):** a merge happens only when the owner asks for it in this
   session. The main session then starts a **new** `ci-shipper` task with the action `push and merge`
   (or `merge` if the PR is already pushed) and the owner's own words quoted in the task. It never
   adds "merge" to a task that is already running as a follow-up message. The agent refuses to merge
   without the quote. Claude Code's automatic permission check (auto mode) does not see the owner's
   messages to the main session, so `.claude/settings.json` allows exactly one merge command:
   `FREEKARDS_CI_AGENT=1 gh pr merge …`. The guard hook (item 6) lets a merge through only when the
   `ci-shipper` agent runs it; the marker alone is not enough, so the main session cannot merge.
8. **Reporting:** the agent's report is not shown to the owner. The main session relays it: PR link,
   each CI job's result, whether it merged, and the cleanup done.

## Commit gate
- Before every commit, run the license check, lint, format check, tests, and build (in that order, as
  CI does), and commit **only if all of them pass**. Chain them with `&&` (never `;`), so a failure
  stops the commit: `npm run licenses && npm run lint && npm run format:check && npm test && npm run build`.
  `npm run format` fixes formatting (D-133).
- After pushing, confirm the CI run on GitHub is green. A local pass is not proof. The `ci-shipper`
  agent waits for the run and reports the result (§CI hand-off).
- Stage files deliberately and check `git status` before committing. Never commit `.claude/`
  worktrees or local settings (they are in `.gitignore`).
