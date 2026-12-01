# On simple agent loops, models barely differ, and naive automatic checks mislead

**Evidence:** [experiment 001](../experiments/001-raw-agent-loop/README.md): 270 live runs, 9 models, 5 tasks, $0.71.
**Confidence:** medium. Small sample (3 repeats per task) on easy, synthetic tasks.

1. **All 9 models handle the raw tool loop correctly.** They call tools with valid arguments, make parallel calls (all except `gpt-oss-120b`), stop on their own and don't loop. On basic loop mechanics, choosing a model is mostly a **cost and latency** decision. The spread was about 150× in cost for nearly the same result.
2. **Error recovery is where quality shows.** Strong models retry with a better query, fall back to a nearby source and say so clearly. Weak models give up, or sometimes write a tool call into their visible text instead of making one.
3. **A regex-based eval can rank the weakest model first.** The automatic scoreboard rewarded giving up and penalized transparent fallbacks. Every failure in round 1 turned out to be a harness or eval bug (rate limits, an ambiguous task, strict regexes), not a model failure.

**Practice that follows:** store full traces for every run, read the failures before trusting a score, and version the harness so results from different checks never mix.

**Limitations / open questions:** Harder tasks (long context, many tools, multi-step plans) are needed to separate the models. Re-grading from stored traces with an LLM judge is untested (Phase 08).
