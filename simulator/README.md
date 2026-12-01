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
6. Cut off by `max_tokens`

## Two versions of the loop

Use the selector at the top to switch versions.

- **v1 (naive):** `if (stop_reason !== "tool_use") return`. Anything that isn't a tool request counts as "done". In scenario 6 it returns a cut-off answer as a success: a silent failure.
- **v2:** a `switch` over every `stop_reason`. `max_tokens` is retried with double the room (up to a cap), `refusal` and unknown values throw, and only `end_turn` counts as done.

## Workflows vs agents

`simulator/patterns.html` (linked from the loop simulator's header) steps through the patterns from *Building Effective Agents*, all handling the same refund ticket: single call, prompt chaining, routing, parallelization, orchestrator–workers, evaluator–optimizer and a full agent. Each step shows **who chose the step** (your code or the model) and **who produced the output**, plus calls, sequential steps and relative cost. The last view compares them side by side.

## What is real and what is simulated

- **Real:** the shape of the Messages API requests and responses (`POST /v1/messages`, `tool_use` / `tool_result` blocks, `stop_reason`, `thinking` blocks) and the loop logic.
- **Simulated:** the model's replies are scripted per scenario, so every run is identical. Tool data is synthetic. Token counts are estimates (~4 characters per token), not real usage.

Next: a "live" mode that sends the same loop to the real API and records an actual trace to compare against the scripted one.
