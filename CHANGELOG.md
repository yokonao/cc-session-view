# Changelog

## v0.9.9 - 2026-12-22

### Fixed

- Parse the undocumented `critical_system_reminder` attachment, seen in Claude Code 2.1.353 and 2.1.355, instead of showing it as a parse error. Claude Code writes it when background tasks finish and when a command is slow. The conversation view keeps it hidden.

## v0.9.8 - 2026-12-19

### Fixed

- Parse the undocumented `call-started` entry from Claude Code 2.1.353, instead of showing it as a parse error. Claude Code writes it when a tool call starts. The conversation view keeps it hidden.

## v0.9.7 - 2026-12-08

### Fixed

- Parse the undocumented `structured_output` attachment, seen in Claude Code 2.1.337, instead of showing it as a parse error. `claude -p --json-schema` writes it with the structured result. The conversation view keeps it hidden.

## v0.9.6 - 2026-12-05

### Fixed

- Parse the undocumented `api-request-route` entry from Claude Code 2.1.337, instead of showing it as a parse error. `claude -p` writes it once per API request. The conversation view keeps it hidden.

## v0.9.5 - 2026-11-25

### Fixed

- Parse the undocumented `unknown_command_fallback` and `budget_usd` attachments from Claude Code 2.1.330, instead of showing them as parse errors. `claude -p` writes them for a slash command that doesn't exist and for `--max-budget-usd`. The conversation view keeps them hidden.

## v0.9.4 - 2026-11-21

### Fixed

- Parse the undocumented `derived-from` and `data-flow-incomplete` entries from Claude Code 2.1.329, instead of showing them as parse errors.

## v0.9.3 - 2026-11-21

### Fixed

- Parse the undocumented `data-flow-records` entry from Claude Code 2.1.329, instead of showing it as a parse error.

## v0.9.2 - 2026-11-21

### Fixed

- Parse the Code Mode `repl_mcp_servers` attachment from Claude Code 2.1.329, instead of showing it as a parse error. The conversation view shows it as an "MCP servers" context block on the prompt, with its text collapsed.

## v0.9.1 - 2026-11-20

### Fixed

- Parse the Code Mode `poll_events` attachment from Claude Code 2.1.327, instead of showing it as a parse error. The conversation view shows its event kinds and tools inline, with the event envelopes collapsed.

## v0.9.0 - 2026-11-14

### Added

- Show Code Mode `REPL` calls by their description (or code), and indent the tool calls made from the REPL code under the REPL row.

### Fixed

- Parse the `repl-mode` entry from Claude Code 2.1.325, instead of showing it as a parse error.

## v0.8.0 - 2026-11-08

### Changed

- **Breaking:** Listen on `127.0.0.1` instead of all interfaces by default, since the viewer has no authentication. Pass `--host 0.0.0.0` to accept connections from other hosts as before.

### Added

- `--host <addr>` chooses the TCP listen address.

## v0.7.4 - 2026-11-03

### Fixed

- Parse the `context_sections`, `hook_additional_context` and `language` attachments and the `session-owner`, `frame-link`, `artifact-autoreact-ledger` and `artifact-comment-monitor` entries from Claude Code 2.1.316 and 2.1.317, instead of showing them as parse errors. The conversation view shows injected context sections and additional hook context alongside other hook output.

## v0.7.3 - 2026-10-28

### Fixed

- Parse the `skill_mention` attachment from Claude Code 2.1.310 and the `tools-used` entry from Claude Code 2.1.311, instead of showing them as parse errors.

## v0.7.2 - 2026-10-23

### Fixed

- Count token usage and messages once per API response. Claude Code writes one transcript entry per content block with the same usage, so totals were overcounted (output tokens by about 2.8x on real transcripts).

## v0.7.1 - 2026-10-18

### Fixed

- Parse the `session_cron_carry` attachment that Claude Code 2.1.302 writes on `claude --resume`, instead of showing it as a parse error.

## v0.7.0 - 2026-10-18

### Changed

- **Breaking:** clauspect is renamed to cc-session-view. The repository is `yokonao/cc-session-view`, the command is `cc-session-view`, and release assets are named `cc-session-view-<os>-<arch>`. Reinstall with `mise use -g github:yokonao/cc-session-view` and update scripts that run `clauspect`.

Earlier releases are listed on [GitHub Releases](https://github.com/yokonao/cc-session-view/releases).
