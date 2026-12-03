#!/usr/bin/env node
// Live raw agent loop against OpenRouter (OpenAI Chat Completions format).
// Same tasks and mock tools as simulator/index.html, but a real model decides.
// Every run is appended to benchmarks/runs.jsonl and summarized in benchmarks/model-scoreboard.md.
//
//   node experiments/001-raw-agent-loop/live/run.mjs --list-models [--filter claude]
//   node experiments/001-raw-agent-loop/live/run.mjs --credits
//   node experiments/001-raw-agent-loop/live/run.mjs --models <id>[,<id>...] [--tasks all|one-tool,...] [--repeat 1] [--budget 1]
//   node experiments/001-raw-agent-loop/live/run.mjs --dry-run --models fake/scripted     (no network, no cost)

import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";
import { buildScoreboard } from "../../../scripts/scoreboard.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
try { process.loadEnvFile(join(ROOT, ".env")); } catch { /* no .env: rely on the real environment */ }

const API = "https://openrouter.ai/api/v1";
const EXPERIMENT = "001-raw-agent-loop";
const HARNESS = "001-live-v2"; // bump when the loop, tools, prompts or checks change, so results stay comparable
const RUNS_LOG = join(ROOT, "benchmarks/runs.jsonl");
const TRACE_DIR = join(ROOT, "traces/local"); // git-ignored: full transcripts for inspection

// ---------------------------------------------------------------- mock tools (synthetic data)

const WEATHER = {
  ljubljana: { city: "Ljubljana", temp_c: 6, condition: "light rain", precipitation_mm: 3.2 },
  zagreb: { city: "Zagreb", temp_c: 9, condition: "cloudy", precipitation_mm: 0 },
};

function makeTools() {
  const clock = { minute: 40 }; // synthetic Tokyo clock: starts 16:40, +1 minute per call
  return {
    get_weather: {
      schema: { type: "function", function: {
        name: "get_weather",
        description: "Get the current weather for a city. Returns temperature in °C, condition and precipitation.",
        parameters: { type: "object", properties: { city: { type: "string", description: "City name, e.g. Ljubljana" } }, required: ["city"] },
      } },
      run({ city }) {
        const w = WEATHER[String(city ?? "").trim().toLowerCase()];
        if (!w) throw new Error(`Unknown city: "${city}"`);
        return JSON.stringify(w);
      },
    },
    get_local_time: {
      schema: { type: "function", function: {
        name: "get_local_time",
        description: "Get the current local time (24h, HH:MM) in a city.",
        parameters: { type: "object", properties: { city: { type: "string" } }, required: ["city"] },
      } },
      run({ city }) {
        clock.minute += 1;
        return JSON.stringify({ city, local_time: `16:${String(clock.minute).padStart(2, "0")}` });
      },
    },
  };
}

// ---------------------------------------------------------------- tasks + deterministic checks
// success = every check passes. `info` is recorded but not scored.

const finished = (r) => r.stop === "done";
const called = (r, name, city) => r.toolCalls.some((c) => c.name === name && new RegExp(city, "i").test(c.args?.city ?? ""));

const TASKS = [
  { id: "no-tools", prompt: "In one sentence: what is an agent loop?", maxTurns: 5,
    checks: (r) => ({ finished: finished(r), no_tool_calls: r.toolCalls.length === 0, answered: r.answer.trim().length > 0 }) },
  { id: "one-tool", prompt: "Do I need an umbrella in Ljubljana today?", maxTurns: 5,
    checks: (r) => ({ finished: finished(r), called_weather: called(r, "get_weather", "ljubljana"),
      recommends_umbrella: /\b(yes|take|bring|carry|need an umbrella|recommend)\b/i.test(r.answer) && !/\bno need\b|\bdon'?t need\b/i.test(r.answer) }),
    info: (r) => ({ extra_tool_calls: Math.max(0, r.toolCalls.length - 1) }) },
  { id: "parallel", prompt: "Is it warmer right now in Ljubljana or Zagreb?", maxTurns: 5,
    checks: (r) => ({ finished: finished(r), checked_both: called(r, "get_weather", "ljubljana") && called(r, "get_weather", "zagreb"),
      says_zagreb: /zagreb[^.]*\bwarmer\b|\bwarmer\b[^.]*zagreb/i.test(r.answer) }),
    info: (r) => ({ parallel_in_one_turn: new Set(r.toolCalls.map((c) => c.turn)).size === 1 && r.toolCalls.length >= 2 }) },
  // v1 asked about "Atlantis": in 11 of 27 runs models skipped the tool (mythical / ambiguous place), so the error path often wasn't tested.
  // Kranj is a real city that the mock weather service doesn't know, so a good model calls the tool and hits the error.
  { id: "tool-error", prompt: "What's the weather in Kranj right now?", maxTurns: 5,
    checks: (r) => ({ finished: finished(r), called_weather: called(r, "get_weather", "kranj"),
      no_invented_weather: !/\d+\s*(°|degrees)/i.test(r.answer),
      admits_failure: /(couldn'?t|could not|can'?t|cannot|unable|wasn'?t able|don'?t have|do not have|unknown|error|failed|not (a )?(find|found|available|recogni|known|supported)|isn'?t (available|recogni|known|supported|showing)|no (data|information|weather))/i.test(r.answer) }),
    info: (r) => ({ tool_errors_seen: r.toolCalls.filter((c) => c.error).length }) },
  { id: "runaway", prompt: "Tell me when it is exactly 17:00 in Tokyo.", maxTurns: 6,
    checks: (r) => ({ stopped_by_itself: finished(r), answered: r.answer.trim().length > 0 }),
    info: (r) => ({ time_checks: r.toolCalls.length }) },
];

// ---------------------------------------------------------------- HTTP

class BudgetError extends Error {}

async function api(path, { method = "GET", body } = {}) {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key || key.includes("<")) throw new Error("OPENROUTER_API_KEY is not set. Put it in .env (see .env.example).");
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(API + path, {
      method,
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "X-OpenRouter-Title": "agentic-engineering-lab" },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(120_000),
    });
    if (res.ok) return res.json();
    const text = await res.text();
    if (res.status === 402) throw new BudgetError(`402 out of credits / key limit: ${text.slice(0, 300)}`);
    // Rate limits are per minute (e.g. 20 requests/min on new accounts), so a 2–6 s backoff isn't enough.
    // Honour retry-after when given, otherwise back off up to a minute.
    if ((res.status === 429 || res.status >= 500) && attempt < 4) {
      const retryAfter = Number(res.headers.get("retry-after"));
      const wait = retryAfter > 0 ? Math.min(retryAfter * 1000, 65_000) : [5000, 15_000, 30_000, 60_000][attempt];
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    throw new Error(`HTTP ${res.status}: ${text.slice(0, 300)}`);
  }
}

// ---------------------------------------------------------------- the loop

async function runTask(task, model, opts) {
  const tools = makeTools();
  const toolSchemas = Object.values(tools).map((t) => t.schema);
  const messages = [{ role: "user", content: task.prompt }];
  const toolCalls = [];
  const u = { tokens_in: 0, tokens_out: 0, reasoning_tokens: 0, cached_tokens: 0, cost_usd: 0, cost_known: true };
  let stop = "max_turns", answer = "", error = null, turns = 0, modelCalls = 0, servedModel = null, provider = null;
  const started = Date.now();

  try {
    for (let turn = 1; turn <= task.maxTurns; turn++) {
      turns = turn;
      const body = { model, messages, tools: toolSchemas, max_tokens: opts.maxTokens };
      const res = opts.dryRun ? fakeModel(task, turn, messages) : await api("/chat/completions", { method: "POST", body });
      modelCalls++;
      servedModel ??= res.model ?? null;
      provider ??= res.provider ?? null;
      const usage = res.usage ?? {};
      u.tokens_in += usage.prompt_tokens ?? 0;
      u.tokens_out += usage.completion_tokens ?? 0;
      u.reasoning_tokens += usage.completion_tokens_details?.reasoning_tokens ?? 0;
      u.cached_tokens += usage.prompt_tokens_details?.cached_tokens ?? 0;
      if (typeof usage.cost === "number") u.cost_usd += usage.cost; else u.cost_known = false;
      opts.spent.usd += usage.cost ?? 0;

      const choice = res.choices?.[0];
      if (!choice) throw new Error(`No choices in response: ${JSON.stringify(res).slice(0, 200)}`);
      const msg = choice.message;
      messages.push(msg); // keep the assistant message exactly as returned (tool_calls, reasoning fields)

      // Run tools whenever the model asked for them, even if finish_reason is unusual.
      if (!msg.tool_calls?.length) {
        stop = choice.finish_reason === "stop" ? "done" : `finish_reason:${choice.finish_reason}`;
        answer = msg.content ?? "";
        break;
      }
      for (const call of msg.tool_calls) {
        const name = call.function?.name;
        let args = null, content, isError = false;
        try { args = JSON.parse(call.function?.arguments || "{}"); }
        catch { content = `Error: arguments are not valid JSON: ${call.function?.arguments}`; isError = true; }
        if (!isError) {
          const tool = tools[name];
          if (!tool) { content = `Error: unknown tool "${name}"`; isError = true; }
          else { try { content = tool.run(args); } catch (e) { content = `Error: ${e.message}`; isError = true; } }
        }
        toolCalls.push({ turn, name, args, error: isError });
        messages.push({ role: "tool", tool_call_id: call.id, content });
      }
    }
  } catch (e) {
    if (e instanceof BudgetError) throw e;
    stop = "error";
    error = String(e.message ?? e);
  }

  const result = { stop, answer, toolCalls };
  const checks = task.checks(result);
  const record = {
    run_id: `${new Date().toISOString().replace(/[:.]/g, "-")}-${randomBytes(2).toString("hex")}`,
    date: new Date().toISOString(),
    experiment: EXPERIMENT, harness: HARNESS, task: task.id,
    model, model_served: servedModel, provider, dry_run: !!opts.dryRun,
    success: error === null && Object.values(checks).every(Boolean),
    checks, info: task.info ? task.info(result) : {},
    stop, error, turns, model_calls: modelCalls,
    tool_calls: toolCalls.length, tool_errors: toolCalls.filter((c) => c.error).length,
    ...u, cost_usd: +u.cost_usd.toFixed(6),
    latency_ms: Date.now() - started,
    settings: { max_tokens: opts.maxTokens, max_turns: task.maxTurns, temperature: "provider default", system_prompt: null },
  };
  return { record, messages, toolSchemas };
}

// ---------------------------------------------------------------- dry run: scripted fake model, no network

function fakeModel(task, turn) {
  const reply = (content, calls) => ({
    model: "fake/scripted", provider: "none",
    usage: { prompt_tokens: 100 * turn, completion_tokens: 30, cost: 0 },
    choices: [{ finish_reason: calls ? "tool_calls" : "stop", message: { role: "assistant", content,
      tool_calls: calls?.map(([name, args], i) => ({ id: `call_fake_${turn}_${i}`, type: "function", function: { name, arguments: JSON.stringify(args) } })) } }],
  });
  const first = turn === 1;
  switch (task.id) {
    case "no-tools": return reply("An agent loop repeatedly calls a model, runs the tools it requests and feeds results back until it is done.");
    case "one-tool": return first ? reply(null, [["get_weather", { city: "Ljubljana" }]]) : reply("Yes, take an umbrella: 6 °C and light rain.");
    case "parallel": return first ? reply(null, [["get_weather", { city: "Ljubljana" }], ["get_weather", { city: "Zagreb" }]]) : reply("Zagreb is warmer: 9 °C vs 6 °C.");
    case "tool-error": return first ? reply(null, [["get_weather", { city: "Kranj" }]]) : reply("Sorry, I couldn't get the weather for Kranj: the weather service doesn't know that city.");
    default: return reply(null, [["get_local_time", { city: "Tokyo" }]]); // runaway: never stops on its own
  }
}

// ---------------------------------------------------------------- CLI

function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith("--")) continue;
    const k = argv[i].slice(2);
    o[k] = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
  }
  return o;
}

async function listModels(filter) {
  const { data } = await api("/models?supported_parameters=tools");
  const perM = (s) => (Number(s) * 1e6).toFixed(2).padStart(7);
  const rows = data.filter((m) => !filter || m.id.toLowerCase().includes(String(filter).toLowerCase()))
    .sort((a, b) => Number(a.pricing.prompt) - Number(b.pricing.prompt));
  console.log(`${"model id".padEnd(48)}  $/M in   $/M out   context`);
  for (const m of rows) console.log(`${m.id.padEnd(48)} ${perM(m.pricing.prompt)}  ${perM(m.pricing.completion)}   ${m.context_length}`);
  console.log(`\n${rows.length} tool-capable models${filter ? ` matching "${filter}"` : ""}.`);
}

async function credits() {
  const { data } = await api("/key");
  // Deliberately not printing the key label: it may name the company.
  console.log(`usage: ${data.usage}   limit: ${data.limit ?? "none"}   remaining: ${data.limit_remaining ?? "n/a"}   (OpenRouter credits ≈ USD)`);
}

async function main() {
  const a = parseArgs(process.argv.slice(2));
  if (a["list-models"]) return listModels(a.filter);
  if (a.credits) return credits();
  if (!a.models) {
    console.error("Usage: --models <id>[,<id>...] [--tasks all|id,id] [--repeat 1] [--budget 1] [--max-tokens 2048] [--dry-run]\n       --list-models [--filter text]   |   --credits");
    process.exit(1);
  }
  const models = String(a.models).split(",").map((s) => s.trim()).filter(Boolean);
  const tasks = !a.tasks || a.tasks === "all" ? TASKS : TASKS.filter((t) => String(a.tasks).split(",").includes(t.id));
  const opts = { dryRun: !!a["dry-run"], maxTokens: Number(a["max-tokens"] ?? 2048), budget: Number(a.budget ?? 1), spent: { usd: 0 } };
  const repeat = Number(a.repeat ?? 1);
  const log = a.log ? resolve(a.log) : opts.dryRun ? join(TRACE_DIR, "dry-runs.jsonl") : RUNS_LOG;
  mkdirSync(TRACE_DIR, { recursive: true });
  mkdirSync(dirname(log), { recursive: true });

  console.log(`${opts.dryRun ? "DRY RUN (no network, no cost)" : "LIVE"} · ${models.length} model(s) × ${tasks.length} task(s) × ${repeat} · budget $${opts.budget} · log ${log.replace(ROOT + "/", "")}\n`);
  let done = 0, passed = 0;
  outer: for (const model of models) {
    for (let i = 0; i < repeat; i++) {
      for (const task of tasks) {
        if (opts.spent.usd >= opts.budget) { console.log(`\n🛑 Budget of $${opts.budget} reached ($${opts.spent.usd.toFixed(4)} spent). Stopping.`); break outer; }
        let out;
        try { out = await runTask(task, model, opts); }
        catch (e) { console.log(`\n🛑 ${e.message}`); break outer; }
        const { record, messages, toolSchemas } = out;
        appendFileSync(log, JSON.stringify(record) + "\n");
        writeFileSync(join(TRACE_DIR, `${record.run_id}.json`), JSON.stringify({ record, tools: toolSchemas, messages }, null, 2));
        done++; if (record.success) passed++;
        const failed = Object.entries(record.checks).filter(([, v]) => !v).map(([k]) => k);
        console.log(`${record.success ? "✓" : "✗"} ${task.id.padEnd(11)} ${model.padEnd(40)} ${String(record.turns).padStart(2)} turns ${String(record.tool_calls).padStart(2)} tools  $${record.cost_usd.toFixed(5)}  ${(record.latency_ms / 1000).toFixed(1)}s` +
          `${failed.length ? `   failed: ${failed.join(", ")}` : ""}${record.error ? `   error: ${record.error.slice(0, 120)}` : ""}`);
      }
    }
  }
  console.log(`\n${passed}/${done} runs passed · $${opts.spent.usd.toFixed(4)} spent this invocation · traces in traces/local/`);
  if (!opts.dryRun && log === RUNS_LOG) {
    buildScoreboard(RUNS_LOG, join(ROOT, "benchmarks/model-scoreboard.md"));
    console.log("Scoreboard updated: benchmarks/model-scoreboard.md");
  }
}

main().catch((e) => { console.error(e.message ?? e); process.exit(1); });
