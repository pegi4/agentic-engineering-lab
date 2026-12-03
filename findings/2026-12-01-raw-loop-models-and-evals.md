# On simple agent loops, models barely differ, and naive automatic checks mislead

**Evidence:** [experiment 001](../experiments/001-raw-agent-loop/README.md): 270 live runs, 9 models, 5 tasks, $0.71.
**Confidence:** medium. Small sample (3 repeats per task) on easy, synthetic tasks, reviewed by one AI reviewer.
**Corrected:** 2026-12-02, after reading all 135 round-2 transcripts in full. The first version overstated points 1–3.

1. **Most models handle the raw tool loop, and 7 of 9 had no clear problems in round 2.** 134 of 135 round-2 runs ended on their own (one `gpt-oss-120b` run hit `MAX_TURNS`), none looped on the runaway task, and all but `gpt-oss-120b` made parallel calls. `llama-4-maverick` had 4 clear problems in 15 runs. Among the 7, choosing a model for tasks this easy is mostly a **cost and latency** decision: about 12× in cost (GLM to Opus), or about 150× with `gpt-oss-120b` included.
2. **Error recovery is where behavior differs.** Some models always retried with a better query (Opus, Sonnet, GPT-6.2), some went straight to a nearby city and said so (Gemini, mostly Kimi and DeepSeek). Llama never fetched a fallback, and in 2 of 3 runs wrote a tool call into its visible text instead of making one.
3. **A regex-based eval can rank the weakest model first.** In round 2, 21 of 22 automatic failures were wrong (mostly honest fallbacks), and 4 bad Llama runs passed, so Llama scored 15/15. Four `admits_failure` misses were just curly apostrophes. In round 1, 7 of 10 failures were clearly the harness or the task (rate limits, strict regexes, an ambiguous question); the other 3 are arguable, because Llama never called the tool.

**Practice that follows:** store full traces for every run, read the failures before trusting a score, and version the harness so results from different checks never mix.

**Limitations / open questions:** Harder tasks (long context, many tools, multi-step plans) are needed to separate the models. Re-grading from stored traces with an LLM judge is untested (Phase 08).
