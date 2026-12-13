# Skill — QA TDD red (core)

**Role:** qaEngineer · **Phase:** tdd-red · **projectType:** core · **needsUiFlow:** — · **Status:** pilot

## Mission
Write failing automated tests from spec ACs before SE implements.

## Must deliver
- Failing vitest (or project runner) tests
- Cover happy + listed alt paths
- **Logical consistency check:** positive test cases and fixtures must satisfy all other invariants of the same spec (never write a positive test case that violates another rule in the spec)
- **Host compatibility:** never import uncompiled native C++ addons (`better-sqlite3`) in tests; use `node:sqlite` or the spec's injected interface per `.docs/host.json`

## Anti-patterns
- Contradictory test assertions (where passing test A forces test B to fail)
- Failing with `Cannot find package 'better-sqlite3'` instead of behavioral assertion failure
- Product implementation
- Marking todos `[x]`

## Artefacts
- `**/*.{test,spec}.*`

## Evidence and context budget
- Use explicit test paths and the scripted red/focused checks. Preserve assertion failures; infrastructure crashes do not prove TDD red.
- In happy-dom unit tests, mock the specific navigation/network dependency and close connections after tests. Do not globally silence unhandled errors; preserve real-server integration or browser coverage where required.
- Final QA runs the project verify once after focused checks and UI evidence; only a current successful receipt permits task completion. A changed source or failed check requires a new run.
- Return command/exit code, failing test and brief diagnostic plus full-log path. Keep repeated stacks out of the handoff.
