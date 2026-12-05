# TjenaMors Radio for Claude Code

Adds `/radio` to Claude Code. It opens [TjenaMors Radio](https://tjenamors.se/), a non-commercial Swedish
satirical web radio playing punk, ska and metal around the clock, in your default browser. Works on macOS, Linux,
Windows and WSL. The site plays the stream, so the mod adds no player, no audio code and no network calls of its
own.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install tjenamors-radio --marketplace tjenamors/claude-mod-radio
```

Answer `y` to add the marketplace, then pick a scope (user scope loads it in every session).

From a shell:

```
claude plugin install tjenamors-radio --marketplace tjenamors/claude-mod-radio
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace
with `tjenamors/claude-mod-radio`, then Add plugin.

## Use

```
/radio
```

Opens https://tjenamors.se/ in your default browser and says so. It only opens a browser where you would see it;
otherwise the reply says why and gives the link to open yourself:

- the session is shown only on a phone (or nowhere, as in `claude -p`),
- the session runs over SSH (`SSH_CONNECTION` or `SSH_TTY` is set),
- Linux has no graphical display (neither `DISPLAY` nor `WAYLAND_DISPLAY`),
- no URL opener is installed, or it failed.

## Settings

| Setting     | Default | What it does                                                                        |
| ----------- | ------- | ----------------------------------------------------------------------------------- |
| `autostart` | off     | Opens the radio once per interactive session, with the same checks as `/radio`. |

Change it in `/config`, or under `pluginConfigs` in `~/.claude/settings.json`. Turning it on mid-session takes
effect from the next session: the mod reloads on a settings change, and a reload never opens the radio again.

## How it opens the browser

Every program runs by argument vector with a 10 second limit; the URL is never parsed by a shell.

| Platform (how it is told)                       | Program                                                    |
| ----------------------------------------------- | ---------------------------------------------------------- |
| Windows (`OS=Windows_NT`, Git Bash included)    | `rundll32 url.dll,FileProtocolHandler <url>`               |
| WSL (`WSL_DISTRO_NAME`)                         | first of `wslview`, `xdg-open`, `explorer.exe`, detached   |
| macOS (`uname -s` is `Darwin`)                  | `open <url>`                                               |
| Linux and the BSDs (any other `uname -s`)       | `xdg-open`, detached                                       |

"Detached" means a fixed `sh -c` script starts the opener in its own session (`setsid` where available) with its
input and output on `/dev/null`, and returns at once. `xdg-open` on many desktops runs the browser in the
foreground for as long as it is open; waiting for it would hit the time limit and kill the browser. The URL and
the opener names reach the script as arguments (`$1`, `$@`), never as script text.

## Privacy

No tracking, no analytics, no data sent anywhere by the mod. It reads six environment variables (`OS`,
`WSL_DISTRO_NAME`, `SSH_CONNECTION`, `SSH_TTY`, `DISPLAY`, `WAYLAND_DISPLAY`) only to decide the above, and keeps one
flag for the length of the session (whether autostart already ran). Opening the site is the same as typing its
address: see the site's own privacy notes at https://tjenamors.se/om/.

## Development

Node 26 or newer and Claude Code. `npm ci` installs the two dev tools (TypeScript and Node's types).

```
npm test             # all of the below
npm run test:unit    # node --test with a 100% line, branch and function coverage gate
npm run test:engine  # claude plugin test: the hooks under the real engine
npm run typecheck    # tsc on the mod and the tests (needs Claude Code's API types, see --help)
npm run validate     # claude plugin validate --strict --profile directory
```

`node scripts/sbom.mjs --repo tjenamors/claude-mod-radio` writes the SBOM (SPDX JSON) from GitHub's dependency
graph; the `SBOM` workflow keeps it as an artifact for every change on `main` and attaches it to every release.
Dependabot opens one grouped pull request per ecosystem a week, and [Pullfrog](https://pullfrog.com/) reviews pull
requests. Every commit must carry a verified signature.

Load a working copy for one session with `claude --plugin-dir .`; that also lays the API types the typecheck uses.

Layout: `hooks/register.ts` is a thin composition. Every function lives in its own file under `lib/`, takes what
it needs from the engine injected (`$` narrowed to the nouns it calls), and has a spec under `test/unit/`. Files
named `*.types.ts` hold types alone and are left out of coverage; a spec checks that they hold no code.
`test/unit/open/detached-script.spec.ts` runs the real `sh` script with fake openers on `PATH`.

## Licence

MIT, see [LICENSE](LICENSE). The station's name and icon belong to TjenaMors.
