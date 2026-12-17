# Restore Rookie Pit source and build a Java-first FRC course

Base branch `main` · Head branch `fix/audit-overhaul`

## Summary

- Recover the original Next.js application and desktop sources, replace the injected lab with native routes and build static Pages assets in CI.
- Add 36 lessons, 12 Java labs, four diagnostic faults, parallel assessments and a common progress schema.
- Compile Java locally using a WebAssembly worker. Check exercise references against pinned WPILib classes and include the same exercises in the optional desktop package.
- Add a responsive dashboard, keyboard-accessible explorer, learning workspace and progress exports.

## Screenshots

| View | Before | After |
| --- | --- | --- |
| Desktop · 1440 px | ![Before desktop](screenshots/before-1440.png) | ![After desktop](screenshots/after-1440.png) |
| Phone · 390 px | ![Before phone](screenshots/before-390.png) | ![After phone](screenshots/after-390.png) |

## Test plan

Run the commands in [README](../README.md). Check the [audit report](audit.md) for browser tests, source checks, performance and known limitations. Verify Pages is configured for Actions before merging. The desktop release workflow is separate.
