# Security

What the mod does on your computer, all of it:

- Reads six environment variables: `OS`, `WSL_DISTRO_NAME`, `SSH_CONNECTION`, `SSH_TTY`, `DISPLAY`,
  `WAYLAND_DISPLAY`. It writes none.
- Runs `uname -s` (not on Windows or WSL) and one URL opener: `open`, `rundll32 url.dll,FileProtocolHandler`, or on
  Linux and WSL a fixed `sh -c` script that starts `xdg-open` (or `wslview` / `explorer.exe` in WSL) detached.
  Every program runs by argument vector, with a 10 second limit. The script's text never changes: the URL and the
  opener names reach it as arguments, so no shell parses the URL.
- Hands the opener only an `https` URL without credentials, written exactly as the URL parser writes it back; the
  URL is fixed to https://tjenamors.se/.
- Keeps one boolean in the session's state (whether autostart already ran) and shows a toast after autostart.

It reads no files, sends nothing over the network and stores nothing beyond the session.

## Reporting a vulnerability

Please report it privately through GitHub's
[security advisories](https://github.com/tjenamors/claude-mod-radio/security/advisories/new) for this repository,
not in a public issue.
