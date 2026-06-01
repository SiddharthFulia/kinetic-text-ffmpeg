# Changelog

All notable changes to this project will be documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com)
and the project adheres to semver from v1.0.0 onwards.

## [Unreleased]

## [0.1.0] - 2026-06-01

Initial public release.

### Added

- KineticSpec JSON schema + runtime validator.
- `compile()` → ffmpeg `filter_complex` chain.
- 11 easing curves implemented in both JS and ffmpeg expression form
  (`linear`, `in/out/in-out-cubic`, `in/out/in-out-back`,
  `in/out/in-out-elastic`, `beat`).
- `render()` helper that spawns ffmpeg.
- `kinetic-text` CLI with `render`, `print`, and `filter` subcommands.
- Browser preview (Vite + canvas) sharing easings with the ffmpeg side.
- Audio beat detector for snapping overlays to onset times.
- Font auto-resolution on Windows, macOS, and Linux.
- Examples: title card, scrolling lower-third, lyric track, on-beat pulse.
- Documentation: SCHEMA, EASINGS, FONTS, BROWSER-PREVIEW.
- Vitest test suite covering easings, coords, drawtext escaping, filter
  graph compilation, and synthetic beat detection.
