# Benchmarks

Reproducible comparison suites and their results. Each benchmark states its method, sample size, settings and limitations.

## Model runs: cost, usage and effectiveness

Every live run of every model is logged so we can share what was tested, what it cost and how well it worked.

| File | What it is |
|---|---|
| [`runs.jsonl`](runs.jsonl) | Append-only log, one JSON record per run. The source of truth. Committed. |
| [`model-scoreboard.md`](model-scoreboard.md) | Per-model summary generated from the log. Regenerated after every live run. |
| `traces/local/<run_id>.json` | The full transcript of each run (every message and tool call). Git-ignored: inspect locally, and commit a curated trace only on purpose. |

Run it:

```bash
node experiments/001-raw-agent-loop/live/run.mjs --list-models --filter claude
node experiments/001-raw-agent-loop/live/run.mjs --models <id>,<id> --repeat 3 --budget 2
node scripts/scoreboard.mjs
```

The key comes from `OPENROUTER_API_KEY` in `.env` (see `.env.example`). `--credits` shows the key's usage and remaining limit.

### Record fields

| Field | Meaning |
|---|---|
| `run_id`, `date` | Unique id (also the trace filename) and UTC time |
| `experiment`, `harness` | Which experiment and which version of its loop/tools/checks. Only compare runs with the same harness. |
| `task` | Task id, e.g. `one-tool` |
| `model`, `model_served`, `provider` | The model we requested, the one OpenRouter reported, and the upstream provider |
| `success`, `checks`, `info` | `success` = all deterministic `checks` passed. `info` = extra observations that aren't scored. |
| `stop`, `error` | `done`, `max_turns`, `error` or an unusual `finish_reason` |
| `turns`, `model_calls`, `tool_calls`, `tool_errors` | Loop shape |
| `tokens_in`, `tokens_out`, `reasoning_tokens`, `cached_tokens` | Summed over all model calls in the run |
| `cost_usd`, `cost_known` | Summed `usage.cost` from OpenRouter (credits ≈ USD) |
| `latency_ms` | Wall-clock time for the whole run |
| `settings` | `max_tokens`, `max_turns`, temperature, system prompt |

### Rules

- Synthetic tasks and data only. This repo is public: no company data, keys or key labels in logs.
- Change `HARNESS` in the runner whenever the loop, tools, prompts or checks change. Otherwise old and new results get mixed.
- One run proves little. Use `--repeat` before drawing conclusions, and say so when a sample is small.
- Default spend guard: `--budget 1` (USD per invocation). Raise it deliberately.
