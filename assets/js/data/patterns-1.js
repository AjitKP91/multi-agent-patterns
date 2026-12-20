/* Patterns 1–9: Family 1 (Pipeline & Workflow) and Family 2 (Centralized & Hierarchical). */
window.AP_PATTERNS = (window.AP_PATTERNS || []).concat([

/* ───────────────────────── 1. Sequential Pipeline ───────────────────────── */
{
  id: 'sequential-pipeline',
  n: 1,
  family: 1,
  name: 'Sequential Pipeline',
  aka: ['Assembly line', 'Prompt chaining', 'Sequential orchestration', 'Linear chain'],
  level: 1,
  emoji: '🏭',
  analogy: 'A car factory line: one station welds the frame, the next paints it, the next fits the engine — each station does one job and passes the car along.',
  summary: 'Agents run one after another in a fixed order that your code decides. Each agent does one focused job on the output of the step before it. Small code checks (“gates”) between steps catch mistakes before they travel further down the line.',

  diagram: {
    w: 820, h: 380,
    zones: [{ x: 15, y: 150, w: 570, h: 100, label: 'Fixed order, decided by your code' }],
    nodes: [
      { id: 'u',  x: 100,  y: 62, label: 'Customer', sub: 'uploads claim PDF', kind: 'user' },
      { id: 'a1', x: 100, y: 200, label: 'Intake Agent', sub: 'extract fields', kind: 'agent' },
      { id: 'a2', x: 300, y: 200, label: 'Policy Agent', sub: 'check coverage', kind: 'agent' },
      { id: 'a3', x: 500, y: 200, label: 'Letter Agent', sub: 'write decision', kind: 'agent' },
      { id: 'g',  x: 200, y: 320, w: 164, label: 'Gate', sub: 'schema check (code)', kind: 'guard' },
      { id: 'o',  x: 715, y: 200, label: 'Decision letter', sub: 'final output', kind: 'doc' },
    ],
    edges: [
      { from: 'u',  to: 'a1', label: 'claim.pdf', step: 1 },
      { from: 'a1', to: 'g',  label: 'fields JSON', step: 2, bend: 20 },
      { from: 'g',  to: 'a2', label: 'schema OK', step: 3, bend: 20 },
      { from: 'a2', to: 'a3', label: 'covered: yes', step: 4 },
      { from: 'a3', to: 'o',  label: 'letter', step: 5 },
    ],
  },

  steps: [
    'The customer uploads a messy claim PDF. It goes to the first station only — the Intake Agent.',
    'The Intake Agent pulls out clean, structured fields (name, policy number, date, damage) and outputs them as JSON.',
    'A plain code gate checks the JSON: are all required fields there and in the right format? Only valid data moves on.',
    'The Policy Agent sees just those fields plus the policy rules, decides whether the claim is covered, and passes its decision forward.',
    'The Letter Agent turns the decision into a friendly customer letter. That is the final output of the line.',
  ],

  example: {
    title: 'Processing a car-insurance claim',
    scenario: 'An insurer receives hundreds of claim PDFs a day. Each must be read, checked against the policy and answered with a clear letter — always in that order.',
    timeline: [
      { t: '00:00', text: 'Claim PDF arrives. Intake Agent extracts: policy=AX-2291, date=2026-11-03, damage=“rear bumper”, amount=€1,840.' },
      { t: '00:04', text: 'Gate checks the JSON. The date field is valid and every required field is present → pass.' },
      { t: '00:09', text: 'Policy Agent compares the fields with policy AX-2291: collision covered, €250 deductible → approved for €1,590.' },
      { t: '00:14', text: 'Letter Agent writes a short, polite approval letter with the payout amount and next steps.' },
    ],
  },

  context: {
    style: 'Narrow hand-off, step to step',
    how: 'Each agent sees only what the step before it passed on — not the earlier agents\' reasoning or prompts. Usually that is a small structured object (like JSON). Some systems instead pass one shared state object that grows a little at every step. Either way, the hand-off format is a contract: if it is clean, each agent can stay small and focused.',
    desks: [
      { agent: 'Intake Agent', items: ['The raw claim PDF', 'Its extraction instructions', 'The JSON schema it must fill'] },
      { agent: 'Policy Agent', items: ['Only the extracted fields JSON', 'The policy rulebook', 'Nothing of the raw PDF'] },
      { agent: 'Letter Agent', items: ['The decision + amount', 'Customer name', 'Letter tone guide'] },
    ],
    sample: '{\n  "policy": "AX-2291",\n  "incident_date": "2026-11-03",\n  "damage": "rear bumper",\n  "amount_eur": 1840\n}',
  },

  use: [
    'The steps must happen in a strict, known order and each one clearly depends on the previous one.',
    'A big task splits cleanly into small, simpler sub-tasks (extract → check → write).',
    'You want predictable, easy-to-debug behaviour: you can test and improve each station on its own.',
  ],
  avoid: [
    'Parts of the work are independent and could run at the same time — use Fan-Out / Fan-In instead.',
    'You cannot know step 2 until you see what step 1 found — the order must be decided at runtime.',
  ],
  pitfalls: [
    { risk: 'Error cascade: a small mistake at step 1 silently poisons every later step.', fix: 'Put cheap code gates (schema checks, required fields, value ranges) between steps and stop or retry when they fail.' },
    { risk: 'Cumulative latency: you wait for every step in series, so the line is only as fast as all stations added up.', fix: 'Keep the chain short, use smaller fast models for simple stations, and split off any independent steps to run in parallel.' },
    { risk: 'Lost information: a later agent needs a detail an earlier step threw away.', fix: 'Design the hand-off schema up front and include an optional “notes” field for anything unusual.' },
  ],

  protocol: {
    mech: 'Function calls in your own code (or a shared state object)',
    detail: 'Usually just code: output = agent2(agent1(input)). Frameworks wrap this — Google ADK SequentialAgent, Semantic Kernel / Microsoft Agent Framework sequential orchestration, and LangGraph edges between nodes that read and write one typed state object.',
  },

  evaluation: {
    how: 'Each station is scored on its own (did extraction get the fields right?) and the whole line is scored end to end against one big single prompt. Teams also track how often gates catch errors and the total latency and cost per run.',
    methods: ['Per-stage accuracy & gate pass rate', 'End-to-end success vs single-prompt baseline', 'Latency & cost per run'],
    refs: [
      { name: 'Anthropic — Building Effective Agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
      { name: 'Why Do Multi-Agent LLM Systems Fail? (MAST)', url: 'https://arxiv.org/abs/2503.13657' },
    ],
  },

  seenIn: [
    { name: 'Anthropic — Prompt chaining', type: 'framework', detail: 'Described as the first workflow: break a task into steps, each LLM call processes the previous output, with optional programmatic “gates”.', url: 'https://www.anthropic.com/research/building-effective-agents' },
    { name: 'Microsoft Azure — Sequential orchestration', type: 'framework', detail: 'Azure Architecture Center pattern where agents run in a predefined linear order, each refining the previous output.', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' },
    { name: 'Google ADK — SequentialAgent', type: 'framework', detail: 'A built-in workflow agent that runs its sub-agents one after another in a fixed order.', url: 'https://adk.dev/agents/workflow-agents/sequential-agents/' },
    { name: 'Semantic Kernel — Sequential orchestration', type: 'framework', detail: 'Passes the output of one agent to the next in a defined order.', url: 'https://learn.microsoft.com/en-us/semantic-kernel/frameworks/agent/agent-orchestration/sequential' },
    { name: 'LangGraph — Prompt chaining workflow', type: 'framework', detail: 'Official docs show prompt chaining as a linear graph of nodes with a gate function between them.', url: 'https://docs.langchain.com/oss/python/langgraph/workflows-agents' },
  ],

  related: ['sop-assembly-line', 'plan-and-execute', 'fan-out-fan-in', 'guardrail-gate'],
},

/* ───────────────────────── 2. Router / Triage ───────────────────────── */
{
  id: 'router-triage',
  n: 2,
  family: 1,
  name: 'Router / Triage',
  aka: ['Switchboard', 'Dispatcher', 'Intent classifier', 'Coordinator / Dispatcher'],
  level: 1,
  emoji: '🔀',
  analogy: 'A hospital receptionist listens to you for ten seconds, then sends you straight to Dental, Billing or Emergency — they do not treat you themselves.',
  summary: 'A small, fast “front door” agent (or simple classifier) reads each incoming request and sends it to the one specialist best suited to handle it. The router does not solve the task; it only picks who should. A fallback route catches anything it is unsure about.',

  diagram: {
    w: 860, h: 420,
    zones: [{ x: 470, y: 30, w: 180, h: 370, label: 'Specialists' }],
    nodes: [
      { id: 'u',  x: 95,  y: 210, label: 'Customer', sub: 'support ticket', kind: 'user' },
      { id: 'r',  x: 290, y: 210, label: 'Router', sub: 'small, fast model', kind: 'lead', icon: '🔀' },
      { id: 'b',  x: 560, y: 70,  label: 'Billing Agent', sub: 'refund tools', kind: 'agent' },
      { id: 't',  x: 560, y: 170, label: 'Tech Agent', sub: 'logs + docs', kind: 'agent' },
      { id: 's',  x: 560, y: 270, label: 'Sales Agent', sub: 'pricing sheet', kind: 'agent' },
      { id: 'f',  x: 560, y: 370, label: 'Generalist', sub: 'fallback', kind: 'agent' },
      { id: 'o',  x: 760, y: 70,  label: 'Reply', sub: 'to customer', kind: 'doc' },
    ],
    edges: [
      { from: 'u', to: 'r', label: 'ticket text', step: 1 },
      { from: 'r', to: 'b', label: 'intent: refund', step: 2 },
      { from: 'b', to: 'o', label: 'refund issued', step: 3 },
      { from: 'r', to: 't', label: 'bug', dashed: true },
      { from: 'r', to: 's', label: 'pricing', dashed: true },
      { from: 'r', to: 'f', label: 'unsure', dashed: true },
    ],
  },

  steps: [
    'A customer writes: “I was charged twice for order 8841.” The ticket goes to the Router first.',
    'The Router classifies it as a refund request and passes the ticket plus a tiny tag ({intent: refund, order: 8841}) to the Billing Agent only.',
    'The Billing Agent — the only one with refund tools — checks the order, issues the refund and replies. Other routes (bug, pricing, unsure → generalist) stay unused this time.',
  ],

  example: {
    title: 'SaaS customer-support desk',
    scenario: 'A software company gets 5,000 tickets a day. Refunds, bug reports and pricing questions each need different tools, docs and permissions.',
    timeline: [
      { t: '09:00:00', text: 'Ticket: “Charged twice for order 8841.” Router (a small model) labels it refund, confidence 0.97.' },
      { t: '09:00:01', text: 'Billing Agent receives the ticket + tag. It is the only agent allowed to call issue_refund().' },
      { t: '09:00:06', text: 'Billing Agent finds the duplicate charge, refunds it and replies to the customer.' },
      { t: '09:02:10', text: 'A vague ticket (“it just doesn\'t work??”) gets confidence 0.41 → sent to the Generalist, who asks a clarifying question.' },
    ],
  },

  context: {
    style: 'Query + small routing tag',
    how: 'The router sees only the incoming request (and maybe a short user profile). It passes the original request plus a small structured label to exactly one specialist. Specialists never see each other\'s prompts, tools or docs — the billing agent cannot touch the bug tracker, and vice versa. That separation is a big part of the value.',
    desks: [
      { agent: 'Router', items: ['The ticket text', 'List of routes + one-line descriptions', 'No tools at all'] },
      { agent: 'Billing Agent', items: ['Ticket + {intent, order_id}', 'Billing policy docs', 'issue_refund() tool'] },
      { agent: 'Tech Agent (idle)', items: ['Nothing from this ticket', 'Its own log-search tools'] },
    ],
    sample: '{\n  "route": "billing",\n  "intent": "refund",\n  "order_id": "8841",\n  "confidence": 0.97\n}',
  },

  use: [
    'Requests fall into clean, distinct categories that need different prompts, tools or permissions.',
    'You want to send easy questions to a cheap, fast model and hard ones to a strong, expensive model.',
    'You want each specialist small and easy to test, instead of one giant prompt that does everything.',
  ],
  avoid: [
    'Most requests need several specialists working together at once — use an Orchestrator–Worker instead.',
    'There are only one or two kinds of request — a single well-prompted agent is simpler.',
  ],
  pitfalls: [
    { risk: 'Misrouting: the router picks the wrong specialist and the user gets a poor answer.', fix: 'Add a confidence threshold, a generalist fallback route, and let specialists hand back (“not mine”) for re-routing.' },
    { risk: 'Overlapping categories confuse the router (“refund for a bug?”).', fix: 'Write clear, non-overlapping route descriptions with examples, and log misroutes to improve them.' },
    { risk: 'Router drift as products and wording change over time.', fix: 'Keep a labelled test set of real tickets and re-check routing accuracy on every prompt or model change.' },
  ],

  protocol: {
    mech: 'Classifier output → conditional branch in code',
    detail: 'The router returns a structured label (often via JSON / structured output or a tool call); your code then calls the matching specialist. Frameworks offer this as conditional edges (LangGraph), a coordinator agent with sub-agents (Google ADK), or a triage agent with handoffs (OpenAI Agents SDK).',
  },

  evaluation: {
    how: 'Routing is measured like a classifier: accuracy on a labelled set of real requests, with a confusion matrix to see which routes get mixed up. For model routers, papers plot answer quality against cost, compared to always using the strongest model.',
    methods: ['Routing accuracy & confusion matrix', 'Cost–quality curve (e.g. RouteLLM APGR)', 'τ-bench style customer-service tasks'],
    refs: [
      { name: 'RouteLLM (arXiv:2406.18665)', url: 'https://arxiv.org/abs/2406.18665' },
      { name: 'τ-bench (arXiv:2406.12045)', url: 'https://arxiv.org/abs/2406.12045' },
    ],
  },

  seenIn: [
    { name: 'Anthropic — Routing workflow', type: 'framework', detail: 'Classify an input and direct it to a specialised follow-up task, e.g. customer-service query types or easy vs hard questions to different models.', url: 'https://www.anthropic.com/research/building-effective-agents' },
    { name: 'OpenAI customer-service agents demo', type: 'product', detail: 'Official OpenAI demo where a Triage Agent is the entry point that routes travellers to seat, booking or FAQ specialists.', url: 'https://github.com/openai/openai-cs-agents-demo' },
    { name: 'LangChain — Router multi-agent pattern', type: 'framework', detail: 'Docs for a router that classifies the input and dispatches it to specialised agents.', url: 'https://docs.langchain.com/oss/python/langchain/multi-agent/router' },
    { name: 'Google ADK — Coordinator/Dispatcher', type: 'framework', detail: 'Google\'s ADK guide lists a central coordinator that routes requests to specialist sub-agents.', url: 'https://developers.googleblog.com/en/developers-guide-to-multi-agent-patterns-in-adk/' },
    { name: 'RouteLLM (LMSYS)', type: 'paper', detail: 'Learned routers that send each query to a strong or a cheap model, cutting cost by over 2× without losing quality.', url: 'https://github.com/lm-sys/RouteLLM' },
  ],

  related: ['model-cascade', 'handoff-swarm', 'orchestrator-worker', 'human-escalation'],
},

/* ───────────────────────── 3. Fan-Out / Fan-In ───────────────────────── */
{
  id: 'fan-out-fan-in',
  n: 3,
  family: 1,
  name: 'Parallel Fan-Out / Fan-In',
  aka: ['Scatter–gather', 'Map–reduce', 'Parallelization', 'Concurrent orchestration'],
  level: 1,
  emoji: '🌿',
  analogy: 'You ask three researchers to each study a different competitor at the same time, then one editor merges their notes into a single briefing.',
  summary: 'A splitter breaks the work into independent pieces and sends them to several workers at the same time (fan-out). When they finish, one aggregator merges their results into one answer (fan-in). Workers never talk to each other, so it is fast and simple.',

  diagram: {
    w: 880, h: 450,
    zones: [{ x: 240, y: 50, w: 180, h: 380, label: 'Isolated — no cross-talk' }],
    nodes: [
      { id: 'u',  x: 95,  y: 85, label: 'Lawyer', sub: '100-page contract', kind: 'user' },
      { id: 's',  x: 95, y: 240, w: 140, label: 'Splitter', sub: 'cut into chunks', kind: 'lead', icon: '✂️' },
      { id: 'w1', x: 330, y: 100,  label: 'Worker A', sub: 'pages 1–33', kind: 'agent' },
      { id: 'w2', x: 330, y: 240, label: 'Worker B', sub: 'pages 34–66', kind: 'agent' },
      { id: 'w3', x: 330, y: 380, label: 'Worker C', sub: 'pages 67–100', kind: 'agent' },
      { id: 'a',  x: 565, y: 240, label: 'Aggregator', sub: 'dedupe + merge', kind: 'judge', icon: '🧺' },
      { id: 'o',  x: 780, y: 240, w: 140, label: 'Risk summary', sub: 'one report', kind: 'doc' },
    ],
    edges: [
      { from: 'u',  to: 's',  label: 'contract', step: 1 },
      { from: 's',  to: 'w1', label: 'chunk 1', step: 2, bend: -15 },
      { from: 's',  to: 'w2', label: 'chunk 2', step: 2 },
      { from: 's',  to: 'w3', label: 'chunk 3', step: 2, bend: 15 },
      { from: 'w1', to: 'a',  label: 'findings', step: 3, bend: -15 },
      { from: 'w2', to: 'a',  label: 'findings', step: 3 },
      { from: 'w3', to: 'a',  label: 'findings', step: 3, bend: 15 },
      { from: 'a',  to: 'o',  label: 'summary', step: 4 },
    ],
  },

  steps: [
    'A lawyer submits a 100-page contract to check for risky clauses.',
    'The Splitter cuts it into three chunks and sends them to three workers at the same moment — they all start in parallel.',
    'Each worker reads only its own pages and returns a short, structured list of risky clauses. They never see each other\'s work.',
    'The Aggregator removes duplicates, resolves conflicts with clear rules, and writes one executive risk summary.',
  ],

  example: {
    title: 'Auditing a 100-page supplier contract',
    scenario: 'A legal team needs a risk summary of a long contract before a 3 pm meeting. One agent reading all 100 pages would be slow and might miss things deep in the middle.',
    timeline: [
      { t: '14:00', text: 'Splitter cuts the contract into 3 chunks, keeping clause boundaries intact.' },
      { t: '14:01', text: 'Workers A, B and C start together. Each flags clauses: unlimited liability (p.12), auto-renewal (p.47), data-transfer gap (p.81).' },
      { t: '14:03', text: 'Workers B and C both flagged the same definitions clause → the Aggregator merges them into one finding.' },
      { t: '14:04', text: 'Aggregator delivers a one-page summary ranked by severity, with page links — 4× faster than one agent reading alone.' },
    ],
  },

  context: {
    style: 'Total isolation, compact results',
    how: 'Each worker gets only its own slice (or, in the “multi-angle” flavour, the same artifact plus a different lens like security or performance). Workers share nothing with each other while working. Only their compact, structured results reach the Aggregator — never their full reasoning — which keeps the Aggregator\'s context small and clean.',
    desks: [
      { agent: 'Worker B', items: ['Pages 34–66 only', 'Risk checklist', 'Output schema'] },
      { agent: 'Aggregator', items: ['3 short findings lists', 'Severity rules', 'No raw contract pages'] },
      { agent: 'Splitter', items: ['Full contract', 'Chunking rule (by clause)'] },
    ],
    sample: '[\n  {"page": 47, "clause": "12.3", "risk": "auto-renewal", "severity": "medium"},\n  {"page": 52, "clause": "14.1", "risk": "no liability cap", "severity": "high"}\n]',
  },

  use: [
    'Sub-tasks are truly independent and speed matters.',
    'One input is too large for a single context window (long documents, many files).',
    'You want several independent viewpoints on the same thing (security, performance and readability reviews of one PR).',
  ],
  avoid: [
    'Workers must coordinate mid-task, e.g. editing the same functions of the same code file.',
    'Step 2 depends on what step 1 discovers — that is a pipeline, not a fan-out.',
  ],
  pitfalls: [
    { risk: 'Contradictory outputs: Worker A says “approve”, Worker B says “reject”.', fix: 'Give the Aggregator explicit conflict rules (strictest wins, majority vote, or flag for a human).' },
    { risk: 'Stragglers: you wait for the slowest worker every time.', fix: 'Set per-worker timeouts and let the Aggregator proceed with partial results, clearly marked.' },
    { risk: 'Context lost at chunk boundaries (a clause split across two chunks).', fix: 'Split on natural boundaries and add a small overlap between chunks.' },
  ],

  protocol: {
    mech: 'Parallel async calls + a gather step',
    detail: 'Usually asyncio.gather / Promise.all over several LLM calls, then one more call to merge. Frameworks provide it directly: Google ADK ParallelAgent, Semantic Kernel / Microsoft Agent Framework concurrent orchestration, and LangGraph parallel branches that write to a shared state list.',
  },

  evaluation: {
    how: 'Teams compare wall-clock time and answer quality against one agent doing everything in series. For search-style tasks, coverage (did we find all the facts?) matters most. Token cost is tracked too, because parallel workers multiply it.',
    methods: ['Latency speed-up vs sequential', 'Coverage / recall of findings', 'Token cost per task'],
    refs: [
      { name: 'LLMCompiler — parallel function calling (arXiv:2312.04511)', url: 'https://arxiv.org/abs/2312.04511' },
      { name: 'Anthropic — multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
    ],
  },

  seenIn: [
    { name: 'Anthropic — Parallelization', type: 'framework', detail: 'Names two variants: sectioning (independent sub-tasks in parallel) and voting (same task several times).', url: 'https://www.anthropic.com/research/building-effective-agents' },
    { name: 'Microsoft Azure — Concurrent orchestration', type: 'framework', detail: 'Multiple agents work on the same task at once and their results are aggregated.', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' },
    { name: 'Google ADK — ParallelAgent', type: 'framework', detail: 'Built-in workflow agent that runs sub-agents concurrently, often followed by a merger in a SequentialAgent.', url: 'https://adk.dev/agents/workflow-agents/parallel-agents/' },
    { name: 'Semantic Kernel — Concurrent orchestration', type: 'framework', detail: 'Broadcasts one task to several agents at once and collects all their results.', url: 'https://learn.microsoft.com/en-us/semantic-kernel/frameworks/agent/agent-orchestration/concurrent' },
    { name: 'LLMCompiler', type: 'paper', detail: 'Plans a task graph and runs independent function calls in parallel: up to 3.7× faster than ReAct.', url: 'https://arxiv.org/abs/2312.04511' },
  ],

  related: ['orchestrator-worker', 'voting-consensus', 'mixture-of-agents', 'context-isolation'],
},

/* ───────────────────────── 4. Plan-and-Execute ───────────────────────── */
{
  id: 'plan-and-execute',
  n: 4,
  family: 1,
  name: 'Plan-and-Execute',
  aka: ['Planner + executors', 'Plan-then-execute', 'Plan-and-solve', 'Reasoning without observation (ReWOO)'],
  level: 2,
  emoji: '🗺️',
  analogy: 'An architect draws the full blueprint first; builders then follow the numbered steps and only call the architect back if they hit a surprise pipe underground.',
  summary: 'A strong “planner” model first writes an explicit step-by-step plan. Cheaper, faster “executor” agents then carry out each step with tools and tick it off. If a step fails or reality differs from the plan, the planner re-plans the remaining steps.',

  diagram: {
    w: 860, h: 400,
    zones: [{ x: 415, y: 60, w: 170, h: 100, label: 'The contract' }],
    nodes: [
      { id: 'u',  x: 95,  y: 200, label: 'Developer', sub: 'goal', kind: 'user' },
      { id: 'p',  x: 290, y: 110, label: 'Planner', sub: 'strong model', kind: 'lead', icon: '🧠' },
      { id: 'pl', x: 500, y: 110, label: 'Plan', sub: '6 numbered steps', kind: 'store', icon: '📝' },
      { id: 'e',  x: 500, y: 300, label: 'Executor', sub: 'fast model + tools', kind: 'agent' },
      { id: 't',  x: 720, y: 300, label: 'Tools', sub: 'shell · tests · git', kind: 'tool' },
      { id: 'o',  x: 720, y: 110, label: 'Result', sub: 'migrated repo', kind: 'doc' },
    ],
    edges: [
      { from: 'u',  to: 'p',  label: 'migrate to 3.12', step: 1 },
      { from: 'p',  to: 'pl', label: 'write plan', step: 2 },
      { from: 'pl', to: 'e',  label: 'next step', step: 3, bend: -25 },
      { from: 'e',  to: 't',  label: 'run step', step: 4 },
      { from: 'e',  to: 'pl', label: 'tick + result', step: 5, bend: -25 },
      { from: 'pl', to: 'p',  label: 'blocked → replan', step: 6, bend: 30, dashed: true },
      { from: 'e',  to: 'o',  label: 'all steps done', step: 7 },
    ],
  },

  steps: [
    'The developer gives one goal: “Migrate this repo from Python 3.9 to 3.12.”',
    'The Planner (a strong reasoning model) scans the repo once and writes an explicit numbered plan — before touching any tool.',
    'The Executor takes only the next unfinished step from the plan.',
    'It runs that step with real tools: edit files, run the test suite, commit.',
    'It ticks the step off and writes a one-line result back onto the plan.',
    'When a step fails in a way the plan did not expect, the Planner is called back to rewrite only the remaining steps.',
    'When every step is ticked, the finished, tested result is handed back.',
  ],

  example: {
    title: 'Upgrading a codebase from Python 3.9 to 3.12',
    scenario: 'A team wants an agent to upgrade a medium-size service. Doing it well needs foresight (order matters) plus lots of routine tool work.',
    timeline: [
      { t: '10:00', text: 'Planner writes: 1 bump deps · 2 fix removed APIs · 3 update syntax · 4 run tests · 5 fix failures · 6 update CI image.' },
      { t: '10:12', text: 'Executor finishes steps 1–3 with a fast model, ticking each off with a short result.' },
      { t: '10:20', text: 'Step 4 fails: a pinned library has no 3.12 wheel. The Executor marks it blocked.' },
      { t: '10:22', text: 'Planner re-plans: new step 4a “replace lib X with maintained fork Y”, then continue. All 7 steps pass by 10:40.' },
    ],
  },

  context: {
    style: 'The plan object is the contract',
    how: 'The Planner sees the goal and an overview of the repo, but not every tool log. The Executor sees only the current step, a short summary of finished steps, and its tools — not the Planner\'s long reasoning. The plan (a list of steps with status and results) is the single shared object both sides read and write. Bonus: if the plan is fixed before reading untrusted data, injected text cannot change which actions run.',
    desks: [
      { agent: 'Planner', items: ['The goal', 'Repo overview', 'Plan with statuses (on re-plan)'] },
      { agent: 'Executor', items: ['Current step only', 'One-line results of done steps', 'Shell, test and git tools'] },
    ],
    sample: '{ "goal": "py3.9 → 3.12",\n  "steps": [\n    {"id": 1, "do": "bump deps", "status": "done", "result": "12 pins updated"},\n    {"id": 4, "do": "run tests", "status": "blocked", "result": "libX has no 3.12 wheel"},\n    {"id": 5, "do": "fix failures", "status": "todo"} ] }',
  },

  use: [
    'The task is long and benefits from foresight — the order of steps matters.',
    'You want to save money: a strong model only plans, cheap fast models do the many routine steps.',
    'You want a visible, reviewable plan (a human can approve it before anything runs).',
    'Security: fixing the plan before reading untrusted data stops prompt injection from hijacking control flow.',
  ],
  avoid: [
    'Pure exploration where you cannot even guess step 2 until you see step 1\'s result — use a simple ReAct-style loop.',
    'Tiny tasks of one or two steps, where planning is pure overhead.',
  ],
  pitfalls: [
    { risk: 'Stale, rigid plans: the executor blindly follows a plan that reality has already broken.', fix: 'Let the executor mark steps “blocked” with a reason and trigger a re-plan of the remaining steps.' },
    { risk: 'Over-planning: a 20-step plan for a 3-step job wastes tokens and time.', fix: 'Cap plan length and tell the planner to plan at the right level of detail (“5–8 steps”).' },
    { risk: 'Endless re-planning loops.', fix: 'Limit re-plans (e.g. max 3) and escalate to a human after that.' },
  ],

  protocol: {
    mech: 'Structured plan object (JSON / to-do list) + tool calls',
    detail: 'The planner returns a structured plan (JSON or a to-do list). Your code loops over it, calling the executor per step with function/tool calls, and writes results back. LangChain\'s Plan-and-Execute agents, ReWOO and LLMCompiler all follow this shape; LLMCompiler even runs independent steps in parallel as a task graph.',
  },

  evaluation: {
    how: 'Research compares plan-first agents with step-by-step ReAct agents on reasoning and tool benchmarks, reporting accuracy, tokens used and latency. ReWOO reports about 5× better token efficiency; LLMCompiler reports up to 3.7× lower latency.',
    methods: ['Task accuracy (e.g. HotpotQA, GSM8K)', 'Tokens & latency per task', 'Re-plan count / plan success rate'],
    refs: [
      { name: 'Plan-and-Solve Prompting (arXiv:2305.04091)', url: 'https://arxiv.org/abs/2305.04091' },
      { name: 'ReWOO (arXiv:2305.18323)', url: 'https://arxiv.org/abs/2305.18323' },
      { name: 'LLMCompiler (arXiv:2312.04511)', url: 'https://arxiv.org/abs/2312.04511' },
    ],
  },

  seenIn: [
    { name: 'LangChain — Plan-and-Execute agents', type: 'framework', detail: 'LangChain blog and LangGraph examples for planner + executor agents, including ReWOO and LLMCompiler variants.', url: 'https://blog.langchain.com/planning-agents/' },
    { name: 'Plan-and-Solve prompting', type: 'paper', detail: 'Ask the model to first devise a plan, then carry out the sub-tasks — improves zero-shot reasoning.', url: 'https://arxiv.org/abs/2305.04091' },
    { name: 'ReWOO', type: 'paper', detail: 'Planner writes the full plan with placeholders up front; workers fetch evidence; a solver combines it.', url: 'https://arxiv.org/abs/2305.18323' },
    { name: 'HuggingGPT', type: 'paper', detail: 'An LLM plans tasks, picks expert models from Hugging Face, executes them and summarises results.', url: 'https://arxiv.org/abs/2303.17580' },
    { name: 'Design Patterns for Securing LLM Agents', type: 'paper', detail: 'Presents Plan-Then-Execute as a defence: fix the actions before reading untrusted data.', url: 'https://arxiv.org/abs/2506.08837' },
  ],

  related: ['sequential-pipeline', 'ledger-orchestrator', 'dual-llm', 'approval-gate'],
},

/* ───────────────────────── 5. SOP Assembly Line ───────────────────────── */
{
  id: 'sop-assembly-line',
  n: 5,
  family: 1,
  name: 'SOP Assembly Line',
  aka: ['Role-based workflow', 'Standard Operating Procedures', 'Chat chain', 'Role-based cooperation'],
  level: 2,
  emoji: '🏢',
  analogy: 'A well-run software company: the product manager must hand over a written spec, the architect a design doc, the engineer code that matches it, and QA a test report — no skipping steps.',
  summary: 'Agents play job roles (product manager, architect, engineer, tester) and follow a written Standard Operating Procedure (SOP) — a fixed recipe for who does what, in which order. Each role must fill in a mandatory document template before the next role starts. Agents talk through these documents, not through loose chat.',

  diagram: {
    w: 820, h: 360,
    zones: [{ x: 115, y: 225, w: 590, h: 95, label: 'Shared artifact folder' }],
    nodes: [
      { id: 'pm', x: 95,  y: 100, label: 'Product Mgr', sub: 'gets 1-line idea', kind: 'agent', icon: '📋' },
      { id: 'ar', x: 300, y: 100, label: 'Architect', sub: 'designs system', kind: 'agent', icon: '📐' },
      { id: 'en', x: 505, y: 100, label: 'Engineer', sub: 'writes code', kind: 'agent', icon: '💻' },
      { id: 'qa', x: 710, y: 100, label: 'QA Tester', sub: 'runs tests', kind: 'judge', icon: '🧪' },
      { id: 'd1', x: 200, y: 272, w: 140, label: 'PRD', sub: 'user stories', kind: 'doc' },
      { id: 'd2', x: 405, y: 272, w: 140, label: 'Design doc', sub: 'files + APIs', kind: 'doc' },
      { id: 'd3', x: 610, y: 272, w: 140, label: 'Bug report', sub: 'failing tests', kind: 'doc' },
    ],
    edges: [
      { from: 'pm', to: 'd1', label: 'fill PRD', step: 1 },
      { from: 'd1', to: 'ar', label: 'read PRD', step: 2 },
      { from: 'ar', to: 'd2', label: 'fill design', step: 3 },
      { from: 'd2', to: 'en', label: 'read design', step: 4 },
      { from: 'en', to: 'qa', label: 'code', step: 5 },
      { from: 'qa', to: 'd3', label: 'test report', step: 6 },
      { from: 'd3', to: 'en', label: 'fix bug #3', step: 7, dashed: true },
    ],
  },

  steps: [
    'The Product Manager gets a one-line idea and must fill a PRD template (Product Requirements Document): goals, user stories, scope.',
    'The Architect reads only the finished PRD — not the PM\'s chat or reasoning.',
    'The Architect fills a design template: file list, data structures and exact API interfaces.',
    'The Engineer reads the design doc and writes code that matches those interfaces exactly.',
    'The code goes to the QA Tester.',
    'QA runs tests and fills a structured test report.',
    'Any failing test becomes a bug ticket sent back to the Engineer — the only loop in the line.',
  ],

  example: {
    title: 'A to-do web app from one sentence',
    scenario: 'A founder types: “Build a to-do app with due dates and reminders.” The team must produce working, tested code without drifting off-spec.',
    timeline: [
      { t: 'Step 1', text: 'PM writes a PRD: 6 user stories, “reminders by email only, no mobile app” (scope limit).' },
      { t: 'Step 2', text: 'Architect writes the design: 5 files, Task{id,title,due,remind_at}, REST endpoints /tasks.' },
      { t: 'Step 3', text: 'Engineer writes the 5 files, matching the interfaces exactly.' },
      { t: 'Step 4', text: 'QA finds 2 failing tests (time-zone bug). Bug report → Engineer fixes → all 14 tests pass.' },
    ],
  },

  context: {
    style: 'Artifact-driven, role-scoped',
    how: 'Roles do not read each other\'s chat logs. Each role sees only the finished documents it needs as input, plus its own template. Documents sit in a shared folder (MetaGPT calls it a message pool that roles subscribe to). Because every hand-off is a structured document, there is far less vague chit-chat and much less room for hallucinations to creep in.',
    desks: [
      { agent: 'Architect', items: ['Final PRD', 'Design template', 'Not the PM\'s brainstorming'] },
      { agent: 'Engineer', items: ['Design doc (interfaces)', 'Bug reports addressed to it', 'Its own code'] },
      { agent: 'QA Tester', items: ['PRD acceptance criteria', 'The code', 'Test-report template'] },
    ],
    sample: '## Design doc v1\nFiles: app.py, models.py, api.py, remind.py, test_api.py\nclass Task: id:int, title:str, due:date, remind_at:datetime\nPOST /tasks -> 201 Task\nGET  /tasks?due_before=YYYY-MM-DD -> [Task]',
  },

  use: [
    'You are automating a well-understood professional process (software delivery, underwriting, legal review, publishing).',
    'Strict templates prevent agents from skipping steps or drifting off-spec.',
    'You need an audit trail: every decision is written down in a document.',
  ],
  avoid: [
    'The task is novel or messy and does not fit a fixed corporate recipe.',
    'Small jobs — a 10,000-token PRD for a 20-line script is waste.',
  ],
  pitfalls: [
    { risk: 'Bureaucratic overhead: lots of documents, little value for small tasks.', fix: 'Scale templates to task size, or skip roles (go straight to Engineer) for tiny jobs.' },
    { risk: 'Early spec mistakes harden into the code because nobody pushes back upstream.', fix: 'Allow any role to send a “spec question” back to the author role before continuing.' },
    { risk: 'Templates filled with fluff to look complete.', fix: 'Add code checks on each artifact (required sections, testable acceptance criteria) before hand-off.' },
  ],

  protocol: {
    mech: 'Structured documents in a shared message pool',
    detail: 'Each role publishes a typed document (PRD, design, code, test report) to a shared store; roles subscribe to the document types they need. In MetaGPT this is a publish–subscribe message pool; ChatDev uses a “chat chain” of paired role conversations per phase; CrewAI uses sequential tasks with an expected_output each.',
  },

  evaluation: {
    how: 'SOP-based teams are scored on code-generation benchmarks (HumanEval, MBPP pass@1) and on whole-project quality: does it run, is it complete, does it match the requirements, and how much human fixing it needs. ChatDev and MetaGPT also report cost and time per project.',
    methods: ['HumanEval / MBPP pass@1', 'Executability & completeness scores', 'Human revision cost per project'],
    refs: [
      { name: 'MetaGPT (arXiv:2308.00352)', url: 'https://arxiv.org/abs/2308.00352' },
      { name: 'ChatDev (arXiv:2307.07924)', url: 'https://arxiv.org/abs/2307.07924' },
    ],
  },

  seenIn: [
    { name: 'MetaGPT', type: 'framework', detail: 'Encodes Standardized Operating Procedures into prompt sequences: “Code = SOP(Team)” with PM, architect, engineer and QA roles.', url: 'https://github.com/FoundationAgents/MetaGPT' },
    { name: 'ChatDev', type: 'paper', detail: 'A virtual software company whose role agents follow a waterfall-style “chat chain” of design, coding and testing phases.', url: 'https://arxiv.org/abs/2307.07924' },
    { name: 'CrewAI — Processes', type: 'framework', detail: 'Role-based crews (role, goal, backstory) that run tasks in a sequential process, each with an expected output.', url: 'https://docs.crewai.com/en/concepts/processes' },
    { name: 'Agent Design Pattern Catalogue', type: 'paper', detail: 'Lists “Role-based cooperation”: assign roles and finalise decisions according to each agent\'s role.', url: 'https://arxiv.org/abs/2405.10467' },
  ],

  related: ['sequential-pipeline', 'generator-critic', 'hierarchical-teams', 'shared-scratchpad'],
},

/* ───────────────────────── 6. Orchestrator–Worker ───────────────────────── */
{
  id: 'orchestrator-worker',
  n: 6,
  family: 2,
  name: 'Orchestrator–Worker / Supervisor',
  aka: ['Supervisor', 'Agents-as-tools', 'Lead + subagents', 'Hub-and-spoke'],
  level: 2,
  emoji: '🎯',
  analogy: 'A project manager puts the client on hold, phones two specialists for answers, hangs up, and gives the client one clear reply.',
  summary: 'One lead agent owns the goal and the conversation. At runtime it decides which worker agents to call, how many, and in what order — calling them like tools. Workers get a focused brief, do their job in their own clean context, and return a short summary.',

  diagram: {
    w: 820, h: 420,
    zones: [{ x: 80, y: 275, w: 660, h: 100, label: 'Each worker has its own clean context' }],
    nodes: [
      { id: 'u',  x: 95,  y: 90,  label: 'Analyst', sub: 'research question', kind: 'user' },
      { id: 'o',  x: 410, y: 90,  w: 200, label: 'Orchestrator', sub: 'plans + delegates', kind: 'lead' },
      { id: 'r',  x: 725, y: 90,  label: 'Final report', sub: 'with citations', kind: 'doc' },
      { id: 'w1', x: 170, y: 325, label: 'Search Worker 1', sub: 'company A', kind: 'agent' },
      { id: 'w2', x: 410, y: 325, label: 'Search Worker 2', sub: 'company B', kind: 'agent' },
      { id: 'w3', x: 650, y: 325, label: 'Search Worker 3', sub: 'company C', kind: 'agent' },
    ],
    edges: [
      { from: 'u',  to: 'o',  label: 'compare 3 firms', step: 1 },
      { from: 'o',  to: 'w1', label: 'brief A', step: 2, bend: -20 },
      { from: 'o',  to: 'w2', label: 'brief B', step: 2, bend: -20 },
      { from: 'o',  to: 'w3', label: 'brief C', step: 2, bend: 20 },
      { from: 'w1', to: 'o',  label: 'summary', step: 3, bend: -20 },
      { from: 'w2', to: 'o',  label: 'summary', step: 3, bend: -20 },
      { from: 'w3', to: 'o',  label: 'summary', step: 3, bend: 20 },
      { from: 'o',  to: 'w2', label: 'fill a gap', step: 4, dashed: true, bend: 60 },
      { from: 'o',  to: 'r',  label: 'write report', step: 5 },
    ],
  },

  steps: [
    'An analyst asks: “Compare the chip strategies of three companies.” Only the Orchestrator talks to the user.',
    'The Orchestrator decides — right now, not in advance — to spawn three search workers in parallel, each with a focused written brief.',
    'Each worker searches on its own, in its own context, and returns only a short summary with sources.',
    'The Orchestrator spots a gap (no recent data for company B) and calls one worker again with a new brief.',
    'With all findings in, the Orchestrator writes the single final report.',
  ],

  example: {
    title: 'A multi-agent research assistant',
    scenario: 'Like Anthropic\'s Research feature: a lead model plans the research and spawns parallel search subagents, then writes the answer.',
    timeline: [
      { t: '0:00', text: 'Lead agent writes a short plan and saves it to memory, then spawns 3 subagents with clear briefs (goal, sources, output format).' },
      { t: '0:40', text: 'Subagents return ~1-page summaries each; their dozens of raw web pages stay in their own contexts.' },
      { t: '0:55', text: 'Lead sees company B\'s data is from 2023 → spawns one more subagent: “find 2026 filings for company B”.' },
      { t: '1:30', text: 'Lead writes the comparison report; a citation step attaches sources to each claim.' },
    ],
  },

  context: {
    style: 'Hub-and-spoke, compressed returns',
    how: 'The Orchestrator holds the full user conversation and the plan. Each worker sees only the brief the Orchestrator wrote for it — not the user chat, not other workers. Workers do their messy tool work (dozens of searches) in their own context and send back only a compressed summary. Workers never talk to each other; everything goes through the hub.',
    desks: [
      { agent: 'Orchestrator', items: ['Full user conversation', 'Its research plan', '3 short worker summaries'] },
      { agent: 'Search Worker 2', items: ['Only its brief', 'Its own search results', 'Nothing from Workers 1 and 3'] },
    ],
    sample: 'call_search_worker({\n  "objective": "Company B 2025–26 chip roadmap",\n  "sources": "filings, earnings calls, tier-1 press",\n  "return": "≤300 words + list of URLs",\n  "max_searches": 10\n})',
  },

  use: [
    'You cannot know the exact sub-tasks ahead of time — the lead must decide as it goes.',
    'You want strong quality control: one agent owns the final answer.',
    'You want clean context isolation, keeping noisy tool output out of the main conversation.',
  ],
  avoid: [
    'Dozens or hundreds of agents must collaborate continuously on shared, changing state — the lead becomes a bottleneck (see Blackboard).',
    'A fixed, known sequence of steps — a simple pipeline is cheaper and more predictable.',
  ],
  pitfalls: [
    { risk: 'Vague briefs (“research chips”) send workers off-track or make them duplicate each other.', fix: 'Write briefs with an objective, output format, tool/source guidance and clear task boundaries.' },
    { risk: 'Supervisor bottleneck and token cost: everything passes through one context.', fix: 'Have workers return compact summaries, store big artifacts in files, and pass references instead.' },
    { risk: 'Over-spawning: 50 workers for a simple fact question.', fix: 'Give the lead explicit effort rules (e.g. simple fact = 1 worker, comparison = 2–4).' },
  ],

  protocol: {
    mech: 'Tool / function calls (agents-as-tools)',
    detail: 'Each worker is exposed to the lead as a tool, e.g. OpenAI Agents SDK agent.as_tool(), Strands agents-as-tools, LangChain subagents, or Claude Code subagents via its Task/Agent tool. The lead calls the tool with a brief; the worker runs its own loop and returns a final message as the tool result.',
  },

  evaluation: {
    how: 'Compared with a single agent on research and browsing tasks, often graded by an LLM judge against a rubric (accuracy, citations, completeness, source quality). Anthropic reports its multi-agent setup beat single-agent Opus 4 by 90.2% on an internal eval — but at roughly 15× the tokens of a chat.',
    methods: ['LLM-as-judge rubric grading', 'BrowseComp-style browsing benchmarks', 'Tokens & cost per answer'],
    refs: [
      { name: 'Anthropic — How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
      { name: 'BrowseComp (arXiv:2504.12516)', url: 'https://arxiv.org/abs/2504.12516' },
    ],
  },

  seenIn: [
    { name: 'Anthropic Research (Claude)', type: 'product', detail: 'Lead agent (Opus 4) plans and spawns parallel Sonnet 4 subagents — explicitly an orchestrator-worker design.', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
    { name: 'OpenAI Agents SDK — agents as tools', type: 'framework', detail: 'A manager agent keeps control and calls specialist agents as tools via agent.as_tool().', url: 'https://openai.github.io/openai-agents-python/multi_agent/' },
    { name: 'LangChain — Subagents / Supervisor', type: 'framework', detail: 'A supervisor agent calls specialised subagents as tools and combines their results.', url: 'https://docs.langchain.com/oss/python/langchain/multi-agent/subagents' },
    { name: 'Claude Code subagents', type: 'product', detail: 'The main session delegates tasks to subagents that run in their own context window and return a summary.', url: 'https://code.claude.com/docs/en/sub-agents' },
    { name: 'Strands Agents — Agents as tools', type: 'framework', detail: 'AWS Strands docs: an orchestrator agent delegates to specialised agents wrapped as callable tools.', url: 'https://strandsagents.com/latest/documentation/docs/user-guide/concepts/multi-agent/agents-as-tools/' },
  ],

  related: ['hierarchical-teams', 'fan-out-fan-in', 'context-isolation', 'ledger-orchestrator'],
},

/* ───────────────────────── 7. Hierarchical Teams ───────────────────────── */
{
  id: 'hierarchical-teams',
  n: 7,
  family: 2,
  name: 'Hierarchical Teams',
  aka: ['Org chart', 'Recursive supervisors', 'Nested teams', 'Hierarchical process'],
  level: 2,
  emoji: '🏛️',
  analogy: 'A company org chart: the CEO does not micromanage interns — they set goals for two VPs, and each VP runs their own small team.',
  summary: 'The supervisor idea, stacked in layers. A top orchestrator talks only to a few team leads; each team lead manages its own small group of specialists. This keeps every manager\'s job small enough to do well.',

  diagram: {
    w: 860, h: 460,
    zones: [
      { x: 30, y: 165, w: 360, h: 240, label: 'Research team' },
      { x: 450, y: 165, w: 380, h: 240, label: 'Engineering team' },
    ],
    nodes: [
      { id: 'u',  x: 110, y: 70,  label: 'Founder', sub: 'launch goal', kind: 'user' },
      { id: 'top',x: 430, y: 70,  w: 170, label: 'Top Orchestrator', sub: 'talks to leads only', kind: 'lead' },
      { id: 'rl', x: 210, y: 220, label: 'Research Lead', sub: 'team supervisor', kind: 'lead' },
      { id: 'el', x: 640, y: 220, label: 'Eng Lead', sub: 'team supervisor', kind: 'lead' },
      { id: 'ws', x: 115, y: 350, w: 140, label: 'Web Searcher', sub: 'market data', kind: 'agent' },
      { id: 'an', x: 300, y: 350, w: 140, label: 'Analyst', sub: 'pricing model', kind: 'agent' },
      { id: 'cd', x: 545, y: 350, w: 140, label: 'Coder', sub: 'landing page', kind: 'agent' },
      { id: 'ts', x: 735, y: 350, w: 140, label: 'Tester', sub: 'checks build', kind: 'agent' },
    ],
    edges: [
      { from: 'u',   to: 'top', label: 'launch product', step: 1 },
      { from: 'top', to: 'rl',  label: 'goal: pricing', step: 2 },
      { from: 'top', to: 'el',  label: 'goal: site', step: 2 },
      { from: 'rl',  to: 'ws',  label: 'sub-task', step: 3 },
      { from: 'rl',  to: 'an',  label: 'sub-task', step: 3 },
      { from: 'el',  to: 'cd',  label: 'sub-task', step: 3 },
      { from: 'el',  to: 'ts',  label: 'sub-task', step: 3 },
      { from: 'an',  to: 'rl',  label: 'results', step: 4, bend: 25 },
      { from: 'ts',  to: 'el',  label: 'results', step: 4, bend: -25 },
      { from: 'rl',  to: 'top', label: 'deliverable', step: 5, bend: 25 },
      { from: 'el',  to: 'top', label: 'deliverable', step: 5, bend: -25 },
      { from: 'top', to: 'u',   label: 'launch pack', step: 6, bend: -25 },
      { from: 'ws',  to: 'an',  label: 'team chat', dashed: true, both: true },
    ],
  },

  steps: [
    'The founder gives one big goal: “Prepare our product launch.”',
    'The Top Orchestrator splits it into department goals and gives one to each team lead — it never talks to individual workers.',
    'Each lead breaks its goal into sub-tasks for its own specialists, using its own workflow.',
    'Specialists work inside their team and report results to their lead. Teammates can share context freely inside the team.',
    'Each lead sends up only a finished deliverable and a short status — not the team\'s working notes.',
    'The Top Orchestrator combines the deliverables into the final launch pack.',
  ],

  example: {
    title: 'Automated product-launch preparation',
    scenario: 'A startup wants market research, a pricing recommendation and a working landing page — too many specialists for one flat supervisor.',
    timeline: [
      { t: 'Day 1 09:00', text: 'Top Orchestrator gives Research Lead “recommend pricing” and Eng Lead “ship landing page”.' },
      { t: 'Day 1 09:05', text: 'Research Lead runs Web Searcher + Analyst as a parallel fan-out; Eng Lead runs a Coder ↔ Tester loop.' },
      { t: 'Day 1 11:30', text: 'Research Lead sends up: “3 tiers: $0 / $12 / $49 — rationale attached (1 page).”' },
      { t: 'Day 1 13:00', text: 'Eng Lead sends up: “Page live on staging, 18/18 checks pass.” Top Orchestrator assembles the launch pack.' },
    ],
  },

  context: {
    style: 'Scoped by tier',
    how: 'Context is shared inside a team but filtered between layers. Workers see their lead\'s instructions and their teammates\' working notes. Leads see their team\'s results and their goal from the top. The Top Orchestrator sees only goals, short status updates and finished deliverables — never the raw searches or test logs.',
    desks: [
      { agent: 'Top Orchestrator', items: ['Founder\'s goal', '2 one-page deliverables', '2 status lines'] },
      { agent: 'Research Lead', items: ['Its goal from the top', 'Web Searcher + Analyst outputs', 'Nothing from Engineering'] },
      { agent: 'Coder', items: ['Eng Lead\'s sub-task', 'Tester\'s bug notes', 'The code'] },
    ],
    sample: '{ "from": "research_lead", "to": "top",\n  "status": "done",\n  "deliverable": "pricing.md",\n  "summary": "3 tiers $0/$12/$49; main rival charges $15",\n  "confidence": "medium" }',
  },

  use: [
    'A flat supervisor would have too many workers or tools (more than about 6–8) and starts choosing badly.',
    'Work naturally clusters into departments (research, engineering, docs).',
    'Each department needs its own workflow (fan-out here, a coder–critic loop there).',
  ],
  avoid: [
    'One flat supervisor with 3–5 workers can already do the job — each extra layer adds latency, cost and miscommunication.',
    'Teams must constantly share fine-grained state across departments.',
  ],
  pitfalls: [
    { risk: 'Deep telephone game: instructions change meaning as they pass down 3+ layers.', fix: 'Keep it shallow (2–3 levels) and pass the original goal text down unchanged alongside each new brief.' },
    { risk: 'Token amplification: every layer re-reads and re-summarises.', fix: 'Pass short structured status objects upward and keep big artifacts in files referenced by path.' },
    { risk: 'Teams duplicate or contradict each other\'s work.', fix: 'Have the top orchestrator define clear boundaries and hand-off interfaces between teams up front.' },
  ],

  protocol: {
    mech: 'Nested tool calls / nested sub-graphs',
    detail: 'Each team is itself a supervisor that is exposed as a tool or sub-graph to the level above. LangGraph builds this with nested subgraphs (langgraph-supervisor supports supervisors of supervisors); CrewAI\'s hierarchical process adds a manager agent that delegates and validates; Google ADK nests agents inside agents.',
  },

  evaluation: {
    how: 'Hierarchies are compared with flat supervisors and with single agents at the same budget, measuring task success, cost and how errors spread between layers. Studies of multi-agent failures find many come from mis-specified tasks and lost information between agents — which more layers can make worse.',
    methods: ['Flat vs hierarchical ablation at equal budget', 'Failure-mode taxonomy (MAST)', 'Token cost per layer'],
    refs: [
      { name: 'Towards a Science of Scaling Agent Systems (arXiv:2512.08296)', url: 'https://arxiv.org/abs/2512.08296' },
      { name: 'Why Do Multi-Agent LLM Systems Fail? (arXiv:2503.13657)', url: 'https://arxiv.org/abs/2503.13657' },
    ],
  },

  seenIn: [
    { name: 'CrewAI — Hierarchical process', type: 'framework', detail: 'A manager agent (manager_llm) plans, delegates tasks to crew members and validates their results.', url: 'https://docs.crewai.com/en/learn/hierarchical-process' },
    { name: 'LangGraph Supervisor', type: 'framework', detail: 'Library for hierarchical multi-agent systems; supports multi-level hierarchies of supervisors managing supervisors.', url: 'https://github.com/langchain-ai/langgraph-supervisor-py' },
    { name: 'Google ADK — Hierarchical decomposition', type: 'framework', detail: 'Google\'s ADK multi-agent guide describes nesting agents so a parent breaks a task down for child agents.', url: 'https://developers.googleblog.com/en/developers-guide-to-multi-agent-patterns-in-adk/' },
    { name: 'A Taxonomy of Hierarchical Multi-Agent Systems', type: 'paper', detail: 'Survey of hierarchical MAS design patterns, coordination mechanisms and industrial uses.', url: 'https://arxiv.org/abs/2508.12683' },
  ],

  related: ['orchestrator-worker', 'sop-assembly-line', 'dynamic-team-sizing', 'context-isolation'],
},

/* ───────────────────────── 8. Ledger-Backed Orchestrator ───────────────────────── */
{
  id: 'ledger-orchestrator',
  n: 8,
  family: 2,
  name: 'Ledger-Backed Orchestrator (Magentic)',
  aka: ['Magentic orchestration', 'Magentic-One', 'Task ledger + progress ledger', 'Two-loop orchestrator'],
  level: 3,
  emoji: '📒',
  analogy: 'A detective with two whiteboards: one for facts and the plan, one for “who is doing what right now” — plus a stall counter that forces a new strategy when the case goes nowhere.',
  summary: 'An orchestrator for messy, open-ended tasks where plans keep breaking. It keeps two written ledgers: a Task Ledger (facts, guesses, the plan) and a Progress Ledger (are we done? are we stuck? who acts next?). If progress stalls for a few turns, it stops, updates its facts and writes a fresh plan.',

  diagram: {
    w: 860, h: 440,
    zones: [{ x: 78, y: 195, w: 627, h: 90, label: 'Orchestrator\'s two ledgers' }],
    nodes: [
      { id: 'u',  x: 95,  y: 80,  label: 'Manager', sub: 'open-ended goal', kind: 'user' },
      { id: 'o',  x: 400, y: 80,  w: 180, label: 'Orchestrator', sub: 'outer + inner loop', kind: 'lead' },
      { id: 'tl', x: 166, y: 240, w: 166, label: 'Task Ledger', sub: 'facts · guesses · plan', kind: 'store', icon: '📒' },
      { id: 'pl', x: 610, y: 240, w: 170, label: 'Progress Ledger', sub: 'done? stuck? next?', kind: 'store', icon: '⏱️' },
      { id: 'ws', x: 200, y: 380, label: 'WebSurfer', sub: 'browser', kind: 'agent', icon: '🌐' },
      { id: 'fs', x: 400, y: 380, label: 'FileSurfer', sub: 'local files', kind: 'agent', icon: '📁' },
      { id: 'cd', x: 630, y: 380, label: 'Coder', sub: 'python + terminal', kind: 'agent', icon: '💻' },
    ],
    edges: [
      { from: 'u',  to: 'o',  label: 'goal', step: 1 },
      { from: 'o',  to: 'tl', label: 'facts + plan', step: 2 },
      { from: 'o',  to: 'pl', label: 'check progress', step: 3 },
      { from: 'o',  to: 'ws', label: 'get prices', step: 4, bend: -30 },
      { from: 'ws', to: 'o',  label: 'blocked (403)', step: 5, dashed: true, bend: -30 },
      { from: 'pl', to: 'o',  label: 'stall=2 → replan', step: 6, bend: 30 },
      { from: 'o',  to: 'tl', label: 'new plan', step: 7, bend: 40 },
      { from: 'o',  to: 'fs', label: 'read filings', step: 8 },
    ],
  },

  steps: [
    'A manager asks: “Find last quarter\'s best-seller in our spreadsheets, check rival prices online, and chart it.”',
    'Outer loop: the Orchestrator fills the Task Ledger — known facts, facts to look up, educated guesses — and writes a plan.',
    'Inner loop, every turn: it fills the Progress Ledger — Is the request done? Are we making progress? Who should act next, with what instruction?',
    'It tells the WebSurfer to collect competitor prices.',
    'The site blocks the browser. WebSurfer reports failure; a second try fails too.',
    'The Progress Ledger shows no progress for 2 turns — the stall counter trips and forces a re-plan.',
    'Back in the outer loop, the Orchestrator updates the facts (“site blocks bots”) and writes a new plan: use public filings.',
    'It now sends FileSurfer to read cached filings; afterwards the Coder will draw the chart.',
  ],

  example: {
    title: 'Sales question that hits a dead end',
    scenario: 'An ops manager asks a question that needs local spreadsheets, live web data and a chart. Halfway through, the planned data source stops working.',
    timeline: [
      { t: 'Turn 1', text: 'Task Ledger: fact “sales in Q3.xlsx”; to look up “rival prices”; guess “rival = ACME”. Plan: FileSurfer → WebSurfer → Coder.' },
      { t: 'Turn 3', text: 'FileSurfer: best-seller is Model X (12,400 units). Progress Ledger: progress = yes, next = WebSurfer.' },
      { t: 'Turn 4–5', text: 'WebSurfer is blocked twice by acme.com. Progress = no → stall counter 2 of 2.' },
      { t: 'Turn 6', text: 'Re-plan: “use ACME\'s public price list in its latest filing”. FileSurfer finds it; Coder draws the chart; done at turn 9.' },
    ],
  },

  context: {
    style: 'Centralised in two explicit ledgers',
    how: 'Only the Orchestrator reads and writes the ledgers. Workers do not see the ledgers or each other\'s full transcripts; each worker gets one precise instruction per turn and sends back its result. Because the ledgers state clearly what is verified, what is guessed and what is pending, the team does not “forget” things buried in a long chat.',
    desks: [
      { agent: 'Orchestrator', items: ['Task Ledger (facts, guesses, plan)', 'Progress Ledger (latest)', 'Workers\' latest replies'] },
      { agent: 'WebSurfer', items: ['One instruction: “get ACME price for Model X”', 'Its browser state', 'No ledgers'] },
      { agent: 'Coder', items: ['Instruction + data table', 'Its terminal'] },
    ],
    sample: '{ "is_request_satisfied": false,\n  "is_progress_being_made": false,\n  "is_in_loop": true,\n  "next_speaker": "FileSurfer",\n  "instruction": "Open acme_10q.pdf; find Model X list price" }',
  },

  use: [
    'Open-ended tasks where you expect dead ends: web browsing, multi-tool research, ops troubleshooting.',
    'Long tasks where a plain chat would lose track of what is already verified.',
    'You want an inspectable record of why the agent changed strategy.',
  ],
  avoid: [
    'Simple or predictable tasks — ledger bookkeeping adds extra LLM calls on every single turn.',
    'Very latency-sensitive use (live chat replies).',
  ],
  pitfalls: [
    { risk: 'High token cost and latency from self-auditing every turn.', fix: 'Use a smaller model for the progress check, and only use this pattern for genuinely open-ended tasks.' },
    { risk: 'Infinite re-planning when nothing works.', fix: 'Cap outer-loop resets (e.g. 3) and then stop with a clear partial answer or ask a human.' },
    { risk: 'Risky actions by web/terminal agents (clicking “buy”, deleting files).', fix: 'Run workers in sandboxes and add an approval gate for irreversible actions.' },
  ],

  protocol: {
    mech: 'Structured JSON ledger prompts + agent messages',
    detail: 'The orchestrator fills the Progress Ledger as structured JSON each turn, then messages the chosen agent. In AutoGen this is the MagenticOneGroupChat team; Semantic Kernel and Microsoft Agent Framework ship a Magentic orchestration with a manager that keeps the ledgers.',
  },

  evaluation: {
    how: 'Magentic-One was measured on hard agentic benchmarks — GAIA, AssistantBench and WebArena — where it was competitive with the state of the art without task-specific tuning. Ablations remove the ledgers or individual agents to see how much each contributes.',
    methods: ['GAIA', 'AssistantBench', 'WebArena', 'Component ablations'],
    refs: [
      { name: 'Magentic-One (arXiv:2411.04468)', url: 'https://arxiv.org/abs/2411.04468' },
      { name: 'GAIA benchmark (arXiv:2311.12983)', url: 'https://arxiv.org/abs/2311.12983' },
      { name: 'AssistantBench (arXiv:2407.15711)', url: 'https://arxiv.org/abs/2407.15711' },
    ],
  },

  seenIn: [
    { name: 'Microsoft Magentic-One', type: 'paper', detail: 'Generalist multi-agent system: an Orchestrator with Task and Progress Ledgers directs WebSurfer, FileSurfer, Coder and ComputerTerminal.', url: 'https://arxiv.org/abs/2411.04468' },
    { name: 'AutoGen — Magentic-One team', type: 'framework', detail: 'AutoGen AgentChat ships MagenticOneGroupChat with the ledger-based orchestrator.', url: 'https://microsoft.github.io/autogen/stable/user-guide/agentchat-user-guide/magentic-one.html' },
    { name: 'Microsoft Azure — Magentic orchestration', type: 'framework', detail: 'Azure Architecture Center pattern for open-ended problems, with a manager that builds and refines a task ledger.', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' },
    { name: 'Semantic Kernel — Magentic orchestration', type: 'framework', detail: 'Built-in orchestration based on the Magentic-One design.', url: 'https://learn.microsoft.com/en-us/semantic-kernel/frameworks/agent/agent-orchestration/magentic' },
    { name: 'Magentic-UI', type: 'product', detail: 'Microsoft Research\'s open-source, human-in-the-loop web agent built on the Magentic-One architecture.', url: 'https://github.com/microsoft/magentic-ui' },
  ],

  related: ['orchestrator-worker', 'plan-and-execute', 'shared-scratchpad', 'human-escalation'],
},

/* ───────────────────────── 9. Model Cascade ───────────────────────── */
{
  id: 'model-cascade',
  n: 9,
  family: 2,
  name: 'Model Cascade / Tiered Escalation',
  aka: ['LLM cascade', 'Tiered escalation', 'Deferral', 'Cheap-first, escalate-on-doubt'],
  level: 2,
  emoji: '🪜',
  analogy: 'Tech-support tiers: Tier 1 quickly fixes most password resets, and only the tricky cases go up to Tier 2 or a senior engineer.',
  summary: 'Every request first goes to a small, cheap, fast model. A check — tests, rules or a calibrated confidence score — decides if its answer is good enough. Only the requests that fail the check climb to a stronger, more expensive model (or a human).',

  diagram: {
    w: 860, h: 400,
    zones: [
      { x: 205, y: 50, w: 390, h: 120, label: 'Tier 1 — cheap & fast' },
      { x: 410, y: 220, w: 420, h: 120, label: 'Tier 2+ — strong & costly' },
    ],
    nodes: [
      { id: 'u',  x: 95,  y: 110, label: 'Developer', sub: 'commit to review', kind: 'user' },
      { id: 't1', x: 290, y: 110, label: 'Small Model', sub: 'Tier 1 reviewer', kind: 'model', icon: '⚡' },
      { id: 'c',  x: 500, y: 110, label: 'Check', sub: 'tests + confidence', kind: 'guard' },
      { id: 'r',  x: 725, y: 110, label: 'Review posted', sub: 'to the PR', kind: 'doc' },
      { id: 't2', x: 500, y: 280, label: 'Frontier Model', sub: 'Tier 2 reviewer', kind: 'model', icon: '🧠' },
      { id: 'h',  x: 725, y: 280, label: 'Senior Engineer', sub: 'Tier 3', kind: 'human' },
    ],
    edges: [
      { from: 'u',  to: 't1', label: 'diff', step: 1 },
      { from: 't1', to: 'c',  label: 'draft review', step: 2 },
      { from: 'c',  to: 'r',  label: 'pass → post', step: 3 },
      { from: 'c',  to: 't2', label: 'fail: escalate', step: 4 },
      { from: 't2', to: 'r',  label: 'deeper review', step: 5 },
      { from: 't2', to: 'h',  label: 'still unsure', dashed: true },
    ],
  },

  steps: [
    'A developer pushes a commit. The diff goes to the small, cheap Tier-1 model first.',
    'Tier 1 writes a draft review and a confidence score.',
    'A check (linters/tests pass, confidence above threshold, diff is small) approves it — most commits stop here, fast and cheap.',
    'For a tricky concurrency change, the check fails. The request escalates with the original diff, Tier-1\'s draft and the reason.',
    'The frontier model writes a deeper review. Anything it is still unsure about can go to a senior engineer.',
  ],

  example: {
    title: 'Code review on every commit',
    scenario: 'A team makes 400 commits a day. Running a frontier model on every one is slow and costly, but most commits are small and routine.',
    timeline: [
      { t: '10:01', text: 'Commit “fix typo in README” → Tier 1 says LGTM, confidence 0.95, lint OK → posted in 3 s.' },
      { t: '10:07', text: 'Commit “add null check” → Tier 1 spots a missing test, confidence 0.88 → posted.' },
      { t: '10:15', text: 'Commit “rewrite lock handling in cache.go” → touches concurrency rule → escalated with reason “locking change”.' },
      { t: '10:16', text: 'Frontier model finds a possible deadlock and posts a detailed review. By day\'s end ~85% of commits stayed on Tier 1.' },
    ],
  },

  context: {
    style: 'Original request + draft + reason',
    how: 'Tier 1 sees only the request. When it escalates, Tier 2 gets the original request, Tier 1\'s draft and the exact reason for escalation (e.g. “failed test X” or “touches locking”) — but usually not Tier 1\'s noisy failed tool attempts. The human tier gets a short case summary. Each tier builds on the last instead of starting from zero.',
    desks: [
      { agent: 'Tier-1 small model', items: ['The diff', 'Style rules', 'Output: review + confidence'] },
      { agent: 'Check (code)', items: ['Lint/test results', 'Confidence score', 'Escalation rules'] },
      { agent: 'Tier-2 frontier model', items: ['The diff', 'Tier-1 draft', 'Escalation reason'] },
    ],
    sample: '{ "tier": 1, "confidence": 0.42,\n  "escalate": true,\n  "reason": "touches lock ordering in cache.go",\n  "draft": "Looks fine, but unsure about Mutex use on L88" }',
  },

  use: [
    'High volume where 70–90% of requests are routine.',
    'Cost or response speed matters a lot.',
    'You have a reliable signal of “good enough” (tests, schema checks, retrieval scores, a calibrated verifier).',
  ],
  avoid: [
    'You cannot reliably detect when Tier 1 is wrong — if it is confidently wrong, escalation never fires.',
    'Almost every request is hard anyway — you pay for two models instead of one.',
  ],
  pitfalls: [
    { risk: 'Overconfident weak models: “I\'m 99% sure!” while wrong.', fix: 'Do not trust self-reported confidence alone; combine it with deterministic checks or a separately calibrated scorer.' },
    { risk: 'Double latency on hard requests (cheap try, then expensive try).', fix: 'Add a quick up-front router for requests that are obviously hard, so they skip Tier 1.' },
    { risk: 'Thresholds silently drift as traffic changes.', fix: 'Regularly sample Tier-1 “passed” answers, grade them with the strong model or a human, and retune thresholds.' },
  ],

  protocol: {
    mech: 'Function calls with a scoring/deferral rule in code',
    detail: 'Plain code: call the cheap model, score the answer (tests, rules, a small scorer model, or answer consistency across samples), and call the next tier only if the score is below a threshold. FrugalGPT learns the order and thresholds; AutoMix uses self-verification to decide when to defer.',
  },

  evaluation: {
    how: 'Cascades are judged by a cost–quality trade-off curve: how much accuracy you keep versus always using the strongest model, at what fraction of the cost. FrugalGPT reports matching GPT-4 with up to 98% cost reduction; teams also track the escalation rate and the errors that slip past Tier 1.',
    methods: ['Cost–accuracy trade-off curve', 'Escalation (deferral) rate', 'False-accept rate of Tier 1'],
    refs: [
      { name: 'FrugalGPT (arXiv:2305.05176)', url: 'https://arxiv.org/abs/2305.05176' },
      { name: 'AutoMix (arXiv:2310.12963)', url: 'https://arxiv.org/abs/2310.12963' },
    ],
  },

  seenIn: [
    { name: 'FrugalGPT', type: 'paper', detail: 'LLM cascade that tries cheaper models first and escalates when a scorer is unsure; matches GPT-4 with up to 98% lower cost.', url: 'https://arxiv.org/abs/2305.05176' },
    { name: 'AutoMix', type: 'paper', detail: 'A small model answers and self-verifies; a meta-verifier decides whether to route the query to a larger model.', url: 'https://arxiv.org/abs/2310.12963' },
    { name: 'Mixture-of-Thoughts LLM cascades', type: 'paper', detail: 'A weaker LLM answers first; answer consistency decides whether to call the stronger LLM.', url: 'https://arxiv.org/abs/2310.03094' },
    { name: 'Google Research — Speculative cascades', type: 'paper', detail: 'Explains cascades with a deferral rule (small model decides whether to pass to a larger one) and combines them with speculative decoding.', url: 'https://research.google/blog/speculative-cascades-a-hybrid-approach-for-smarter-faster-llm-inference/' },
  ],

  related: ['router-triage', 'human-escalation', 'guardrail-gate', 'orchestrator-worker'],
},

]);
