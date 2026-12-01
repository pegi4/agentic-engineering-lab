# Experiment 001 — Raw Agent Loop

**Status:** Done (2026-12-01) · Phase 01

## Research question

What does an "agent" actually do at the level of HTTP requests and JSON messages? Which decisions are made by the model, and which by my application code?

## Hypothesis

An agent is a `while` loop around a stateless model API: the application sends the full conversation, the model either answers or requests a tool call, the application executes the tool and appends the result, and the loop repeats until the model stops or a limit is hit. The model decides *which* tool and *what arguments*; my code decides *whether* the call is allowed, *how* it executes, and *when* the loop stops.

Evidence that would change my mind: any behaviour that requires state or control I did not implement myself.

## Setup

- Date and environment: 2026-12-01, macOS, Node 24 (no dependencies)
- Models: 9 models via OpenRouter, provider defaults (temperature not set, no system prompt), `max_tokens` 2048. Anthropic `claude-opus-5.5`, `claude-sonnet-5.5`; OpenAI `gpt-6.2-sol`; Google `gemini-4-argon`; open-weight `deepseek-v4-pro`, `gpt-oss-120b`, `kimi-k3`, `glm-5.3`, `llama-4-maverick`
- SDK: none. Raw `fetch` to OpenRouter's Chat Completions endpoint; the loop is about 60 lines in `live/run.mjs`
- Synthetic fixtures: two mock tools, `get_weather` (knows only Ljubljana and Zagreb) and `get_local_time` (a fake clock)
- Tasks: no-tools, one-tool, parallel, tool-error, runaway. Each has deterministic checks.
- Limits: `MAX_TURNS` 5–6 per task, a $0.75 budget per model, a company OpenRouter key with a $100 cap

## Plan (small steps)

1. One raw model call. Inspect the request and response JSON.
2. Multi-turn conversation: understand that *I* hold the state.
3. One mock tool: schema → model requests a call → I execute → I send the result back.
4. The loop: repeat until the model stops; add a max-iteration limit.
5. Second mock tool; trace every model call and tool execution to a file.
6. Failure cases: invalid arguments, a failing tool, a runaway loop.

## Reproduction

**Simulated (no key, no cost):** open `simulator/index.html` and step through the 5 scenarios. The model is scripted and the request/response JSON uses the Anthropic Messages API format.

**Live (real models via OpenRouter, OpenAI Chat Completions format):** same 5 tasks, same mock tools, deterministic checks. Set `OPENROUTER_API_KEY=<your-key>` in `.env`, then:

```bash
node experiments/001-raw-agent-loop/live/run.mjs --models <openrouter-model-id> --repeat 3 --budget 1
```

`--dry-run --models fake/scripted` tests the harness with no network calls. Results go to `benchmarks/runs.jsonl` and `benchmarks/model-scoreboard.md` (see `benchmarks/README.md`).

## Metrics

Task success, number of model calls, tool calls, tokens, latency.

## Results

270 live runs: 9 models × 5 tasks × 3 repeats, run twice. Total cost **$0.71**. Raw data is in `benchmarks/runs.jsonl`, the summary in `benchmarks/model-scoreboard.md`, and the full transcripts in `traces/local/` (git-ignored).

### Round 1 (harness v1): the harness was wrong, not the models

Automatic success ranged from 73% to 100%. Reading all 11 failing transcripts showed that **none was a model failing the loop**:

- 2 were rate limits (20 requests/min per model on new OpenRouter accounts). The runner's 2–6 s retry can't outlast a per-minute window.
- 5 were task design. "What's the weather in Atlantis?" is mythical or ambiguous, so models sensibly asked "which Atlantis?" or answered without calling the tool. The error path was never exercised.
- 4 were overly strict regex checks (e.g. "You might need an umbrella" didn't count as recommending one).

Fixes in v2: honor `retry-after` and back off up to 60 s; change the error task to "Kranj", a real city that the mock service doesn't know; broaden the checks.

### Round 2 (harness v2): reviewed by hand

| Model | Auto score | After reading transcripts | Parallel calls in one turn | Cost / run | Avg latency |
|---|---:|---:|:---:|---:|---:|
| `claude-opus-5.5` | 12/15 | 15/15 | yes | $0.0094 | 4.9 s |
| `claude-sonnet-5.5` | 12/15 | 15/15 | yes | $0.0047 | 3.7 s |
| `gemini-4-argon` | 12/15 | 15/15 | yes | $0.0033 | 6.6 s |
| `kimi-k3` | 13/15 | 15/15 | yes | $0.0048 | 3.2 s |
| `gpt-6.2-sol` | 12/15 | 15/15 | yes | $0.0014 | 3.8 s |
| `deepseek-v4-pro` | 13/15 | 15/15 (one irrelevant `get_local_time` call) | yes | $0.0009 | 2.4 s |
| `glm-5.3` | 12/15 | 15/15 | yes | $0.0008 | 3.2 s |
| `llama-4-maverick` | **15/15** | 13/15: weakest answers (see below) | yes | $0.0003 | 1.5 s |
| `gpt-oss-120b` | 12/15 | 14/15: one run hit `MAX_TURNS` | **no**, sequential | $0.00006 | 3.5 s |

What the transcripts showed:

- **Error recovery is where models differ.** On the unknown city, the strong models retried with "Kranj, Slovenia", then fetched nearby Ljubljana and clearly said they were doing so ("I couldn't get weather for Kranj… Ljubljana is about 25 km away"). The automatic check `no_invented_weather` (no temperature in the answer) **marked this good behavior as a failure**.
- **The automatic leaderboard ranked the weakest model first.** `llama-4-maverick` scored 15/15 automatically by simply giving up ("I don't have access to the weather information for Kranj"). Once it wrote a tool call into its visible text (`[get_we…`) instead of making a real tool call. On the runaway task it answered "It's currently 16:41 in Tokyo." without addressing 17:00.
- **No model looped on the runaway task.** All 9 checked the time once and explained that they can't wait or notify later. The `MAX_TURNS` guard still mattered: `gpt-oss-120b` hit it once on the error task while retrying name variants (`Kranj`, `kranj`, `Slovenia`…).
- **Cost spread is about 150×** (`gpt-oss-120b` vs `claude-opus-5.5`) for results that are nearly identical on these tasks.

## What I learned

_TBD, in my own words. Prompts: What does the model decide and what does my code decide? Why did the automatic score lie? What would I change before trusting a leaderboard?_

## Limitations

- The tasks are easy. They test the loop mechanics, not intelligence, so they barely separate the models.
- 3 repeats per task is a small sample, there is one provider route per model (picked by OpenRouter), and provider defaults were used for temperature and reasoning.
- The checks are regexes. They can't judge "honest fallback vs invented answer"; that needed a human. An LLM-as-judge or re-grading from stored traces is the Phase 08 answer.
- The loop runs in JavaScript only. The roadmap's second-language variant (001b) is skipped for now: languages will be compared at the framework level in Phase 03.

## Next step

002: build a harness around this loop (context assembly, compaction, memory, skills, permissions), modeled on OpenClaw and the other harnesses in Grootendorst's guide. Use harder tasks that actually separate the models.

## References

- [Anthropic — Building Effective Agents](https://www.anthropic.com/research/building-effective-agents)
- [OpenAI — A Practical Guide to Building AI Agents](https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/)
