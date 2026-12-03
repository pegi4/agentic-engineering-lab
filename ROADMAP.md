# Agentic Engineering Lab — Learning & Research Roadmap

> A living, experiment-driven curriculum for understanding, building, evaluating, and operating agentic AI systems — from first principles to independent research.

**Status:** Initial roadmap · 2026-11-26  
**Purpose:** Learn deeply, build reproducible experiments, and publish useful technical work.  
**Scope:** This is a personal learning lab, not a production platform design or a commitment to a particular vendor, language, or framework.

## Start here

- [ ] Read [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents).
- [ ] Read [Effective Context Engineering for AI Agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents).
- [ ] Create `experiments/001-raw-agent-loop/` and implement a minimal tool-calling loop in C# or TypeScript using a model API directly (a provider SDK is fine; no agent orchestration framework yet).
- [ ] Implement the same loop in the other language, using the same model, tool schemas and synthetic fixtures.
- [ ] Run a simple test, record the trace, and write down what the SDK and your own runtime each do.
- [ ] Commit the working experiment and findings. Do not wait until the entire roadmap is complete.

**Current focus:** Phase 01. Everything else is a backlog, not a simultaneous obligation.

## How to use this roadmap

The first nine phases form the **core agentic engineering track**. Phases 10–19 extend it into model engineering, research, advanced system design and evaluation. All nineteen are retained; priorities determine order of work, not whether a topic matters.

- Learn one concept, build a small experiment, measure it, explain it in your own words, and record a conclusion.
- A checked topic means you have evidence of understanding, not merely that you read a tutorial.
- Use coding assistants to accelerate setup and implementation, but be able to explain the core mechanism, inspect the code and diagnose failures yourself.
- Keep one primary experiment active. Time-box unfamiliar frameworks and record blockers instead of trying to master everything at once.
- Prefer repeatable experiments and direct evidence over framework marketing. Revisit assumptions when models and libraries change.
- Introduce evals, security and tracing in Phase 01, even though their deeper treatment appears later. Do not postpone basic safety until Phase 08 or 16.
- Use synthetic data, test accounts, mock tools and budget-limited API credentials. Never commit company code, customer data, secrets, internal architectural documents or sensitive traces to this public repository.
- A public lab does not require social media activity or a publication schedule. Publish useful, reproducible work when it is ready.

### Roadmap at a glance

| Phase | Area | Priority | Indicative first pass |
|---|---|---|---|
| 01 | Agent fundamentals | Core | 1 day |
| 02 | Context & harness engineering | Core | 1–2 days |
| 03 | Agent frameworks | Core | 3–4 days for a survey |
| 04 | Durable execution | Core | 1–2 days |
| 05 | Protocols & integrations | Core | 1 day |
| 06 | Agent compute | Core | 1 day |
| 07 | Agentic user experience | Core | 1 day |
| 08 | Evals, observability & production | Core, cross-cutting | 1 day initially |
| 09 | Agent-native development | Core, cross-cutting | 1 day initially |
| 10 | Model engineering | Advanced | Iterative |
| 11 | Inference engineering | Advanced | Iterative |
| 12 | Advanced retrieval & memory | Advanced | Iterative |
| 13 | Reasoning & planning | Advanced | Iterative |
| 14 | Agent learning & optimization | Advanced | Iterative |
| 15 | Distributed systems | Advanced, cross-cutting | Iterative |
| 16 | Identity, governance & security | Advanced, cross-cutting | Iterative |
| 17 | Evaluation science | Advanced, cross-cutting | Iterative |
| 18 | Agent economics | Advanced | Iterative |
| 19 | Frontier research | Ongoing | Weekly or as useful |

The day estimates are for an initial exposure, not proficiency. Some topics require substantial practice over months or years. SDK names, features, supported languages and release maturity can change; confirm these against official documentation before implementation. Links below are the reading references from the planning conversation, not a fresh verification of every URL or current version.

---

# Part I — Core agentic engineering

## 01 — Agent Fundamentals

**Goal:** Understand what an agent actually does without relying on an agent framework to hide the control loop.

### Concepts

- [ ] LLM inference APIs, messages, roles and conversation state
- [ ] Tool/function calling, tool schemas, arguments, dispatch and tool results
- [ ] Structured outputs versus function calling; validation and malformed responses
- [ ] Streaming text, tool-call deltas, cancellation and incremental response assembly
- [ ] Agent loop, termination criteria, maximum iterations and time/token budgets
- [ ] Error handling, retries, timeout and explicit failure states
- [ ] Prompt chaining, routing, parallelization, orchestrator-worker and evaluator-optimizer patterns
- [ ] Distinguish predetermined workflows from model-directed decisions; know when a simple function is enough
- [ ] Basic request tracing, tool permission checks, synthetic fixtures and deterministic assertions

### Experiments

- [ ] `001-raw-agent-loop`: implement a small C# agent loop using a model API and two mock tools. No agent orchestration framework.
- [ ] `001b-raw-agent-loop-ts`: repeat in TypeScript with the same model and task.
- [ ] Add structured outputs, streaming and conversation state. Trace each model call and tool execution.
- [ ] Simulate invalid arguments, a failing tool and a runaway loop. Verify bounded retries and a clear stop condition.
- [ ] Compare direct model calls, a fixed workflow and an agent loop for the same task.

**Completion evidence:** Both implementations run against the same fixtures. You can draw and explain the complete loop and identify which decisions belong to the model and which belong to application code.

### Read

- [Anthropic — Building Effective Agents](https://www.anthropic.com/research/building-effective-agents)
- [OpenAI — A Practical Guide to Building AI Agents](https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/)

## 02 — Context Engineering & Agent Harness

**Goal:** Understand how to construct an effective agent environment rather than treating prompting as the entire problem.

### Concepts

- [ ] Context window, token budgets, instruction hierarchy, conversation and session state
- [ ] Context selection, progressive disclosure, context pruning, compaction and summarization
- [ ] Short-term versus long-term memory; retrieval and persistent task state
- [ ] Agent Skills and `SKILL.md`: discovery, metadata, progressive loading and references
- [ ] Dynamic tool discovery and selection; narrow tool sets versus large catalogs
- [ ] Planning, task lists, progress tracking, subagents and isolated contexts
- [ ] Agent harness versus model versus session versus compute sandbox
- [ ] Guardrails, middleware, hooks, cancellation and policy enforcement outside the model
- [ ] Long-running tasks, context resets, checkpoints and recovery from partial progress

### Experiments

- [ ] `002-custom-harness`: build a small harness over the raw loop, separating context assembly, tools, execution and state.
- [ ] `003-context-engineering`: give an agent a catalog of 20 synthetic skills. Compare eager loading with metadata-first progressive loading.
- [ ] Measure success, prompt tokens, latency and wrong-skill selections; do not assume progressive loading always wins.
- [ ] Force a context limit or context reset during a multi-step task; resume using a compact task state and verify the outcome.
- [ ] Compare a single agent with a delegated subagent that has isolated context.

**Completion evidence:** A documented experiment shows what changes when you alter context assembly, skills or compaction. You can explain the responsibility boundaries without naming an SDK.

### Read

- [Anthropic — Effective Context Engineering for AI Agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)
- [Anthropic — Effective Harnesses for Long-Running Agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)
- [Anthropic — Harness Design for Long-Running Apps](https://www.anthropic.com/research/harness-design-long-running-apps)
- [Agent Skills Specification](https://agentskills.io/)
- [Anthropic — Scaling Managed Agents](https://www.anthropic.com/research/managed-agents)

## 03 — Agent Frameworks

**Goal:** Compare important ecosystems on the same problem and understand which parts of the raw loop and harness they abstract.

### Framework exploration checklist

| Done | Technology | What to investigate | Documentation |
|---|---|---|---|
| [ ] | Microsoft.Extensions.AI | .NET model abstraction, `IChatClient`, middleware | [Docs](https://learn.microsoft.com/en-us/dotnet/ai/microsoft-extensions-ai) |
| [ ] | Microsoft Agent Framework | C# agents, HarnessAgent, skills, state, workflows | [Docs](https://learn.microsoft.com/en-us/agent-framework/) |
| [ ] | Vercel AI SDK | TypeScript model providers, ToolLoopAgent, structured output and streaming | [Docs](https://ai-sdk.dev/) |
| [ ] | OpenAI Agents SDK | Agent loops, handoffs, guardrails, tracing, sandbox-enabled agents where available | [JS docs](https://openai.github.io/openai-agents-js/) · [Python docs](https://openai.github.io/openai-agents-python/) |
| [ ] | Claude Agent SDK | General-purpose harness, tools, permissions, sessions | [SDK](https://github.com/anthropics/claude-agent-sdk-typescript) |
| [ ] | Mastra | TypeScript agents, workflows, memory, evals | [Docs](https://mastra.ai/docs) |
| [ ] | LangGraph + Deep Agents | Stateful graphs, checkpointing, interrupts, higher-level harness | [Docs](https://docs.langchain.com/) |
| [ ] | AWS Strands Agents | Model-driven agents, provider independence, AWS integration | [Docs](https://strandsagents.com/) |
| [ ] | Google ADK | Agent composition, orchestration and ecosystem | [Docs](https://google.github.io/adk-docs/) |
| [ ] | Codex SDK & App Server | Coding agent sessions, integration and event interfaces | [Codex as a platform](https://developers.openai.com/blog/codex-as-a-platform) |

Start with the first four. Survey the others before deciding where deeper study is useful. These are not all equivalent: some are model libraries, some orchestration frameworks, some general-purpose or coding harnesses. Note when a feature belongs to the model provider or external runtime rather than the SDK.

### Shared reference scenario

Use one synthetic customer-service case across all framework experiments:

1. Receive a fake customer email.
2. Discover the relevant skill.
3. Verify a mock transaction via a tool or MCP server.
4. Prepare a reply without sending it.
5. Request human approval for the exact proposed action.
6. Send the approved reply to a fake outbox.
7. Wait for a synthetic external event.
8. Resume and update a mock CRM, respecting policy and preventing duplicate side effects.

For an initial framework survey, implement steps 1–4 and a simple approval gate first. Add persistence and external events in Phase 04. Record unsupported features and external dependencies rather than forcing every SDK to provide everything.

### Comparison protocol

- [ ] Use identical fixtures, model version, task goals, tool contracts, permission rules, and scoring criteria where feasible.
- [ ] Record model settings, package versions, elapsed setup time, handwritten/generated code, dependency count and developer friction.
- [ ] Evaluate task success, correct tool calls, cost, latency, failure handling, streaming, context control, observability and ease of extension.
- [ ] Compare .NET/C# and TypeScript fairly, including compiler feedback and AI coding agent iteration. Avoid concluding that differences in models are differences in frameworks.
- [ ] Write `benchmarks/framework-comparison.md` with evidence, tradeoffs and unknowns. Mark untested capabilities as such.

**Completion evidence:** A comparable baseline for the principal C# and TypeScript candidates, a small runnable example or explicit blocker for each remaining framework, and a reasoned explanation of what each abstraction buys you.

## 04 — Durable Execution

**Goal:** Understand how agentic decisions and deterministic durable infrastructure coexist.

### Concepts

- [ ] Persistence, checkpoints, replay, activities, durable timers, signals and external events
- [ ] Human-in-the-loop approvals, exact action binding and policy rechecks
- [ ] Suspend/resume, worker restart, retries, timeouts and cancellation
- [ ] Idempotency, duplicate delivery, reconciliation, versioning and state ownership
- [ ] Model-driven steps versus deterministic orchestration; nondeterministic work outside replay-sensitive code
- [ ] Agent runs, business case state and workflow state as distinct concepts

### Technologies

- [ ] [Temporal](https://docs.temporal.io/) — workflow replay, activities, signals, timers and worker model
- [ ] [Microsoft Agent Framework / Durable extension](https://learn.microsoft.com/en-us/agent-framework/) — durable agents and workflows; verify hosting and release status
- [ ] [Vercel Workflow SDK](https://github.com/vercel/workflow) — durable TypeScript functions and WorkflowAgent where available
- [ ] [LangGraph](https://docs.langchain.com/) — checkpoints, interrupts and stateful graphs; distinguish checkpointing from full durable orchestration

### Experiments

- [ ] Extend the shared case scenario to wait for an approval and an external event without keeping a model call open.
- [ ] Stop a development worker mid-run, restart it, and prove that it can recover.
- [ ] Replay a duplicate event and simulate a failure after the fake outbox write but before acknowledging success. Verify no duplicate business effect.
- [ ] Reject an approval, expire it, and change the payload after approval. Ensure unauthorized actions cannot execute.
- [ ] Compare the four approaches by implementation complexity, guarantees, deployment requirements and debugging experience.

**Completion evidence:** A reproducible restart/recovery test, durable state diagram and an explanation of the limits of exactly-once claims.

## 05 — Protocols & Integrations

**Goal:** Understand how agents connect to tools, users, apps and other agents through interoperable protocols.

### Concepts and standards

- [ ] MCP: client, server, host, tools, resources, prompts, discovery, capabilities and transports
- [ ] MCP authorization, tool validation and trust boundaries
- [ ] MCP Apps: UI resources, tool-linked UI metadata, iframe isolation, host/app bridge and application context
- [ ] MCP Apps in practice (interactive connectors in Claude): opening an app beside the chat or full screen, app tools (the model acts inside the app's UI) and embedded websites. App tools and embedded websites are in public preview (2026-11); check which hosts and plans support what
- [ ] AG-UI: agent-to-user-interface events, streaming and state synchronization
- [ ] A2A: agent discovery, tasks and inter-agent communication; distinguish from MCP
- [ ] Capability negotiation, protocol versioning, error handling and lifecycle management

### Experiments

- [ ] Build a small .NET MCP server with synthetic CRM read and update tools.
- [ ] Connect it to a C# agent and a TypeScript agent without changing the server contract.
- [ ] Build an MCP App for inspecting mock case data. Render it using the official basic-host example first, then an Angular host.
- [ ] **`015-mcp-apps`**: try MCP Apps hands-on, in small steps:
  - [ ] Try an existing interactive connector in Claude as a user. Note what the model can see and do inside the app, and what needs approval.
  - [ ] Run an official example (e.g. `@modelcontextprotocol/server-map`) and trace the flow: tool call → `_meta.ui.resourceUri` → `ui://` resource → sandboxed iframe → `ui/initialize` and `tools/call` over `postMessage`.
  - [ ] Build a step-through simulator of that flow: host, server and iframe side by side, with every JSON-RPC message.
  - [ ] Render the same app in basic-host and in Claude (a local server needs a tunnel and a custom connector; use synthetic data only), and compare how each host behaves.
  - [ ] Add app tools, so the model changes what the app shows. Check who decides each action: user, model, app or host.
  - [ ] Attack it: try parent-page access, a blocked network origin, and an unauthorized tool call from the UI. Record what the iframe, CSP, host and server each stop.
- [ ] Explore `AppBridge`, UI-to-tool calls, app-to-host context updates, and inline versus side-panel rendering.
- [ ] Try AG-UI streaming independently of MCP Apps. Compare with a small custom SSE/event interface.
- [ ] Implement a minimal A2A exchange between two test agents; identify when a local function or MCP tool is simpler.
- [ ] Test that malformed or unauthorized UI/tool actions are denied by trusted backend code.

**Completion evidence:** One external MCP server works with multiple hosts; one interactive app communicates with its host; you can explain the distinct roles of MCP, MCP Apps, AG-UI and A2A.

### Read

- [MCP Specification](https://modelcontextprotocol.io/)
- [MCP Apps — Overview](https://modelcontextprotocol.io/extensions/apps/overview) and [build guide](https://modelcontextprotocol.io/extensions/apps/build)
- [Claude — Open your apps in Claude and work in them together](https://claude.com/resources/articles/interactive-connectors-full-tool) (interactive connectors, 2026-11-10)
- [Claude — MCP Apps getting started](https://claude.com/docs/connectors/building/mcp-apps/getting-started)
- [MCP Apps SDK](https://github.com/modelcontextprotocol/ext-apps)
- [MCP Apps Basic Host](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/basic-host)
- [AG-UI](https://docs.ag-ui.com/)
- [A2A Protocol](https://a2a-protocol.org/)

## 06 — Agent Compute: Sandboxes, Browser, Files

**Goal:** Give an agent bounded execution capabilities while keeping the trusted control plane separate from untrusted generated code.

### Concepts

- [ ] Code execution, shell execution, browser execution and tool-mediated host access
- [ ] Compute isolation (containers, microVMs, WASM), resource limits and restricted network access
- [ ] Workspace filesystem, upload/download, artifact storage, session lifecycle and cleanup
- [ ] Persistent workspaces, suspend/resume and snapshots where supported
- [ ] Security boundaries, tenant isolation, credentials, audit, output validation and cost limits
- [ ] Compare short-lived interpreters, general-purpose workspaces and a sandbox-enabled harness

### Technologies to investigate

- [ ] [AWS Bedrock AgentCore Code Interpreter](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/code-interpreter-getting-started.html) — managed execution
- [ ] [AWS Bedrock AgentCore Browser](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/) — managed browser environment
- [ ] [E2B](https://e2b.dev/docs) — agent sandboxes
- [ ] [Daytona](https://www.daytona.io/docs/) — agent development environments
- [ ] [OpenAI Agents SDK](https://openai.github.io/openai-agents-js/) — sandbox-enabled agent harness; confirm SDK version and runtime requirements
- [ ] [Microsoft Hyperlight / CodeAct](https://learn.microsoft.com/en-us/agent-framework/integrations/hyperlight) — isolated code execution and tool composition; confirm package maturity
- [ ] [Azure Container Apps Sandboxes](https://learn.microsoft.com/en-us/azure/container-apps/sandboxes-overview) — stateful compute workspaces; compare with [Dynamic Sessions](https://learn.microsoft.com/en-us/azure/container-apps/sessions)

AWS is a useful starting point for the lab, not a restriction. Compare service availability, isolation model, supported languages, network policies, lifecycle, regional availability, operational burden and pricing. Do not assume all products are full workspace sandboxes or production-ready equivalents.

### Experiments

- [ ] Give an agent a synthetic CSV. Generate and run a Python script in a sandbox and return a validated Excel file, PDF and chart.
- [ ] Repeat with a different execution provider and identify portability limits.
- [ ] Test file transfers, workspace restoration, resource quotas, restricted outbound access, cleanup and separation between two synthetic tenants.
- [ ] Test a browser on a local mock website, using a non-production test account.
- [ ] Ensure no production credentials, host filesystem access or unauthorized backend actions are exposed to generated code.

**Completion evidence:** A working artifact-generation demo and a documented, testable comparison of the sandbox providers' capabilities and limitations.

## 07 — Agentic User Experience: GenUI, Artifacts, MCP Apps

**Goal:** Build interactive agent experiences and distinguish three complementary UI delivery models.

| Approach | Meaning |
|---|---|
| Generative UI | Model produces a structured UI description rendered by trusted application components. |
| Artifacts | Model generates code or content for a new application or document, rendered or executed in a controlled environment. |
| MCP Apps | A tool-linked application provides UI resources and communicates through a standard host/app protocol. |
| Native UI | Platform-owned Angular components or embedded business applications; not inherently MCP Apps. |

### Concepts

- [ ] Structured UI schemas, component registries, validation, streaming rendering and fallback UI
- [ ] Artifact generation, versioning, storage, preview, execution isolation and lifecycle
- [ ] Sandboxed iframe, host bridge, permitted tool calls and untrusted content
- [ ] Shared state, selection context, user-to-agent and agent-to-app interactions
- [ ] Split-view (chat + application surface), inline views and opening the same app in different surfaces
- [ ] Accessibility, error states, responsive layout and clear approval UI

### Experiments

- [ ] Build one small Angular playground with a chat pane and a right-side application surface.
- [ ] Implement a structured GenUI component demo (table, chart, form).
- [ ] Render a generated HTML/JS artifact in an isolated preview.
- [ ] Render the Phase 05 MCP App (`015-mcp-apps`) in the same host, inline and in the side panel.
- [ ] Verify that user selection updates the agent context and that business mutations always use authorized backend tools.
- [ ] Compare when native UI, GenUI, Artifacts and MCP Apps are the simplest fit.

**Completion evidence:** A demo showing all three interactive approaches and a written explanation of why an iframe alone does not make an application an MCP App.

## 08 — Evals, Observability & Production

**Goal:** Make agent performance observable, reproducible and safer to operate.

### Concepts

- [ ] OpenTelemetry: spans, traces, correlation IDs, metrics and logs
- [ ] Model, tool, workflow and sandbox tracing; distributed context propagation
- [ ] Separate debugging/telemetry from business audit records; redact sensitive content
- [ ] Trajectory evaluation, task success, regression evals, cost and latency tracking
- [ ] Prompt injection, untrusted tool results, tenant isolation and least privilege
- [ ] Retries, cancellation, rate limits, concurrency limits and operational failure modes
- [ ] Evaluation datasets, deterministic checks and model-based graders with limitations

### Experiments

- [ ] Instrument the shared case scenario end-to-end with OpenTelemetry.
- [ ] Create a small synthetic eval suite (normal tasks, ambiguous tasks, failing tools, denied actions and duplicate events).
- [ ] Compare two harness versions; measure task success, latency, cost and human intervention.
- [ ] Validate that a malicious-looking string inside a mock document is treated as data, not an authority to bypass policy.
- [ ] Write a regression test for every interesting failure.

**Completion evidence:** A trace for a successful run and a failed run, a reproducible eval command, documented results and independently enforced access controls.

### Read

- [Anthropic — Demystifying Evals for AI Agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)
- [OpenTelemetry](https://opentelemetry.io/docs/)

## 09 — Agent-Native Software Engineering

**Goal:** Design a development environment where coding agents can work effectively while engineers retain control of architecture, quality and security.

### Concepts

- [ ] Engineering harness versus the business agent harness
- [ ] `AGENTS.md`, scoped instructions, `CLAUDE.md` where useful, and reusable development skills
- [ ] Repository navigation, explicit architecture boundaries and executable specifications
- [ ] Git worktrees, isolated environments and parallel coding agents
- [ ] Automated code review, architecture tests, linters, compilers and CI feedback loops
- [ ] Reproducible bootstrap, test fixtures, local verification and documented failure modes
- [ ] Human review, protected merges, permissions and no production secrets in agent environments

### Experiments

- [ ] Give Codex and Claude Code the same small lab issue with identical acceptance criteria.
- [ ] Compare task completion, test pass rate, unnecessary changes, iteration count and ease of review.
- [ ] Improve the repo instructions or verification tooling based on observed failures; rerun the task.
- [ ] Add a minimal CI workflow and a one-command verification path once real experiments exist.

**Completion evidence:** A small repeatable coding-agent experiment demonstrating that improved tooling or feedback changes outcomes, not just a large instruction file.

### Read

- [OpenAI — Harness Engineering](https://openai.com/index/harness-engineering/)
- [OpenAI — Codex as a Platform](https://developers.openai.com/blog/codex-as-a-platform)

---

# Part II — Advanced AI & systems engineering

## 10 — Model Engineering

**Goal:** Understand the capabilities and limitations of the models underneath the application APIs. This does not require training a frontier model.

- [ ] Neural network basics, gradient descent and backpropagation
- [ ] Transformers, attention, embeddings, positional representations and tokenization
- [ ] Pretraining, next-token prediction and scaling concepts
- [ ] Post-training, supervised fine-tuning (SFT), preference optimization, RLHF and RLAIF
- [ ] Parameter-efficient fine-tuning: LoRA and QLoRA
- [ ] Dense versus mixture-of-experts (MoE) models
- [ ] Reasoning models and inference-time computation
- [ ] Multimodal models: text, vision, audio and video
- [ ] Understand the distinction between model weights, inference configuration, prompt/context and agent harness

**Experiment:** Train or inspect a tiny educational model, run a small open-weight model locally, and compare its tool-calling and structured-output performance with a hosted model on the same fixtures. Record limitations of the comparison. Optional deeper experiment: supervised or LoRA adaptation on a small public or synthetic dataset with a held-out evaluation set.

**Read:** [Andrej Karpathy — Neural Networks: Zero to Hero](https://github.com/karpathy/nn-zero-to-hero), [Hugging Face LLM Course](https://huggingface.co/learn/llm-course/).

**Completion evidence:** Explain attention, training versus inference, tokenization and post-training in your own words; reproduce one small model experiment.

## 11 — Inference Engineering

**Goal:** Understand model serving performance and the costs beneath agent calls.

- [ ] Prefill versus decoding, time to first token and tokens per second
- [ ] KV cache, prefix caching and context length effects
- [ ] Continuous batching, scheduling, throughput versus latency
- [ ] Speculative decoding, quantization, GPU memory and memory bandwidth
- [ ] Model routing, serving gateways, streaming and concurrency
- [ ] Hosted inference versus self-hosted models; hardware and deployment tradeoffs
- [ ] Investigate [vLLM](https://docs.vllm.ai/en/latest/), [SGLang](https://github.com/sgl-project/sglang), [llama.cpp](https://github.com/ggml-org/llama.cpp), [Ollama](https://ollama.com/) and [Hugging Face Transformers](https://huggingface.co/docs/transformers/)

**Experiment:** Serve a small model using an available local or budget-limited environment. Compare short and long prompts, cold and warm requests, concurrency and quantization where feasible. Record hardware, model, output lengths and settings. Lack of a GPU is a valid constraint; use a CPU-friendly model or study published results separately from your own measurements.

**Completion evidence:** Explain the major bottlenecks and present measured latency/throughput results without overgeneralizing across hardware or model sizes.

## 12 — Advanced Retrieval & Memory

**Goal:** Understand knowledge retrieval and agent memory beyond simply using a vector database.

- [ ] Embeddings, vector search, lexical search, hybrid retrieval, chunking and metadata filtering
- [ ] Reranking, query rewriting, retrieval evaluation and citations/provenance
- [ ] Agentic RAG and GraphRAG; when simple retrieval is preferable
- [ ] Episodic, semantic, procedural and temporal memory
- [ ] Memory consolidation, retrieval, updates, stale information and deletion
- [ ] Privacy, authorization, tenant isolation and access filtering before retrieval
- [ ] Compare [pgvector](https://github.com/pgvector/pgvector), PostgreSQL full-text search, [LlamaIndex](https://docs.llamaindex.ai/), [Microsoft GraphRAG](https://microsoft.github.io/graphrag/), [Mem0](https://docs.mem0.ai/), [Letta](https://docs.letta.com/) and [Graphiti/Zep](https://github.com/getzep/graphiti)

**Experiment:** Construct a synthetic corpus with contradictory, temporal and irrelevant records. Compare lexical, vector, hybrid, reranked and agent-directed retrieval on the same questions. Then compare simple persistent memory with a memory framework while holding the model and embedding configuration fixed where feasible. Measure retrieval and answer quality separately.

**Completion evidence:** A controlled retrieval benchmark and a reasoned choice of memory strategy, including failure cases and deletion/access requirements.

## 13 — Advanced Reasoning & Planning

**Goal:** Learn when more elaborate decision-making patterns improve agent performance and when they merely increase cost.

- [ ] ReAct (reasoning and acting): [paper](https://arxiv.org/abs/2210.03629)
- [ ] Plan-and-Execute, replanning and task decomposition
- [ ] Tree of Thoughts: [paper](https://arxiv.org/abs/2305.10601)
- [ ] Reflexion and feedback: [paper](https://arxiv.org/abs/2303.11366)
- [ ] Self-Consistency: [paper](https://arxiv.org/abs/2203.11171)
- [ ] Monte Carlo Tree Search concepts and search-based planning
- [ ] Verifier models, evaluator-optimizer and Best-of-N
- [ ] Multi-agent collaboration, delegation, coordination and communication costs
- [ ] Reasoning budgets, stopping criteria and handling uncertainty

**Experiment:** Implement a plain loop, planner-executor and independent verifier variant for the same suite of tasks. Add one search-based or multi-agent variant if useful. Compare success rate, latency, model calls, token use and failure modes. Use externally checkable outcomes rather than requiring access to private model reasoning.

**Completion evidence:** A controlled comparison showing whether additional planning or verification helps for particular tasks, and where it hurts.

## 14 — Agent Learning & Optimization

**Goal:** Build an evidence-driven improvement loop rather than manually tweaking prompts forever.

- [ ] Collect permitted trajectories, outcomes, feedback and error categories
- [ ] Dataset construction, train/validation/test splits and regression suites
- [ ] Automatic prompt and instruction optimization, skill refinement and tool schema design
- [ ] [DSPy](https://dspy.ai/) and metric-driven optimization
- [ ] GEPA and reflective prompt optimization; inspect optimizer assumptions
- [ ] Trajectory learning, continual learning and memory versus weight updates
- [ ] Versioning, approval, rollout and rollback of improved agent configurations
- [ ] Distinguish offline improvements from uncontrolled self-modification in production

**Experiment:** Define a measurable task, optimize prompts or skill instructions on a training set, then test against held-out cases. Compare with a manual baseline and repeat to detect overfitting. Publish improved versions only after validation; never allow learned instructions to change permissions.

**Completion evidence:** An optimization report with a baseline, held-out metrics, regression checks and documented tradeoffs.

## 15 — Distributed Systems Engineering

**Goal:** Understand the reliability principles that survive changes in AI frameworks.

- [ ] Event-driven architecture, message queues, event ordering and delivery semantics
- [ ] State machines, event sourcing, CQRS and sagas; when not to use them
- [ ] Idempotency, transactional outbox, consistency and reconciliation
- [ ] Distributed locks, concurrency control and race conditions
- [ ] Backpressure, rate limiting, load shedding, retry budgets and fault tolerance
- [ ] Database transactions, isolation levels, indexes, storage and partitioning
- [ ] Networking, timeouts, failure domains and horizontal scaling
- [ ] Modular monoliths, separate workers, microservices and their actual tradeoffs

**Experiment:** Build a small API/worker system with a durable task queue and synthetic external action. Inject worker failure, duplicate deliveries and concurrent updates. Verify invariants, retries and observable recovery. Compare the simplest design with a more complex alternative.

**Read:** Martin Kleppmann and Chris Riccomini, *Designing Data-Intensive Applications* (use the available edition); [Temporal documentation](https://docs.temporal.io/).

**Completion evidence:** Demonstrate how the system preserves correctness through failures, and explain the consistency guarantees and their limitations.

## 16 — Agent Identity, Governance & Security

**Goal:** Treat agent security as a systems problem, not a prompt-engineering feature.

- [ ] Agent identity, user identity, workload identity and delegated authorization
- [ ] OAuth 2.0, OIDC, access tokens and scoped credentials
- [ ] RBAC, ABAC, relationship-based access and policy-as-code
- [ ] MCP authorization, capability scoping, least privilege and tenant isolation
- [ ] Untrusted content, prompt injection, confused deputy risks and tool output validation
- [ ] Human-in-the-loop approval, payload binding, revocation and auditability
- [ ] Data provenance, sensitive data minimization, artifact isolation and retention
- [ ] Secure supply chain, dependency review and secrets management
- [ ] Compare [OPA](https://www.openpolicyagent.org/), [Cedar](https://www.cedarpolicy.com/), [OpenFGA](https://openfga.dev/) and [AWS IAM](https://docs.aws.amazon.com/iam/)

**Experiment:** Create two synthetic tenants with separate permissions and mock records. Verify allowed reads, denied cross-tenant reads, rejected unapproved writes, revoked permissions and invalid action arguments. Exercise the trust boundary only in an authorized local/test system. Keep security enforcement in backend policy, not model instructions.

**Read:** [OWASP MCP Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html), [OWASP GenAI Security Project](https://genai.owasp.org/).

**Completion evidence:** A permission matrix, tests proving denied actions stay denied, a lightweight threat model and a clear audit trail.

## 17 — Evaluation Science

**Goal:** Measure agent capability, reliability and behavior rigorously enough to support engineering decisions.

### Measurement concepts

- [ ] Task success, reliability across repeated runs, efficiency and autonomy
- [ ] Robustness to perturbations, safety, recovery and human intervention rate
- [ ] Ground-truth assertions, task-level and trajectory-level grading
- [ ] Judge calibration, rubric design, inter-rater agreement and judge bias
- [ ] Dataset leakage, contamination, held-out tasks, sampling and uncertainty
- [ ] Fair comparisons, reproducibility, error taxonomies and statistical interpretation
- [ ] Latency and cost distributions, not just a single average

### Benchmarks to understand

| Done | Benchmark | Focus |
|---|---|---|
| [ ] | [SWE-bench](https://www.swebench.com/) | Software issue resolution |
| [ ] | [Terminal-Bench](https://www.tbench.ai/) | Terminal-based tasks |
| [ ] | [METR Time Horizons](https://metr.org/time-horizons/) | Task duration and model/agent capability |
| [ ] | [GAIA](https://huggingface.co/gaia-benchmark) | Complex general-assistant tasks |
| [ ] | [BFCL](https://gorilla.cs.berkeley.edu/leaderboard.html) | Function calling |
| [ ] | [WebArena](https://webarena.dev/) | Web application tasks |
| [ ] | [τ-bench](https://github.com/sierra-research/tau-bench) | Tool use and business policies |
| [ ] | [LongMemEval](https://github.com/xiaowu0162/LongMemEval) | Long-term memory |
| [ ] | [OSWorld](https://os-world.github.io/) | Computer use |

**Experiment:** Build a small held-out benchmark inspired by the mock customer-service case. Repeat runs under the same settings, grade business outcomes with deterministic tests where possible, and report sample size, failure categories and uncertainty. Compare a public benchmark's methodology with your own task-specific needs. Do not present a tiny lab benchmark as a general leaderboard.

**Completion evidence:** A reproducible evaluation suite and report with stated methods, denominators, limitations and enough information for another engineer to replicate the comparison.

## 18 — Agent Economics

**Goal:** Optimize cost and quality at the level of completed business tasks, not just token prices.

- [ ] Cost per run versus cost per successful task
- [ ] Model pricing, compute, storage, tool costs and human intervention
- [ ] Model cascading, dynamic routing and smaller-model baselines
- [ ] Caching, batch inference, context optimization and reasoning budgets
- [ ] Latency/quality/cost tradeoffs and cost-aware orchestration
- [ ] Unit economics, throughput, concurrency and budget constraints

**Experiment:** Compare at least two model/harness configurations on the same task suite. Record total cost, completion rate, retries, human intervention and elapsed time. Compute observed cost per successful task as total cost / number of successful tasks, with an explicit accounting of excluded costs. Compare model cascading against a strong single-model baseline.

**Completion evidence:** A cost-quality comparison and a clear explanation of why a more expensive model can sometimes yield lower cost per completed task.

## 19 — Frontier Research & Continuous Learning

**Goal:** Develop a repeatable research habit, not an obligation to follow every release.

### Sources

- [ ] [Anthropic Engineering](https://www.anthropic.com/engineering)
- [ ] [OpenAI Research](https://openai.com/research/)
- [ ] [Google DeepMind Research](https://deepmind.google/research/)
- [ ] [Hugging Face Papers](https://huggingface.co/papers)
- [ ] [METR](https://metr.org/)
- [ ] [Simon Willison](https://simonwillison.net/)
- [ ] [Lilian Weng](https://lilianweng.github.io/)
- [ ] [arXiv — Artificial Intelligence](https://arxiv.org/list/cs.AI/recent)

### Research practice

- [ ] Identify the question, assumptions, method, baseline, dataset and limitations of a paper or technical report.
- [ ] Separate primary evidence from commentary and vendor claims.
- [ ] Reproduce one small result or core idea using available compute and synthetic/public data.
- [ ] Change one variable, compare with a baseline and record negative results.
- [ ] Track useful emerging concepts in a backlog rather than immediately switching technologies.
- [ ] Write an English technical note, and publish if the results are useful and safe to share.

**Completion evidence:** Ongoing. A useful milestone is one reproducible independent investigation with source references, limitations and a clear result. Original research may be a new comparison, a replication, a failure analysis or a better engineering method; it need not be a novel model.

---

# Part III — Execution system

## Suggested repository structure

Keep the initial commit small. Create directories when experiments actually need them.

```text
agentic-engineering-lab/
├── README.md                 # Public introduction and links to real work
├── ROADMAP.md                # This file: durable learning backlog
├── AGENTS.md                 # Instructions for coding assistants, when needed
├── .gitignore                # Secrets, local env files, generated outputs
├── knowledge/                # Explanations in your own words
├── experiments/
│   ├── 001-raw-agent-loop/
│   ├── 002-custom-harness/
│   ├── 003-context-engineering/
│   └── ...
├── fixtures/                 # Synthetic data, skills and mock tools
├── benchmarks/               # Reproducible comparison suites and results
├── findings/                 # Technical notes and conclusions
├── research-papers/           # Notes and links, not copyrighted paper dumps
├── journal/                  # Optional research log; keep sensitive notes private
└── projects/                 # Larger integrations and original work
```

Possible later experiment directories: `004-microsoft-agent-framework`, `005-vercel-ai-sdk`, `006-openai-agents-sdk`, `007-claude-agent-sdk`, `008-mastra`, `009-langgraph`, `010-aws-strands`, `011-google-adk`, `012-codex-sdk`, `013-durable-execution`, `014-mcp`, `015-mcp-apps`, `016-sandbox`, `017-generative-ui`, `018-evals`. Numbering is illustrative; do not create empty directories for the sake of completeness.

## Research loop

**Discover → Study → Build → Measure → Document → Improve.**

For every experiment, start with a question and a simple baseline. Record failures instead of hiding them. A small experiment that changes your understanding is more useful than a large demo you cannot explain.

### Experiment README template

Copy this into each new experiment's README and fill only what is relevant.

```markdown
# Experiment NNN — Title

## Research question
What exactly am I trying to understand?

## Hypothesis
What do I expect, and what evidence would change my mind?

## Setup
- Date and environment:
- Model/provider/version and settings:
- SDK and dependency versions:
- Synthetic/public fixtures:
- Baseline and comparison:
- Time/cost/resource limits:

## Method
Describe the steps and what is kept constant.

## Reproduction
Commands, prerequisites, expected output; use placeholders for secrets.

## Metrics
Task success, correctness, latency, cost, or other relevant measures.

## Results
Include observed data, number of runs, failures and uncertainty.

## What I learned
Explain the underlying mechanism in your own words.

## Limitations
What did I not test? What assumptions may not generalize?

## Next step
One concrete follow-up, or why no further work is necessary.

## References
Primary sources and documentation.
```

### Definition of done for a learning topic

- [ ] I can explain what the concept is, why it exists, and when not to use it.
- [ ] I have built a minimal example, or recorded why it is not feasible yet.
- [ ] I have observed a failure or limitation and know how to investigate it.
- [ ] I have recorded the result and can reproduce it later.
- [ ] I know what I still do not understand.

## Suggested first 90 days

| Time | Focus | Deliverable |
|---|---|---|
| Days 1–14 | Phases 01–09: first pass through core concepts, frameworks, protocols and infrastructure | Raw loop, harness and one integrated case; framework notes |
| Days 15–30 | Phases 10–12: models, inference, retrieval and memory | Local model/inference experiment and retrieval comparison |
| Days 31–45 | Phases 13–14: planning, reasoning and optimization | Controlled planner/verifier comparison and held-out optimization test |
| Days 46–60 | Phases 15–16: distributed systems, governance and security | Failure recovery and access-control test suite |
| Days 61–75 | Phases 17–18: evaluation and economics | Reproducible benchmark with cost-quality report |
| Days 76–90 | Phase 19 and integrated research | An independently designed harness experiment or technical report |

Treat the 90-day plan as a flexible first pass. Evaluation, privacy, security and traceability are continuous from day one. Shift work forward or backward as needed; there is no penalty for taking longer. Completing a section does not mean mastering the discipline.

## Longer horizon

| Horizon | Direction |
|---|---|
| Month 1 | Agentic foundations, SDK literacy and first reliable prototypes |
| Months 2–3 | Durable agents, protocols, sandbox, GenUI, memory, production systems |
| Months 4–6 | Advanced model/inference knowledge, reasoning, security and evals |
| Months 7–12 | Deeper independent research, original harness experiments, selected open-source contributions |
| Beyond | Continue technical depth, build products, collaborate and pursue relevant engineering opportunities |

A suggested distribution of available learning time: 50% practical experiments, 20% theory/documentation, 15% research papers, 10% recording findings and 5% industry tracking. Adjust based on the phase and keep the workload sustainable alongside school, work and rest.

## Public proof of work (optional, gradual)

- [ ] Keep a clear README that links to completed experiments, not promises or inflated claims.
- [ ] Document a small working experiment in English with runnable instructions.
- [ ] Publish one comparison with reproducible measurements, including negative results.
- [ ] When relevant, contribute a small documentation fix, test or bug reproduction to an existing open-source project.
- [ ] Later, consider a standalone public benchmark or technical article based on genuine findings.

No followers, daily social posts, personal branding or public schedule are necessary. A public GitHub repository is public from the first commit: use only material you have the right to share, and keep personal/company notes, credentials, private logs and customer-related material out of it. Review staged files before every push. A `.gitignore` is a useful precaution, not a security boundary.

## First practical milestone

Build a **minimal agent loop that calls two synthetic tools**, in C# and TypeScript. Then add skills and context management, compare SDKs, and only afterward integrate durability, MCP Apps and sandbox execution. The goal is understanding before infrastructure complexity.

A possible prompt for a coding assistant:

> Read ROADMAP.md. Help me implement only the first experiment in Phase 01: a minimal tool-calling agent loop without an agent orchestration framework. Explain each mechanism, make small changes, keep test fixtures synthetic, avoid unnecessary abstractions, and add reproducible tests. Do not work ahead or choose the final architecture for me. Do not access production systems, commit secrets, or push changes without my explicit instruction.

**Keep building the roadmap as knowledge grows. The roadmap is a map, not a deadline or a measure of personal worth.**
