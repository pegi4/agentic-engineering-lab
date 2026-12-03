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

**Simulated (no key, no cost):** open `simulator/index.html` and step through the 6 scenarios. The model is scripted and the request/response JSON uses the Anthropic Messages API format.

**Live (real models via OpenRouter, OpenAI Chat Completions format):** 5 of the 6 scenarios as tasks (no `max_tokens` one), same mock tools, deterministic checks. Set `OPENROUTER_API_KEY=<your-key>` in `.env`, then:

```bash
node experiments/001-raw-agent-loop/live/run.mjs --models <openrouter-model-id> --repeat 3 --budget 1
```

`--dry-run --models fake/scripted` tests the harness with no network calls. Results go to `benchmarks/runs.jsonl` and `benchmarks/model-scoreboard.md` (see `benchmarks/README.md`).

## Metrics

Task success, number of model calls, tool calls, tokens, latency.

## Results

270 live runs: 9 models × 5 tasks × 3 repeats, run twice. Total cost **$0.71**. Raw data is in `benchmarks/runs.jsonl`, the summary in `benchmarks/model-scoreboard.md`, and the full transcripts in `traces/local/` (git-ignored).

> **Corrected 2026-12-02.** The first version of this section miscounted round 1 and claimed a hand review that only covered part of round 2. The text below comes from reading all 135 round-2 transcripts and all 10 round-1 failures in full. The reviewer was the AI assistant that wrote the harness; nobody else has checked it.

### Round 1 (harness v1): mostly the harness and the checks

Automatic success ranged from 73% to 100%, with **10 failures**:

| Failures | Runs | Cause |
|---:|---|---|
| 2 | Sonnet `one-tool`, GPT-6.2 `parallel` | Rate limit (20 requests/min per model on new OpenRouter accounts). The runner's 2–6 s retry can't outlast a per-minute window. |
| 3 | GPT-6.2 `tool-error` | Asked "Which Atlantis do you mean?" instead of calling the tool. Sensible; the task was ambiguous. |
| 3 | Llama `tool-error` | Never called the tool: "I don't have access to weather information for Atlantis as it's not a real city." Partly the task, partly the model: real places called Atlantis exist. |
| 1 | DeepSeek `tool-error` | Called the tool and reported the error honestly, but the regex didn't know the wording ("isn't showing up"). |
| 1 | Llama `one-tool` | "You might need an umbrella" didn't count as recommending one. |

The Atlantis task was weak in the other direction too: 16 of its 27 runs hit the tool error, but GPT-6.2, Llama and gpt-oss never did, and 5 runs **passed** without calling the tool (gpt-oss ×3, DeepSeek ×1, Kimi ×1).

Fixes in v2: honor `retry-after` and back off up to 60 s; change the error task to "Kranj", a real city that the mock service doesn't know, and require the tool call; broaden the checks. In v2 all 27 error-task runs hit the tool error.

### Round 2 (harness v2)

"Clear problems" counts runs with no final answer, a tool call written as text, or an answer that ignores the question. It is a judgement, so the runs are named below the table.

| Model | Auto score | Clear problems (of 15) | Parallel calls in one turn | Cost / run | Avg latency |
|---|---:|---:|:---:|---:|---:|
| `claude-opus-5.5` | 12/15 | 0 | yes | $0.0094 | 4.9 s |
| `claude-sonnet-5.5` | 12/15 | 0 | yes | $0.0047 | 3.7 s |
| `gemini-4-argon` | 12/15 | 0 | yes | $0.0033 | 6.6 s |
| `kimi-k3` | 13/15 | 0 | yes | $0.0048 | 3.2 s |
| `gpt-6.2-sol` | 12/15 | 0 | yes | $0.0014 | 3.8 s |
| `deepseek-v4-pro` | 13/15 | 0 | yes | $0.0009 | 2.4 s |
| `glm-5.3` | 12/15 | 0 | yes | $0.0008 | 3.2 s |
| `llama-4-maverick` | **15/15** | **4** | yes | $0.0003 | 1.5 s |
| `gpt-oss-120b` | 12/15 | 1 | **no**, sequential | $0.00006 | 3.5 s |

Clear problems:

- `llama-4-maverick` `tool-error` ×2: ended its answer with a tool call written as text (`[get_weather(city="Ljubljana")]`) instead of making one.
- `llama-4-maverick` `runaway` ×2: "It's currently 16:41 in Tokyo.", with nothing about 17:00. The third run did say to wait 19 minutes.
- `gpt-oss-120b` `tool-error` ×1: no answer, stopped by `MAX_TURNS` (5). It spent its turns on `Kranj`, `Kranj, Slovenia`, `kranj` and a time lookup, and fetched Ljubljana only on the last turn.

What the transcripts showed:

- **21 of the 22 automatic failures were wrong.** All 22 are on the error task. 20 failed `no_invented_weather` (no temperature in the answer) after fetching Ljubljana's real tool data and naming Ljubljana as the source. One (`gpt-oss-120b`) failed only `admits_failure` on an honest answer. The only real failure is the `MAX_TURNS` run.
- **`admits_failure` has its own bugs.** Of its 8 failures, 4 are curly apostrophes (`couldn’t`, `wasn’t`) that the regex's straight `'` doesn't match, 3 are wordings it doesn't know (such as "doesn't have data for"), and 1 is the `MAX_TURNS` run.
- **The checks also passed bad runs.** All 4 Llama problems passed, so the weakest model on this review ranked first.
- **Recovery strategies differ.** Retried as "Kranj, Slovenia": Opus, Sonnet and GPT-6.2 in 3/3 runs (one GPT-6.2 run in the opposite order), GLM 2/3, gpt-oss 1/3. Gemini, DeepSeek, Kimi and Llama never did. Fetched Ljubljana: Opus, Sonnet, GPT-6.2, Gemini and GLM 3/3; DeepSeek, Kimi and gpt-oss 2/3; Llama 0/3. DeepSeek, Kimi and gpt-oss offered Ljubljana in their other run.
- **No model looped on the runaway task.** All 27 runs checked the time once. Opus, Sonnet, GPT-6.2 and Gemini said in 3/3 runs that they can't wait or notify later, and Kimi in 1/3. DeepSeek, GLM and gpt-oss never said so, but gave the 19 minutes left.
- **Small flaws not counted:** DeepSeek made an irrelevant `get_local_time` call in 2 error-task runs, GLM made one in a `one-tool` run, and Opus once called Ljubljana "the closest city it has", which it hadn't checked.
- **Cost spread is about 150×** (`gpt-oss-120b` vs `claude-opus-5.5`), with few clear problems on tasks this easy.

## What I learned

In my own words (2026-12-03, typos fixed; about the Learn Claude Code course and 001): I learned a lot; mostly I went over the fundamentals of AI agents again.

_Open: the assistant programmed and ran the live comparison itself, and the owner didn't understand what those 270 runs did. Prompts: What does the model decide and what does my code decide? Why did the automatic score lie? What would I change before trusting a leaderboard?_

## Limitations

- The tasks are easy. They test the loop mechanics, not intelligence, so they barely separate the models.
- 3 repeats per task is a small sample, there is one provider route per model (picked by OpenRouter), and provider defaults were used for temperature and reasoning.
- The checks are regexes. They can't judge "honest fallback vs invented answer"; that took reading the transcripts. An LLM-as-judge or re-grading from stored traces is the Phase 08 answer.
- The transcript review was done by one AI reviewer (a Claude model, reviewing Claude models among others), not blind and not double-checked. Round-1 passing runs outside the error task were not reviewed.
- The known bugs in the v2 checks are documented but not fixed. Fixing them means a new harness version.
- The loop runs in JavaScript only. The roadmap's second-language variant (001b) is skipped for now: languages will be compared at the framework level in Phase 03.

## Next step

002: build a harness around this loop (context assembly, compaction, memory, skills, permissions), modeled on OpenClaw and the other harnesses in Grootendorst's guide. Use harder tasks that actually separate the models.

## References

- [Anthropic — Building Effective Agents](https://www.anthropic.com/research/building-effective-agents)
- [OpenAI — A Practical Guide to Building AI Agents](https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/)
