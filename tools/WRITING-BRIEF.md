# Brief for writing pattern data (shared by all 4 writers)

Site: a beginner-friendly static website teaching 36 multi-agent AI design patterns, one page per pattern,
with an animated, step-by-step diagram. Each writer produces ONE data file with 9 patterns.

## Inputs
- Data shape (follow EXACTLY, every field required): `assets/js/data/_sample.js` (pattern #12 Blackboard is the worked example).
- Source content to expand on (do not just copy — improve, verify, deepen):
  `/Users/I350548/.t3/scratch/2026-12-18-https-github-com-microsoft-agensh-5fc86d62/Multi-Agent-Design-Patterns-Guide.md`

## Families
1 Pipeline & Workflow (#1–5) · 2 Centralized & Hierarchical (#6–9) · 3 Decentralized & Peer-to-Peer (#10–16)
4 Reasoning, Critique & Collective Intelligence (#17–22) · 5 Dynamic & Self-Optimizing (#23–25)
6 Context, Memory & State (#26–30) · 7 Security, Safety & Governance (#31–33) · 8 Human-in-the-Loop & Safe Rollout (#34–36)

## Fixed ids (use these exact ids for `id` and in `related`)
1 sequential-pipeline · 2 router-triage · 3 fan-out-fan-in · 4 plan-and-execute · 5 sop-assembly-line
6 orchestrator-worker · 7 hierarchical-teams · 8 ledger-orchestrator · 9 model-cascade
10 handoff-swarm · 11 group-chat · 12 blackboard · 13 event-pub-sub · 14 contract-net · 15 market-allocation · 16 stigmergy
17 generator-critic · 18 multi-agent-debate · 19 voting-consensus · 20 mixture-of-agents · 21 red-blue-team · 22 racing-judge
23 dynamic-pruning · 24 dynamic-team-sizing · 25 meta-orchestration
26 context-isolation · 27 shared-scratchpad · 28 tool-return-piggybacking · 29 isolated-worktrees · 30 generation-reset
31 dual-llm · 32 guardrail-gate · 33 saga-rollback · 34 approval-gate · 35 human-escalation · 36 shadow-mode

## Quality bar
- Audience: a beginner. Plain, warm, simple English; short sentences; explain any term the first time. Still accurate and complete.
- `analogy`: one vivid everyday sentence. `summary`: 2–3 sentences.
- `diagram`: design it so the picture alone explains the pattern. 4–8 nodes, edges with `step` numbers that tell the
  story in order and match `steps[]` one-to-one (steps.length === highest edge step). Ambient/background edges get no step.
  Keep every node fully inside w×h with ≥20px margin, no overlaps (default node 150×58, centre-anchored), labels ≤ 18 chars,
  sub-labels ≤ 22 chars. Use zones to show boundaries (e.g. "Sandbox", "Shared state", "Layer 1").
- `example`: a concrete, realistic scenario with a 3–5 item timeline.
- `context`: explain precisely WHO sees WHAT (this is the most important teaching point), with 2–4 `desks` and a
  realistic `sample` of what is actually passed between agents (message/state/JSON snippet, ≤ 6 lines).
- `use` 3–4 items, `avoid` 2–3 items, `pitfalls` 3 items each with a concrete fix.
- `protocol`: the communication mechanism actually used (function/tool calls, shared state object, message bus,
  MCP, A2A, HTTP, Git, chat, etc.) and how.
- `evaluation`: how this pattern's effectiveness is measured in research/practice. `how` = 2–4 short sentences
  (must render in ≤ 5–6 lines), 2–3 `methods` (named benchmarks/metrics/methodologies), and 1–3 real reference links.
- `seenIn`: 3–5 REAL, publicly documented uses (frameworks, products, papers, engineering blogs) where someone states
  they use/designed this pattern. Do web research to verify each one and give a working URL (official docs, arXiv,
  vendor blog, GitHub). Never invent a source or URL; if unsure, drop it.
- Use `related` ids only from the list above.

## Output & checks
- Write valid JavaScript: `window.AP_PATTERNS = (window.AP_PATTERNS || []).concat([ ... ]);`
  Use single-quoted strings; escape apostrophes (\') or use template literals. No trailing junk.
- Validate before finishing:
  Run `node /Users/I350548/.t3/scratch/2026-12-18-https-github-com-microsoft-agensh-5fc86d62/multi-agent-patterns/tools/validate.mjs <your file>`
  and fix every error it prints.
- Do NOT edit any other file in the site. Finish with a 3-line summary.
