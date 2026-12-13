# Z-Team observability

The MCP response exposes `observability.dashboard`, `observability.studio` and `runId` before delegated work starts. Direct runs send the same links as MCP log/progress notifications; clients must display those notifications to show them while a call is running. Open `.zteam/dashboard/index.html` to observe the current project.

## Event contract

Each scripted stage emits start/done/error. Model calls have a separate `:model` activity. Delegated hosts use `get_pipeline_state` with recordStage, recordRole, recordStatus and a concise recordMessage. Emit progress at file/test milestones or every 30 seconds while waiting. Only the host records these events. Gate evidence belongs in testExitCode/testOutput. A stage is never considered successful because another stage starts. Only an explicit pipeline terminal event ends a run.

Live events use a bounded 80-item feed, monotonically increasing sequence per run, atomic file replacement and a per-project write queue within one MCP process. Use one MCP writer per project; independent processes do not share the in-memory queue. Each new pipeline call resets live usage and gets a run ID; disk artifacts and pipeline checkpoints remain available for resume.

## Counters

Verified tasks are checked items from `.docs/todo.md`; reopening a task decreases progress. Artifact inventory covers core docs, specs, src, test and tests. It is an inventory, not proof that every file changed in this run. Disk size is bytes; prompt/response sizes are characters reported by attempts, including validation retries. They are not provider token billing. Delegated hosts omit unknown sizes. Model tool schemas, provider overhead, interrupted streams and tool-to-text fallback overhead are not fully measured. Do not estimate savings from these counters alone.

## LangGraph and LangSmith

Run `npm run studio` in the MCP package to start the Agent Server, then use the Studio link. Set ZTEAM_STUDIO_BASE_URL for a non-default address. Studio renders the graph and runs launched there; it does not automatically mirror a local MCP invocation. To trace direct MCP runs, explicitly configure LANGSMITH_TRACING=true, LANGSMITH_API_KEY and optionally LANGSMITH_PROJECT. The graph invocation includes zteamRunId metadata for correlation. Delegated host agents need their own tracing integration.

## Development

`npm run smoke:live` covers event concurrency, truthful completion, counters, reset, and generated browser JavaScript. `npx tsx scripts/preview-live-dashboard.mjs` writes an explicitly labeled preview under ignored graphify-out/live-preview. This fixture is not a live model execution. Refresh the Graphify map after source changes.
