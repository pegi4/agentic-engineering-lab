# Agentic Engineering Lab

A personal, experiment-driven lab for understanding how agentic AI systems work — built from first principles, measured, and written up in plain English.

The curriculum lives in [ROADMAP.md](ROADMAP.md). This README only links to work that actually exists.

## Current focus

**Phase 01 — Agent Fundamentals.** Building a minimal tool-calling agent loop without an orchestration framework.

## Repository layout

| Directory | Contents |
|---|---|
| [`experiments/`](experiments/) | One directory per experiment, each with its own README (question, method, results). |
| [`knowledge/`](knowledge/) | Concept notes written in my own words. |
| [`benchmarks/`](benchmarks/) | Reproducible comparison suites and their results. |
| [`findings/`](findings/) | Conclusions and technical notes drawn from experiments. |
| [`journal/`](journal/) | Short dated session logs. |

## Experiments

| # | Experiment | Status |
|---|---|---|
| 001 | [Raw agent loop](experiments/001-raw-agent-loop/) | In progress |

## Principles

- Understanding over output: every experiment must be explainable, not just runnable.
- Synthetic fixtures and mock tools only. No real customer data, credentials or company material.
- Record failures and negative results.
- No abstractions before they are needed.
