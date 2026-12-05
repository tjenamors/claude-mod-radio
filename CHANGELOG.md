# Changelog

All notable changes to this mod. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
the version follows [Semantic Versioning](https://semver.org/); it lives in `.claude-plugin/plugin.json`.

## [0.1.0] - 2026-12-05

### Added

- `/radio` opens https://tjenamors.se/ in the default browser and replies with the link either way: macOS
  (`open`), Windows (`rundll32 url.dll,FileProtocolHandler`), Linux and the BSDs (`xdg-open`, detached) and WSL
  (`wslview`, `xdg-open` or `explorer.exe`, detached).
- It opens nothing where the person would not see it (a phone-only session, SSH, a Linux without a display) and
  says why.
- `autostart` setting (off by default): opens the radio once per interactive session, never again on a reload.
