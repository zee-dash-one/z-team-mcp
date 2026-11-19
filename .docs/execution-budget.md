# Execution and context budget

## Scripted MCP operations

- run_development_pipeline returns one stage by default and writes the complete plan to .docs/delegation-playbook.json. compact:false is available for explicit inspection.
- get_development_step returns the next unfinished stage, without replaying the plan or conversation. The original idea remains available for requirements bootstrap.
- get_pipeline_state(compact:true,recordStatus:start,recordStage:se-implement:slug) claims an exclusive disk-backed writer token. Pass it on progress and terminal updates, and on focused checks. Two starts without the owner token conflict. A stopped worker must record error and release ownership before takeover. Locks never expire automatically; after a host crash, recover the token from .docs/execution/locks and explicitly record error before restarting. This controls cooperating MCP hosts; it cannot prevent an editor outside MCP from writing files.
- run_development_check(mode:red|focused,slug,tests,writerToken) runs explicit local Vitest paths using the dot reporter and writes full output to disk. It does not install packages. Red requires a behavioral assertion failure, not just a crashed process. A repeated failure signature twice signals that the parent can intervene after stopping the writer.
- run_development_check(mode:verify) uses npm run verify when defined, otherwise npm run test. Successful evidence is reused only for the same source/configuration/environment fingerprint. A source change during the check invalidates the receipt. The final QA tool rejects a done event without a current successful receipt.

## Runtime behavior

Direct runtime QA uses focused test paths from the spec or the QA-written files for intermediate slugs. If no exact mapping exists, it keeps the canonical suite rather than skipping verification. The last QA step performs final verification and then marks the accumulated passed slugs. Bootstrap smoke is no longer repeated immediately before another full suite. Existing structural/typecheck delivery checks are retained; their output is bounded and written in full to disk.

## Output limits

Command diagnostics are capped at roughly 2200 characters, plus the raw log path. Complete stdout/stderr is written as received; repeated lines are deduplicated only in the chat excerpt. This does not fix a faulty happy-dom boot, remove network errors from the raw evidence or prove provider token savings. Actual usage must be measured from the host/provider billing.

The writer returns <=8 prose lines: paths, test command/result, unresolved failure and next action. Required code/artifact output is exempt. A UI slug still needs a real browser flow; batch deterministic actions and inspect only the states needed to proceed or establish evidence, following the browser tool requirements.

## Verification

npm run smoke:economy tests exclusive ownership, raw log preservation, summary bounds, verify reuse/invalidation, focused checks and repeated-failure escalation. npm run smoke:mcp-observability tests compact plan retrieval, duplicate-writer rejection and verification receipt gating without model calls.
