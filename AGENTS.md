# Agent Instructions

A Claude Code mod: `/tjenamors:radio` opens https://tjenamors.se/ in the default browser. See README.md for what it does and
how it is built, SECURITY.md for what it may touch.

## Commands

```bash
npm ci        # TypeScript and Node's types, nothing else
npm test      # unit tests (100% coverage gate), engine tests, typecheck, validate
```

Node 26 or newer. Every function lives in its own file under `lib/` with a spec under `test/unit/`; write the
failing spec first. Scripts are thin runners over pure, tested functions in `scripts/lib/`.

## Pull requests: reviewed by Pullfrog, changed only by the maintainer's own Claude Code

Every change reaches `main` through a pull request, squash-merged, branch deleted. Three parties work on them:

- **Pullfrog** (GitHub App, `.github/workflows/pullfrog.yml`) reviews every pull request: when it opens, when a draft
  goes ready, and on new commits. It only comments. It never pushes code, opens fix PRs or resolves its own
  threads: keep "code pushes" off in its console.
- **Claude Code on the maintainer's computer** makes every change: it reads Pullfrog's reviews and CI, then fixes,
  merges or closes. Its commits carry the maintainer's verified SSH signature (the repo's ruleset refuses unsigned
  commits on every branch).
- **pr-sweep** (the maintainer's daily sweep) squash-merges a Dependabot pull request only when it is a patch (one
  commit, every "from A to B" keeps the major.minor), the `pullfrog` check on its head commit is complete with a
  non-blocking review of that commit, every check passed, no review asks for changes and no thread is unresolved.
  It never edits or pushes. Every other Dependabot pull request (minor, major, mixed) is reviewed as below.

What Claude Code does on each open pull request, Dependabot's included:

1. Read the diff, the CI checks (`check` on ubuntu, macos and windows) and every Pullfrog review comment.
2. A Pullfrog finding that holds: fix it on the PR branch with a signed commit, reply on the thread with what changed,
   and resolve it. One that does not hold: reply why, then resolve it. Never leave a thread unanswered.
3. Merge (squash, delete the branch) only when all three `check` jobs are green, every review thread is answered and
   the change is wanted. Never merge a red, pending or missing check.
4. Close with a one-line reason when the change is not needed (superseded, a deliberate pin, an ignored major).
   A Dependabot PR that is only behind or conflicting gets `@dependabot rebase` first.
5. Never push to `main`, never force-push, never bypass the ruleset.

## Rules

- No personal details in any file, commit message, PR or comment (no names, emails or accounts beyond what git
  itself records). No tracking. The only network call is the opt-in `GET` of the station's now-playing API
  (`lib/config/now-playing-url.ts`); add no other, and keep README's Privacy and SECURITY.md in step with it.
- Conventional Commits (`feat:`, `fix(scope):`, `build(deps):`, `ci:`).
- Update CHANGELOG.md under `[Unreleased]` with every user-visible change.
