# Agent Loop Simulator

A step-through "debugger" for the raw agent loop (experiment 001). The loop code is on the left with the running line highlighted. The right side shows what is actually happening at that step: the HTTP request and response JSON, the `messages[]` array, tool calls and a trace.

Open it directly in a browser, no build step:

```bash
open simulator/index.html
```

Controls: `→` step, `←` back, `Space` run/pause, `R` reset, or drag the timeline.

## Scenarios

1. Model answers directly, without calling a tool
2. One tool call
3. Parallel tool calls (two `tool_use` blocks in one response)
4. Tool fails (`is_error: true` result)
5. Runaway loop stopped by `MAX_TURNS`

## What is real and what is simulated

- **Real:** the shape of the Messages API requests and responses (`POST /v1/messages`, `tool_use` / `tool_result` blocks, `stop_reason`, `thinking` blocks) and the loop logic.
- **Simulated:** the model's replies are scripted per scenario, so every run is identical. Tool data is synthetic. Token counts are estimates (~4 characters per token), not real usage.

Next: a "live" mode that sends the same loop to the real API and records an actual trace to compare against the scripted one.
