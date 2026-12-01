# Experiment 001 — Raw Agent Loop

**Status:** Not started · Phase 01

## Research question

What does an "agent" actually do at the level of HTTP requests and JSON messages? Which decisions are made by the model, and which by my application code?

## Hypothesis

An agent is a `while` loop around a stateless model API: the application sends the full conversation, the model either answers or requests a tool call, the application executes the tool and appends the result, and the loop repeats until the model stops or a limit is hit. The model decides *which* tool and *what arguments*; my code decides *whether* the call is allowed, *how* it executes, and *when* the loop stops.

Evidence that would change my mind: any behaviour that requires state or control I did not implement myself.

## Setup

- Date and environment: _TBD_
- Model/provider/version and settings: _TBD_
- SDK and dependency versions: provider SDK only, no agent framework
- Synthetic fixtures: two mock tools (to be defined in step 3)
- Baseline and comparison: a single model call with no tools
- Time/cost/resource limits: budget-limited API key, max iterations per run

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

_TBD_

## What I learned

_TBD — in my own words._

## Limitations

_TBD_

## Next step

`001b-raw-agent-loop-ts` (or the C# equivalent): the same loop in the other language with identical fixtures.

## References

- [Anthropic — Building Effective Agents](https://www.anthropic.com/research/building-effective-agents)
- [OpenAI — A Practical Guide to Building AI Agents](https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/)
