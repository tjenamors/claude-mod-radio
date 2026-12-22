# Agent instructions

The radio mod of the `tjenamors` plugin for Claude Code: `/tjenamors:radio` opens https://tjenamors.se/ in the default
browser, and, when turned on, shows the song on air and opens the radio when a favorite starts. People install it
from `tjenamors/claude-plugin`, which carries this repository as the submodule `plugins/tjenamors/mods/radio`; the
`.claude-plugin/plugin.json` here is for development only. README.md says what it does,
[docs/development.md](docs/development.md) how it is built and tested, SECURITY.md what it may touch.

## Made for Claude, changed only by Claude Code

This repository is made for Claude and Claude Code only. The only approved coding agent is Anthropic's Claude Code,
run by the maintainer. No other coding agent (Copilot, Codex, Cursor, Gemini, Aider or the like) may
change code, push commits or open pull requests here. Pullfrog only reviews, and Dependabot only proposes updates.

## Commands

```bash
npm ci        # TypeScript and Node's types, nothing else
npm test      # unit tests (100% coverage gate), engine tests, typecheck, validate
```

Node 26 or newer (`.node-version`) and Claude Code. Every function lives in its own file under `lib/` with a spec
under `test/unit/`; write the failing spec first. `hooks/register.ts` only composes them. Scripts are thin runners
over pure, tested functions in `scripts/lib/`.

## Pull requests

Every change reaches `main` through a pull request, squash-merged, branch deleted.

- **Pullfrog** (`.github/workflows/pullfrog.yml`) reviews every pull request but Dependabot's. It only comments:
  keep "code pushes" off in its console.
- **Claude Code** makes, merges and closes every change, Dependabot's included. Its commits carry the maintainer's
  verified SSH signature (the ruleset refuses unsigned commits on every branch); GitHub signs the squash merges.

On each open pull request, Dependabot's included, Claude Code:

1. Reads the diff, the CI checks (`check` on ubuntu, macos and windows) and every Pullfrog comment.
2. Fixes a finding that holds with a signed commit on the PR branch, replies with what changed and resolves the
   thread; replies why to one that does not hold, then resolves it. No thread stays unanswered.
3. Merges (squash, delete the branch) only when all three `check` jobs are green, every thread is answered and the
   change is wanted. Never with a red, pending or missing check.
4. Closes with a one-line reason a change that is not needed. A Dependabot PR that is only behind or conflicting
   gets `@dependabot rebase` first.
5. Never pushes to `main`, never force-pushes, never bypasses the ruleset, never tags (the maintainer tags).

After a merge, the umbrella `tjenamors/claude-plugin` moves its submodule pointer to the new `main` commit and runs
`npm run sync`; that is a pull request there, not here.

## Rules

- Every setting, `$.state` and `$.store` key starts with `radio` (`radioAutostart`, `radioOpened`,
  `radioFavoritePlay`); `test/unit/config/manifest-keys.spec.ts` checks the settings. Defaults stay off or empty.
- The mod's URLs, timeouts and limits (`lib/`, `hooks/`) live in `lib/config/`, one per file. Tooling under `scripts/`
  keeps its own defaults as flags; never move them into the mod.
- No personal details in any file, commit message, PR or comment, no AI attribution lines. No tracking. The only
  network call is the opt-in `GET` of the station's now-playing API (`lib/config/now-playing-url.ts`); add no
  other, and keep docs/privacy.md and SECURITY.md in step with it.
- Conventional Commits (`feat:`, `fix(scope):`, `build(deps):`, `ci:`). Note every user-visible change in CHANGELOG.md
  under `[Unreleased]`. A release raises `version` in `.claude-plugin/plugin.json` and, with
  `npm version --no-git-tag-version`, in `package.json` and `package-lock.json`, all to the same value.
- AGPL-3.0-only. README.md and this file stay under 80 lines; longer text goes in `docs/`, linked from README.md.
- This file is the agent instructions; `.claude/CLAUDE.md` imports it. Put no CLAUDE.md at the root: `validate
  --strict` refuses one at a plugin root.
