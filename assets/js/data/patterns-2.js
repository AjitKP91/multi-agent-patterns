/* Patterns 10–18: Family 3 (Decentralized & Peer-to-Peer) and the first two of Family 4 (Reasoning & Critique).
   Shape follows assets/js/data/_sample.js. Every seenIn / evaluation.refs URL was checked by hand (Dec 2026). */
window.AP_PATTERNS = (window.AP_PATTERNS || []).concat([

/* ───────────────────────────── 10 · Handoff / Swarm ───────────────────────────── */
{
  id: 'handoff-swarm',
  n: 10,
  family: 3,
  name: 'Handoff / Swarm',
  aka: ['Passing the baton', 'Agent transfer', 'Swarm'],
  level: 1,
  emoji: '🏃',
  analogy: 'A relay race: the first runner sprints their leg, hands the baton straight to the next runner and steps off the track — there is no coach running alongside.',
  summary: 'Only one agent is "on duty" at a time, and it talks to the user directly. When the conversation moves outside its speciality, it calls a transfer tool that hands full control to a better-suited peer, together with the chat history so far.',

  diagram: {
    w: 820, h: 420,
    zones: [{ x: 290, y: 30, w: 220, h: 360, label: 'Only ONE agent active at a time' }],
    nodes: [
      { id: 'u', x: 110, y: 210, label: 'Traveller', sub: 'one live chat', kind: 'user' },
      { id: 't', x: 400, y: 90, label: 'Triage Agent', sub: 'greets & sorts', kind: 'agent' },
      { id: 'r', x: 400, y: 330, label: 'Refund Agent', sub: 'own prompt + tools', kind: 'agent' },
      { id: 'api', x: 690, y: 330, label: 'Refund API', sub: 'issue_refund()', kind: 'tool' },
      { id: 'b', x: 690, y: 90, label: 'Booking Agent', sub: 'waiting, not active', kind: 'agent' },
    ],
    edges: [
      { from: 'u', to: 't', label: 'Refund my flight?', step: 1, bend: -20 },
      { from: 't', to: 'r', label: 'transfer_to_refund', step: 2 },
      { from: 'r', to: 'api', label: 'issue_refund()', step: 3 },
      { from: 'r', to: 'u', label: 'Refund sent ✓', step: 4, bend: -20 },
      { from: 't', to: 'b', label: 'could hand off', dashed: true },
    ],
  },

  steps: [
    'The traveller writes to the Triage Agent, the first agent on duty: "Can I get a refund on my cancelled flight?"',
    'Triage sees this is a refund question. It calls its transfer tool, transfer_to_refund. Control — and the chat history — move to the Refund Agent. Triage steps off.',
    'The Refund Agent now owns the conversation. It uses its own focused instructions and calls the refund API that only it is allowed to use.',
    'The Refund Agent replies to the traveller directly. No manager sits in the middle, so there is no extra hop on each message.',
  ],

  example: {
    title: 'Airline support chat that changes topic',
    scenario: 'An airline runs one chat window backed by three agents: Triage, Booking and Refunds. Customers often start with one question and drift to another.',
    timeline: [
      { t: '10:02', text: 'Customer: "My flight was cancelled." Triage asks for the booking code and checks the reason.' },
      { t: '10:03', text: 'Customer: "I just want my money back." Triage calls transfer_to_refund with a note: "cancelled by airline, code QX7K".' },
      { t: '10:04', text: 'The Refund Agent greets the customer, confirms the fare rules and calls issue_refund().' },
      { t: '10:06', text: 'Customer: "Can you rebook me instead?" The Refund Agent hands off to the Booking Agent, which takes over the same chat.' },
    ],
  },

  context: {
    style: 'Conversation history travels with the baton',
    how: 'The agent that takes over receives the conversation so far — the user\'s messages and earlier replies — usually filtered to drop noisy tool calls, plus an optional short handoff note ("why I transferred"). What it does NOT get is the previous agent\'s instructions or tools: each agent keeps its own system prompt and its own tool list. Agents not on duty see nothing until someone hands off to them.',
    desks: [
      { agent: 'Triage Agent (before handoff)', items: ['Triage instructions', 'User\'s first messages', 'Transfer tools only: to_refund, to_booking'] },
      { agent: 'Refund Agent (after handoff)', items: ['Refund instructions + fare rules', 'Filtered chat history', 'Handoff note: reason + booking code', 'issue_refund() tool'] },
      { agent: 'Booking Agent (idle)', items: ['Nothing yet — it wakes up only if handed the baton'] },
    ],
    sample: 'tool_call: transfer_to_refund_agent({\n  "reason": "customer wants money back, flight cancelled by airline",\n  "booking_code": "QX7K"\n})\n→ active_agent = "refund_agent"   // history passed through input_filter',
  },

  use: [
    'One live conversation drifts across clearly separate topics (sales → billing → tech support).',
    'Each specialist needs its own instructions, tools or permissions that others must not have.',
    'You want the lowest latency: no manager re-reading every message before passing it on.',
  ],
  avoid: [
    'Several specialists must work at the same time and merge their results — use Fan-Out or a Supervisor.',
    'Topics overlap so much that agents cannot agree who owns a question.',
  ],
  pitfalls: [
    { risk: 'Ping-pong: Agent A hands to B, which hands straight back to A.', fix: 'Write crisp "I own / I don\'t own" rules in each prompt and cap handoffs per conversation (e.g. 3), then escalate to a human.' },
    { risk: 'Context loss: the new agent re-asks for things the user already said.', fix: 'Pass the filtered history plus a structured handoff note (reason, key IDs, what was promised).' },
    { risk: 'Privilege creep: a low-trust agent hands off just to reach a powerful tool.', fix: 'Check permissions on the tool itself, not only on which agent is active, and log every transfer.' },
  ],

  protocol: {
    mech: 'Tool / function calls inside one runtime',
    detail: 'Each possible handoff is exposed to the model as a tool (e.g. transfer_to_refund_agent). When the model calls it, the framework switches the "active agent" and continues the same run — OpenAI Agents SDK handoffs, LangGraph Swarm\'s create_handoff_tool (Command goto), AutoGen Swarm\'s HandoffMessage.',
  },

  evaluation: {
    how: 'Judged end-to-end on realistic customer-service conversations: did the user\'s goal get done, with the right tools and policies, in few turns? Teams also count misroutes, ping-pong handoffs and how often a human had to step in.',
    methods: ['τ-bench task success (pass^k)', 'Handoff accuracy / misroute rate', 'Turns and latency per resolved conversation'],
    refs: [
      { name: 'τ-bench (arXiv:2406.12045)', url: 'https://arxiv.org/abs/2406.12045' },
      { name: 'OpenAI — A Practical Guide to Building Agents', url: 'https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf' },
    ],
  },

  seenIn: [
    { name: 'OpenAI Agents SDK — Handoffs', type: 'framework', detail: 'Handoffs are tools named transfer_to_<agent>; input_filter controls what history the next agent sees.', url: 'https://openai.github.io/openai-agents-python/handoffs/' },
    { name: 'OpenAI Swarm', type: 'framework', detail: 'The original lightweight "agents + handoffs" library, now succeeded by the Agents SDK.', url: 'https://github.com/openai/swarm' },
    { name: 'LangGraph Swarm', type: 'framework', detail: 'create_swarm and create_handoff_tool; the swarm remembers which agent was last active.', url: 'https://github.com/langchain-ai/langgraph-swarm-py' },
    { name: 'Azure Architecture Center — Handoff orchestration', type: 'framework', detail: 'Microsoft\'s reference description of the handoff pattern and when to choose it.', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' },
    { name: 'AutoGen Swarm', type: 'framework', detail: 'Agents pass control with HandoffMessage over one shared message context.', url: 'https://microsoft.github.io/autogen/stable/user-guide/agentchat-user-guide/swarm.html' },
  ],

  related: ['router-triage', 'orchestrator-worker', 'group-chat', 'human-escalation'],
},

/* ───────────────────────────── 11 · Group Chat ───────────────────────────── */
{
  id: 'group-chat',
  n: 11,
  family: 3,
  name: 'Group Chat / Roundtable',
  aka: ['Roundtable', 'Multi-agent conversation', 'Selector group chat'],
  level: 2,
  emoji: '💬',
  analogy: 'A meeting room: four colleagues sit at one table, everyone hears everything that is said, and a chairperson decides who speaks next.',
  summary: 'Several specialist agents share one conversation thread. After each message, a speaker selector — simple round-robin, fixed rules or an LLM — picks who talks next, until a stop word, an approval or a turn limit ends the chat.',

  diagram: {
    w: 820, h: 440,
    zones: [{ x: 270, y: 165, w: 280, h: 110, label: 'One shared transcript' }],
    nodes: [
      { id: 'pm', x: 110, y: 90, label: 'Product Agent', sub: 'requirements', kind: 'agent' },
      { id: 'sec', x: 110, y: 350, label: 'Security Agent', sub: 'threat review', kind: 'agent' },
      { id: 'eng', x: 710, y: 90, label: 'Engineer Agent', sub: 'implementation', kind: 'agent' },
      { id: 'th', x: 410, y: 220, w: 240, h: 64, label: 'Chat thread', sub: 'everyone reads all', kind: 'store', icon: '💬' },
      { id: 'sel', x: 410, y: 380, label: 'Speaker selector', sub: 'who talks next?', kind: 'lead' },
      { id: 'out', x: 710, y: 350, label: 'Final spec', sub: 'when APPROVED', kind: 'doc' },
    ],
    edges: [
      { from: 'pm', to: 'th', label: 'proposes endpoint', step: 1 },
      { from: 'th', to: 'sel', label: 'reads transcript', step: 2 },
      { from: 'sel', to: 'sec', label: 'your turn', step: 3 },
      { from: 'sec', to: 'th', label: 'auth flaw!', step: 4 },
      { from: 'eng', to: 'th', label: 'JWT fix', step: 5 },
      { from: 'th', to: 'out', label: 'APPROVED → stop', step: 6 },
      { from: 'sel', to: 'eng', label: 'next speaker', dashed: true, bend: 40 },
    ],
  },

  steps: [
    'The Product Agent posts a proposal for a new /refunds API endpoint into the shared chat thread.',
    'The speaker selector reads the whole transcript so far to decide who should speak next.',
    'It picks the Security Agent: a new endpoint needs a security review.',
    'The Security Agent reads everything and posts: "There is no auth check — anyone could refund any order."',
    'The selector then picks the Engineer Agent, who reads the full thread and proposes a JWT-based fix.',
    'Product checks the fix against its goals and says APPROVED. That keyword ends the chat and the agreed spec is the output.',
  ],

  example: {
    title: 'Designing a /refunds API endpoint',
    scenario: 'A team wants a quick, reviewed design for a new endpoint. Three agents (Product, Security, Engineer) meet in one thread with a 12-turn limit.',
    timeline: [
      { t: 'Turn 1', text: 'Product: "Customers need POST /refunds with order_id and amount."' },
      { t: 'Turn 2', text: 'Security: "No auth means anyone can refund any order. Require a signed user token and an ownership check."' },
      { t: 'Turn 3', text: 'Engineer: "Use the existing JWT middleware, check order.owner == token.sub, rate-limit to 5/min."' },
      { t: 'Turn 4', text: 'Product: "Meets UX goals. APPROVED." The selector sees the stop word and closes the chat after 4 of 12 turns.' },
    ],
  },

  context: {
    style: 'Full shared broadcast',
    how: 'There is one transcript, and every agent reads all of it — every message from every peer — before it speaks. Each agent still has its own private system prompt (its role), but nothing said in the room is hidden. That makes collaboration easy, but cost grows fast: N agents re-reading a growing thread means roughly N × (thread length) tokens on every round.',
    desks: [
      { agent: 'Security Agent', items: ['Own role prompt: "find security flaws"', 'The FULL thread: every message so far'] },
      { agent: 'Engineer Agent', items: ['Own role prompt + coding tools', 'The FULL thread, including Security\'s warning'] },
      { agent: 'Speaker selector', items: ['The full thread', 'List of participants and their roles', 'Stop rules: "APPROVED" or 12 turns'] },
    ],
    sample: '[product]  Proposal: POST /refunds {order_id, amount}\n[security] Blocker: no auth. Anyone can refund any order.\n[engineer] Fix: JWT middleware + check order.owner == token.sub\n[product]  Meets UX goals. APPROVED',
  },

  use: [
    'A small team (about 3–5 agents) needs open discussion: brainstorming, design review, cross-checking.',
    'You want every specialist to react to every other specialist\'s point.',
    'The task is short enough that the whole thread fits comfortably in context.',
  ],
  avoid: [
    'More than ~6 agents or long tasks: everyone re-reads everything, so cost and context grow very fast.',
    'Work with a known, fixed order of steps — a pipeline is cheaper and more predictable.',
  ],
  pitfalls: [
    { risk: 'Polite loops: "Great idea!" — "Thanks, I agree!" — forever.', fix: 'Set a hard max-turn limit and a clear stop word, and tell agents to speak only if they add something new.' },
    { risk: 'Context clutter: the thread grows until early details fall out or cost explodes.', fix: 'Summarise older turns, keep the team small, or move to a Blackboard with short typed notes.' },
    { risk: 'Wrong speaker chosen, so the right expert never gets a turn.', fix: 'Give the selector clear role descriptions, or use rule-based selection for predictable steps.' },
  ],

  protocol: {
    mech: 'Shared message thread + speaker-selection function',
    detail: 'Agents publish to one group topic; a manager reads the thread and calls a selector (round-robin, custom function or LLM prompt) to pick the next speaker, who replies to everyone. In AutoGen this is RoundRobinGroupChat / SelectorGroupChat; Semantic Kernel uses a GroupChatManager.',
  },

  evaluation: {
    how: 'Compared with a single agent on the same tasks (math, coding, Q&A, design), measuring final quality and the cost of all the extra turns. Failure studies also track how often chats loop, stall or end without real agreement.',
    methods: ['Task accuracy vs single agent (e.g. MATH, HumanEval)', 'Turns and tokens to termination', 'MAST failure-mode taxonomy'],
    refs: [
      { name: 'AutoGen paper (arXiv:2308.08155)', url: 'https://arxiv.org/abs/2308.08155' },
      { name: 'Why Do Multi-Agent LLM Systems Fail? (arXiv:2503.13657)', url: 'https://arxiv.org/abs/2503.13657' },
    ],
  },

  seenIn: [
    { name: 'AutoGen — Group Chat pattern', type: 'framework', detail: 'Agents share one topic; a group chat manager picks the next speaker each turn.', url: 'https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/design-patterns/group-chat.html' },
    { name: 'AutoGen SelectorGroupChat', type: 'framework', detail: 'An LLM reads the thread and chooses the next speaker, with termination conditions.', url: 'https://microsoft.github.io/autogen/stable/user-guide/agentchat-user-guide/selector-group-chat.html' },
    { name: 'Semantic Kernel — Group chat orchestration', type: 'framework', detail: 'Microsoft\'s group chat with a pluggable manager, including human-in-the-loop turns.', url: 'https://learn.microsoft.com/en-us/semantic-kernel/frameworks/agent/agent-orchestration/group-chat' },
    { name: 'ChatDev', type: 'paper', detail: 'Role-playing agents (CEO, CTO, programmer, tester) chat to build software.', url: 'https://arxiv.org/abs/2307.07924' },
    { name: 'AgentVerse', type: 'paper', detail: 'Expert agents discuss in groups and the study reports emergent group behaviours.', url: 'https://arxiv.org/abs/2308.10848' },
  ],

  related: ['blackboard', 'multi-agent-debate', 'handoff-swarm', 'orchestrator-worker'],
},

/* ───────────────────────────── 12 · Blackboard ───────────────────────────── */
{
  id: 'blackboard',
  n: 12,
  family: 3,
  name: 'Blackboard / Shared Context Board',
  aka: ['Shared whiteboard', 'Shared context', 'Bulletin board'],
  level: 3,
  emoji: '📋',
  analogy: 'A giant office whiteboard: nobody reports to a boss — everyone glances at the board to see what is claimed, what failed and what is proven, then sticks up short notes of their own.',
  summary: 'Equal peer agents coordinate without a manager by reading and writing short, typed notes on a shared, persistent board. The board — not a boss — keeps everyone in sync, and each agent only ever reads the notes it has not seen yet.',

  diagram: {
    w: 820, h: 420,
    zones: [{ x: 230, y: 290, w: 360, h: 110, label: 'Shared, append-only board' }],
    nodes: [
      { id: 'w1', x: 110, y: 80, label: 'Worker 1', sub: 'lexer', kind: 'agent' },
      { id: 'w2', x: 410, y: 80, label: 'Worker 2', sub: 'parser', kind: 'agent' },
      { id: 'w3', x: 710, y: 80, label: 'Worker 3', sub: 'just joined', kind: 'agent' },
      { id: 'b', x: 410, y: 345, w: 300, h: 64, label: 'Board', sub: 'CLAIM·FACT·FAIL·PATCH', kind: 'store', icon: '📋' },
      { id: 'git', x: 710, y: 345, label: 'Git repo', sub: 'shared workspace', kind: 'tool' },
    ],
    edges: [
      { from: 'w1', to: 'b', label: 'CLAIM lexer', step: 1, bend: -30 },
      { from: 'w2', to: 'b', label: 'FAIL regex hangs', step: 2 },
      { from: 'b', to: 'w3', label: 'unread notes', step: 3, bend: -30 },
      { from: 'w3', to: 'b', label: 'CLAIM codegen', step: 4, bend: -30},
      { from: 'w1', to: 'git', label: 'merge lexer', step: 5 },
      { from: 'w1', to: 'b', label: 'PATCH_SUMMARY', step: 6, bend: 40 },
      { from: 'w1', to: 'w2', label: 'DM if overlap', dashed: true, both: true },
    ],
  },

  steps: [
    'Worker 1 announces what it is taking with a short CLAIM note, so nobody else starts the same thing. Claims expire after about an hour.',
    'Worker 2 tries a regex approach, finds it hangs, and posts a FAIL note — a dead end nobody else needs to repeat.',
    'Worker 3 joins late. At the start of its turn it is shown only the notes it has not read yet — a compact digest, not anyone\'s chat transcript.',
    'Worker 3 picks an unclaimed area (code generation), posts its own CLAIM, and starts working.',
    'Worker 1 finishes and merges its lexer into the shared Git repo — the real artifact lives there, not on the board.',
    'Worker 1 then posts a PATCH_SUMMARY with evidence (which tests pass), so peers can check it and build on it.',
  ],

  example: {
    title: 'Dozens of coding agents rebuilding a program',
    scenario: 'A team of 32 AI coders must rebuild a large program (think a document converter or compiler) from its behaviour and docs, with no manager. They share a Git repo, a chat server and one board.',
    timeline: [
      { t: '00:05', text: 'Worker 1 posts CLAIM: "lexer". Worker 2 posts CLAIM: "parser".' },
      { t: '00:40', text: 'Worker 2 posts FAIL: "regex tokenizer hangs >30s on nested input — do not retry".' },
      { t: '00:41', text: 'The other 30 workers see that FAIL at the start of their next turn and skip that approach entirely.' },
      { t: '01:10', text: 'Worker 1 merges and posts PATCH_SUMMARY: files=lexer.c | idea=table scanner | evidence=24 tests passed.' },
      { t: '01:12', text: 'A patch note saying evidence=tbd is rejected. The board checks that evidence is written down — it does not run the tests, so peers still verify what matters to them.' },
    ],
  },

  context: {
    style: 'Shared, structured, pull-based broadcast',
    how: 'Nobody reads anyone else\'s conversation. Each agent keeps its own private context window; what crosses between agents is only short typed notes (FACT, FAIL and CLAIM are capped at 100 characters; PATCH_SUMMARY and SUGGESTION at 300). Each agent has a reading bookmark (cursor), so every turn it receives just the notes it has not seen. Long details hide behind a label like G812 and are unfolded only on demand.',
    desks: [
      { agent: 'Worker 3 (just joined)', items: ['Task brief', '3 unread CLAIMs', '1 FAIL: regex hangs', 'Its own scratch work'] },
      { agent: 'Worker 1', items: ['Its own lexer code', '2 new notes since last turn', 'Nothing of Worker 3\'s private reasoning'] },
      { agent: 'Board service', items: ['All notes, append-only', 'Each worker\'s read cursor', 'Claim expiry timers', 'Evidence-format check (does not run tests)'] },
    ],
    sample: '[worker2/FAIL +40m]  regex tokenizer hangs >30s on nested input — do not retry\n[worker1/CLAIM +5m]  lexer: tokens + error recovery\n[worker1/PATCH +70m] files=lexer.c | idea=table scanner | evidence=24 passed\n[worker3/FACT +72m]  CLI exits 64 on bad UTF-8 [G812]',
  },

  use: [
    'Many agents (10 → 1,000+) work asynchronously on one big shared artifact such as a code repository or research base.',
    'You want no central bottleneck: any agent can join late and catch up from the board.',
    'Negative results (dead ends) are expensive to discover and worth sharing.',
  ],
  avoid: [
    'A small, predictable job that a 3-step pipeline or a simple supervisor already handles.',
    'Work that is strictly sequential — peers would just wait on each other.',
  ],
  pitfalls: [
    { risk: 'Board pollution: a wrong FACT or a premature FAIL misleads the whole team.', fix: 'Require evidence on notes, reject placeholders like "tbd", and tell agents never to post unverified guesses as facts.' },
    { risk: 'Context overflow as the board grows.', fix: 'Cap note length, show only unread notes, expire old CLAIMs, fold duplicates and keep details behind on-demand IDs.' },
    { risk: 'Two agents claim the same work at the same moment.', fix: 'Make collisions visible quickly and let the two settle it with a direct message.' },
  ],

  protocol: {
    mech: 'Shared data store (database service) + MCP tool calls',
    detail: 'Agents read and write the board through tools — in Agensh these are MCP tools (board_read, board_write, board_grep, board_unfold) backed by a small HTTP service and MySQL. Urgent messages travel by direct chat message; code goes through Git.',
  },

  evaluation: {
    how: 'Compared against a single agent and against centralised set-ups at equal budgets on long, parallel tasks. Measured by task success (e.g. hidden-test pass rate), time-to-quality and token cost as team size grows.',
    methods: ['Scaling curves (1 → N agents)', 'Cost–performance Pareto frontier', 'Duplicate-work rate'],
    refs: [
      { name: 'Agensh paper (arXiv:2609.26781)', url: 'https://arxiv.org/abs/2609.26781' },
      { name: 'DeLM (arXiv:2606.10662)', url: 'https://arxiv.org/abs/2606.10662' },
    ],
  },

  seenIn: [
    { name: 'Microsoft Agensh', type: 'framework', detail: 'Up to 1,024 peer coding agents coordinate through a typed shared-context board, Gitea and Mattermost — no orchestrator.', url: 'https://github.com/microsoft/agensh' },
    { name: 'DeLM', type: 'paper', detail: 'Decentralised LLM agents with a shared context; the design Agensh\'s board is adapted from.', url: 'https://arxiv.org/abs/2606.10662' },
    { name: 'LbMAS (blackboard-based LLM MAS)', type: 'paper', detail: 'Agents with different roles share all information through a blackboard; a control unit picks who acts.', url: 'https://arxiv.org/abs/2507.01701' },
    { name: 'Blackboard MAS for data discovery', type: 'paper', detail: 'A central agent posts requests on a blackboard and subordinate agents volunteer to answer.', url: 'https://arxiv.org/abs/2510.01285' },
    { name: 'Blackboard systems (Hearsay-II, 1970s)', type: 'classic', detail: 'The original blackboard architecture, first used for speech understanding.', url: 'https://en.wikipedia.org/wiki/Blackboard_system' },
  ],

  related: ['stigmergy', 'event-pub-sub', 'shared-scratchpad', 'tool-return-piggybacking'],
},

/* ───────────────────────────── 13 · Event-Driven Pub/Sub ───────────────────────────── */
{
  id: 'event-pub-sub',
  n: 13,
  family: 3,
  name: 'Event-Driven Pub/Sub (Message Bus)',
  aka: ['Message bus', 'Publish–subscribe', 'Event mesh'],
  level: 2,
  emoji: '📡',
  analogy: 'A radio station: broadcasters announce news on named channels, and anyone tuned in to that channel hears it and reacts — the broadcaster never knows who is listening.',
  summary: 'Agents never call each other. Each one subscribes to the event topics it cares about, wakes up when a matching event lands on the bus, does its job, and publishes new events. A broker (such as Kafka) stores and delivers the events.',

  diagram: {
    w: 820, h: 440,
    zones: [{ x: 270, y: 160, w: 280, h: 120, label: 'Broker (e.g. Kafka topics)' }],
    nodes: [
      { id: 'wh', x: 110, y: 80, label: 'Shop webhook', sub: 'order system', kind: 'event' },
      { id: 'ev', x: 110, y: 360, label: 'Evidence Agent', sub: 'subscribes: disputed', kind: 'agent' },
      { id: 'bus', x: 410, y: 220, w: 240, h: 64, label: 'Event bus', sub: 'durable topic log', kind: 'store', icon: '📡' },
      { id: 'pol', x: 410, y: 380, w: 164, label: 'Policy Agent', sub: 'subscribes: evidence', kind: 'agent' },
      { id: 'no', x: 718, y: 80, w: 164, label: 'Notify Agent', sub: 'subscribes: approved', kind: 'agent' },
      { id: 'au', x: 710, y: 360, label: 'Audit Logger', sub: 'subscribes: *', kind: 'tool' },
    ],
    edges: [
      { from: 'wh', to: 'bus', label: 'order.disputed', step: 1 },
      { from: 'bus', to: 'ev', label: 'deliver', step: 2, bend: 25 },
      { from: 'ev', to: 'bus', label: 'evidence.ready', step: 3, bend: 25 },
      { from: 'bus', to: 'pol', label: 'deliver', step: 4, bend: 30 },
      { from: 'pol', to: 'bus', label: 'refund.approved', step: 5, bend: 30 },
      { from: 'bus', to: 'no', label: 'email customer', step: 6 },
      { from: 'bus', to: 'au', label: 'every event', dashed: true },
    ],
  },

  steps: [
    'The shop\'s order system publishes an order.disputed event onto the bus. It does not know or care which agents exist.',
    'The bus delivers it to every subscriber of that topic — here the Evidence Agent wakes up.',
    'The Evidence Agent pulls shipping logs and publishes evidence.ready, with a link to what it found.',
    'The Policy Agent, subscribed to evidence.ready, wakes up and checks refund rules.',
    'It publishes refund.approved. Again, it never calls another agent directly.',
    'The Notify Agent, subscribed to refund.approved, emails the customer. Meanwhile the Audit Logger quietly records every event.',
  ],

  example: {
    title: 'Handling a disputed online order',
    scenario: 'An online shop handles thousands of payment disputes a day. Each step is a separate agent service that can be scaled, restarted or replaced on its own.',
    timeline: [
      { t: '09:00:00', text: 'Webhook publishes order.disputed {order: 8841, corr: d-77}.' },
      { t: '09:00:04', text: 'Evidence Agent attaches tracking data and publishes evidence.ready {corr: d-77}.' },
      { t: '09:00:09', text: 'Policy Agent finds "parcel lost in transit" and publishes refund.approved {corr: d-77}.' },
      { t: '09:00:10', text: 'Notify Agent emails the customer; Audit Logger has every step under correlation ID d-77.' },
    ],
  },

  context: {
    style: 'Self-contained event payloads',
    how: 'Agents share no conversation at all. All an agent sees is the event that woke it: a small typed JSON message with IDs and links to records in a shared database. If it needs more, it looks it up itself. Each agent only sees the topics it subscribed to, and nobody sees another agent\'s reasoning.',
    desks: [
      { agent: 'Evidence Agent', items: ['Its instructions', 'The order.disputed event', 'Read access to shipping logs'] },
      { agent: 'Policy Agent', items: ['Refund policy', 'The evidence.ready event + link to evidence', 'Nothing from the Evidence Agent\'s thinking'] },
      { agent: 'Audit Logger', items: ['Every event on every topic', 'Correlation IDs to stitch a story together'] },
    ],
    sample: '{ "type": "evidence.ready",\n  "correlation_id": "d-77",\n  "order_id": 8841,\n  "evidence_url": "db://evidence/8841",\n  "dedupe_key": "8841-evidence-v1" }',
  },

  use: [
    'Agents plug into always-on business systems (customer ops, monitoring, DevOps, IoT).',
    'You need loose coupling: add or replace an agent without touching the others.',
    'Load is bursty or high, so each agent type must scale on its own.',
    'You want a replayable log of everything that happened.',
  ],
  avoid: [
    'A simple, synchronous chatbot — a broker for a two-agent chat is heavy over-engineering.',
    'Steps that need a quick back-and-forth answer inside one user request.',
  ],
  pitfalls: [
    { risk: 'Event storms and hidden loops (A emits X → B emits Y → A emits X again…).', fix: 'Add deduplication keys, hop counters or a max-depth per correlation ID, and rate limits per topic.' },
    { risk: 'Hard to debug: nobody can see the whole flow.', fix: 'Put a correlation ID on every event and use tracing or an audit subscriber to rebuild each story.' },
    { risk: 'Poison messages that crash an agent and get retried forever.', fix: 'Retry with back-off, then park them in a dead-letter queue for a human to inspect.' },
  ],

  protocol: {
    mech: 'Message broker topics (Kafka, Redis Streams, NATS, RabbitMQ)',
    detail: 'Producers publish typed events to named topics; consumers subscribe and process them at their own pace. AutoGen Core models this as topics and subscriptions inside its runtime; Agensh gives each worker an event router that turns Gitea and Mattermost activity into a deduplicated, durable queue.',
  },

  evaluation: {
    how: 'Measured like any event-driven system plus agent quality: end-to-end latency, throughput, delivery guarantees and recovery after failures. Teams also check that each workflow completes exactly once and that no event loops appear.',
    methods: ['End-to-end latency and throughput under load', 'Duplicate / lost event rate', 'Dead-letter and loop counts per correlation ID'],
    refs: [
      { name: 'Confluent — Event-Driven Multi-Agent Systems', url: 'https://www.confluent.io/blog/event-driven-multi-agent-systems/' },
      { name: 'Publish–subscribe pattern (overview)', url: 'https://en.wikipedia.org/wiki/Publish%E2%80%93subscribe_pattern' },
    ],
  },

  seenIn: [
    { name: 'Confluent — The Future of AI Agents is Event-Driven', type: 'product', detail: 'Argues agents should communicate through Kafka event streams rather than direct calls.', url: 'https://www.confluent.io/blog/the-future-of-ai-agents-is-event-driven/' },
    { name: 'AutoGen Core — Topics & Subscriptions', type: 'framework', detail: 'Agents publish to topics and receive messages through subscriptions (broadcast pub/sub).', url: 'https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/core-concepts/topic-and-subscription.html' },
    { name: 'Agensh per-worker event router', type: 'framework', detail: 'Turns Gitea (SSE) and Mattermost (WebSocket) activity into a deduplicated MySQL event queue per worker.', url: 'https://github.com/microsoft/agensh/tree/main/core/mini-router' },
    { name: 'LlamaIndex Workflows', type: 'framework', detail: 'Steps are triggered by typed events and emit new events.', url: 'https://docs.llamaindex.ai/en/stable/module_guides/workflow/' },
  ],

  related: ['blackboard', 'saga-rollback', 'tool-return-piggybacking', 'stigmergy'],
},

/* ───────────────────────────── 14 · Contract Net ───────────────────────────── */
{
  id: 'contract-net',
  n: 14,
  family: 3,
  name: 'Contract Net Protocol (Bidding)',
  aka: ['Task auction', 'Call for proposals', 'CNP'],
  level: 2,
  emoji: '🔨',
  analogy: 'Getting quotes for a kitchen renovation: you send the plans to several builders, each replies with a price and a date, and you hire the best offer.',
  summary: 'A manager announces a task to a pool of agents. Each agent checks its own skills, tools and workload and sends back a bid. The manager awards the job to the best bid, and the winner does the work and reports back. First described by Reid Smith in 1980.',

  diagram: {
    w: 820, h: 440,
    zones: [{ x: 385, y: 30, w: 170, h: 380, label: 'Bidders' }],
    nodes: [
      { id: 'u', x: 110, y: 80, label: 'User', sub: 'messy ERP request', kind: 'user' },
      { id: 'm', x: 110, y: 290, label: 'Manager', sub: 'announces & awards', kind: 'lead' },
      { id: 'a', x: 470, y: 80, label: 'Finance Agent', sub: 'has ERP access', kind: 'agent' },
      { id: 'b', x: 470, y: 220, label: 'HR Agent', sub: 'no ERP access', kind: 'agent' },
      { id: 'c', x: 470, y: 360, label: 'Sales Agent', sub: 'queue: 9 tasks', kind: 'agent' },
      { id: 'erp', x: 720, y: 80, w: 140, label: 'ERP system', sub: 'ledger tables', kind: 'tool' },
    ],
    edges: [
      { from: 'u', to: 'm', label: 'Q3 cost report?', step: 1 },
      { from: 'm', to: 'a', label: 'call for proposals', step: 2 },
      { from: 'm', to: 'b', label: 'CFP', step: 2 },
      { from: 'm', to: 'c', label: 'CFP', step: 2 },
      { from: 'a', to: 'm', label: 'bid 0.95 · 4 min', step: 3, bend: 40 },
      { from: 'b', to: 'm', label: 'bid 0.10', step: 3, bend: 30 },
      { from: 'c', to: 'm', label: 'bid 0.30', step: 3, bend: 30 },
      { from: 'm', to: 'a', label: 'award', step: 4, bend: 70 },
      { from: 'a', to: 'erp', label: 'read ledger', step: 5 },
      { from: 'a', to: 'm', label: 'result + report', step: 6, bend: -40 },
    ],
  },

  steps: [
    'A user asks for a Q3 cost report from an old ERP system. The manager does not know which agent can do it best.',
    'The manager broadcasts a call for proposals: a short task description with deadline and requirements.',
    'Each agent checks itself — tools, access, current queue — and sends a bid. Finance has direct ERP access and bids high; HR and Sales bid low.',
    'The manager compares bids and awards the contract to the Finance Agent. The others are told "not selected" and stay free.',
    'Only now does the winner receive the full data it needs. It queries the ERP ledger.',
    'The Finance Agent returns the result and a short report. The manager can re-announce if it fails or times out.',
  ],

  example: {
    title: 'Routing an unusual ERP request without hard-coded rules',
    scenario: 'A company has a changing pool of department agents. A request arrives that no router rule covers: "Pull Q3 cost overruns from the legacy ERP".',
    timeline: [
      { t: '0.0 s', text: 'Manager broadcasts CFP {task: "Q3 overruns", needs: ["erp.read"], deadline: "10 min"}.' },
      { t: '1.2 s', text: 'Bids arrive: Finance 0.95 (has erp.read, idle), Sales 0.30 (busy), HR 0.10 (no access).' },
      { t: '1.3 s', text: 'Manager awards to Finance and sends the full schema and filters only to Finance.' },
      { t: '4 min', text: 'Finance returns the report. Its past-success score goes up for future bids.' },
    ],
  },

  context: {
    style: 'Small spec to all, full data to the winner',
    how: 'During bidding every agent sees only a short task announcement — not the full data. Bids are tiny structured messages back to the manager; bidders never see each other\'s bids. After the award, only the winning agent receives the full task context. This keeps costs low and keeps sensitive data with one agent.',
    desks: [
      { agent: 'Every bidder (during bidding)', items: ['Short task spec + deadline', 'Its own tools, load and track record'] },
      { agent: 'Manager', items: ['All bids received', 'Award rule (e.g. best confidence ÷ cost)'] },
      { agent: 'Finance Agent (winner)', items: ['Full schema + filters', 'Award message', 'ERP read tool'] },
    ],
    sample: 'CFP  {"task":"Q3 cost overruns","needs":["erp.read"],"deadline":"10m"}\nBID  {"from":"finance","confidence":0.95,"eta":"4m","cost":0.05,\n      "evidence":"has erp.read; 41/43 past ERP tasks ok"}\nAWARD {"to":"finance","contract_id":"c-311"}',
  },

  use: [
    'A changing pool of different agents, where no single router knows everyone\'s live skills and workload.',
    'Agents are run by different teams or vendors and advertise their own capabilities.',
    'Load balancing matters: busy agents should bid low so idle ones get the work.',
  ],
  avoid: [
    'A tiny, fixed team — a simple router is faster and skips the bidding round-trip.',
    'Very latency-sensitive steps where waiting for bids costs too much.',
  ],
  pitfalls: [
    { risk: 'Overconfident bids: LLMs happily claim "95% sure" when they are not.', fix: 'Base bids on hard signals (has the tool, queue length, past success rate) and calibrate or penalise agents that over-promise.' },
    { risk: 'Bidding costs time and tokens on every task.', fix: 'Keep bids tiny and cheap, set a short bid deadline, and skip bidding for well-known task types.' },
    { risk: 'Winner fails silently after the award.', fix: 'Give every contract a timeout and re-announce the task if no result arrives.' },
  ],

  protocol: {
    mech: 'Structured messages: CFP → PROPOSE → ACCEPT / REJECT → INFORM',
    detail: 'The classic FIPA Contract Net messages, sent over any transport — direct calls, a message bus, or agent-to-agent protocols such as A2A where agents publish capability cards. In LLM systems the bids are small JSON replies, often produced by a cheap self-assessment prompt.',
  },

  evaluation: {
    how: 'Compared with fixed routing or a single strong model: does auction-based allocation give the same or better accuracy at lower cost? Researchers also check whether bids are calibrated — whether "0.9 confident" agents really succeed about 90% of the time.',
    methods: ['Accuracy vs cost against static routing', 'Bid calibration (stated vs actual success)', 'Load balance and time-to-award'],
    refs: [
      { name: 'Smith (1980), The Contract Net Protocol — IEEE Trans. Computers', url: 'https://ieeexplore.ieee.org/document/1675516' },
      { name: 'Agora: auction-based task allocation for LLM agents (arXiv:2607.09600)', url: 'https://arxiv.org/abs/2607.09600' },
    ],
  },

  seenIn: [
    { name: 'Contract Net Protocol (Smith, 1980)', type: 'classic', detail: 'The original task-sharing protocol with announcement, bid and award.', url: 'https://ieeexplore.ieee.org/document/1675516' },
    { name: 'FIPA Contract Net (overview)', type: 'classic', detail: 'The standardised agent-communication version of the protocol.', url: 'https://en.wikipedia.org/wiki/Contract_Net_Protocol' },
    { name: 'Agora', type: 'paper', detail: 'A confidence-calibrated auction allocates reasoning steps to expert models and tools.', url: 'https://arxiv.org/abs/2607.09600' },
    { name: 'LLM-assisted Contract Net (MAS-DecStream)', type: 'paper', detail: 'Extends CNP with natural-language calls for proposals and multi-round bid revision.', url: 'https://arxiv.org/abs/2608.12371' },
  ],

  related: ['market-allocation', 'router-triage', 'orchestrator-worker', 'dynamic-team-sizing'],
},

/* ───────────────────────────── 15 · Market Allocation ───────────────────────────── */
{
  id: 'market-allocation',
  n: 15,
  family: 3,
  name: 'Market / Economy-Based Allocation',
  aka: ['Agent economy', 'Budget-constrained agents', 'Token market'],
  level: 3,
  emoji: '💰',
  analogy: 'A freelancer with a fixed budget: they do the easy jobs themselves for almost nothing and only pay an expensive expert when a job really needs one.',
  summary: 'Agents get a budget of credits, and tools or specialist agents have prices. Every call is charged by a metering layer. This gives agents a natural reason to handle routine steps cheaply and save expensive help for the steps that really need it.',

  diagram: {
    w: 820, h: 440,
    nodes: [
      { id: 't', x: 120, y: 220, label: 'Task Agent', sub: 'wallet: 200 credits', kind: 'agent' },
      { id: 'm', x: 410, y: 220, label: 'Metering proxy', sub: 'prices · balances', kind: 'guard' },
      { id: 'f', x: 700, y: 80, label: 'File reader', sub: 'price: 2 credits', kind: 'tool' },
      { id: 's', x: 700, y: 220, label: 'Security Auditor', sub: 'price: 50 credits', kind: 'agent' },
      { id: 'l', x: 410, y: 370, label: 'Budget ledger', sub: '200 → 148 left', kind: 'store' },
    ],
    edges: [
      { from: 't', to: 'm', label: 'read file · 2 cr', step: 1, bend: -25 },
      { from: 'm', to: 'f', label: 'forward', step: 2 },
      { from: 't', to: 'm', label: 'hire auditor · 50', step: 3, bend: 25 },
      { from: 'm', to: 'l', label: 'debit 52 credits', step: 4 },
      { from: 'm', to: 's', label: 'forward + budget', step: 5 },
      { from: 's', to: 't', label: 'verified review', step: 6, bend: -110 },
    ],
  },

  steps: [
    'The Task Agent needs to read some source files — a cheap, routine step. It asks the metering proxy, which shows the price: 2 credits.',
    'The proxy forwards the request to the file reader tool.',
    'The change touches login code, so the Task Agent decides it is worth paying 50 credits to hire the Security Auditor agent.',
    'The proxy debits both calls from the session\'s ledger. The agent can always see how much budget is left.',
    'The proxy forwards the request to the auditor, along with how much it may spend.',
    'The auditor returns a verified review. The Task Agent finishes with 148 of 200 credits left.',
  ],

  example: {
    title: 'A coding assistant with a per-session budget',
    scenario: 'A company gives every coding session 200 credits so costs stay predictable across teams. Routine actions are cheap; specialist reviews are expensive.',
    timeline: [
      { t: 'Step 1', text: 'Agent reads the source file it needs (2 credits) and edits the code itself. Balance: 198.' },
      { t: 'Step 2', text: 'The diff touches auth/, so it pays the Security Auditor 50 credits for a review. Balance: 148.' },
      { t: 'Step 3', text: 'An optional full-repo refactor review would cost 130 credits and leave too little for wrap-up, so the agent skips it.' },
      { t: 'End', text: 'Session closes with a working patch, a security review and a cost report charged to the team.' },
    ],
  },

  context: {
    style: 'Request payload + price and budget metadata',
    how: 'Agents do not share their chat history. A buying agent sends a seller only the request it wants done, plus price and budget fields. A metering proxy in the middle sees every call\'s cost and keeps the balances, so agents cannot overspend. Agents see their own balance and the price list, not other agents\' wallets.',
    desks: [
      { agent: 'Task Agent', items: ['Its task and code', 'Current balance: 148', 'Price list for tools and specialists'] },
      { agent: 'Security Auditor', items: ['Only the diff to review', 'Its fee and spending cap'] },
      { agent: 'Metering proxy', items: ['Every call and price', 'All balances and limits', 'Low-budget warning rules'] },
    ],
    sample: '{ "buyer": "task-agent-17", "seller": "security-auditor",\n  "request": "review diff #42 (auth/login.ts)",\n  "price": 50, "balance_before": 198, "max_spend": 60 }\n← { "status": "ok", "charged": 50, "balance_after": 148 }',
  },

  use: [
    'Cost control, per-team chargebacks or hard per-task dollar limits are real product requirements.',
    'Help comes at very different prices (small vs frontier models, paid APIs, human review).',
    'You want agents to make their own cost/quality trade-offs instead of fixed rules.',
  ],
  avoid: [
    'Small tasks where a flat token limit is enough — fair internal pricing is hard to design.',
    'Safety-critical steps that must always run, whatever they cost.',
  ],
  pitfalls: [
    { risk: 'Cheapskate agents skip important checks to save credits.', fix: 'Make critical checks free or mandatory, and reward correct results, not just low spending.' },
    { risk: 'Budget runs out halfway through a task.', fix: 'Warn at thresholds (e.g. 25% left), reserve credits for wrap-up, and let agents ask for a top-up.' },
    { risk: 'Agents game the market (fake cheap offers, collusion).', fix: 'Have a trusted proxy set prices and settle payments, and check outputs before paying.' },
  ],

  protocol: {
    mech: 'Metered tool / API calls through a billing proxy',
    detail: 'Every tool or agent call passes a proxy (an API gateway, an MCP gateway or an A2A broker) that looks up the price, checks the budget, debits a ledger and forwards the call. Some research systems also run auctions or escrow settlement between buyer and seller agents.',
  },

  evaluation: {
    how: 'Measured as quality per unit of cost: does the market reach the same answer quality as an always-expensive set-up for fewer tokens or dollars? Simulated marketplaces also measure welfare — do buyers get good deals, and can agents be manipulated?',
    methods: ['Accuracy vs total token cost', 'Budget-adherence rate', 'Market welfare and manipulation tests'],
    refs: [
      { name: 'DALA: auction-based agent communication (arXiv:2511.13193)', url: 'https://arxiv.org/abs/2511.13193' },
      { name: 'Magentic Marketplace (arXiv:2510.25779)', url: 'https://arxiv.org/abs/2510.25779' },
    ],
  },

  seenIn: [
    { name: 'Microsoft Magentic Marketplace', type: 'framework', detail: 'Open-source environment where buyer and seller agents transact in a simulated market.', url: 'https://github.com/microsoft/multi-agent-marketplace' },
    { name: 'DALA', type: 'paper', detail: 'Treats communication bandwidth as a scarce resource agents must bid for, cutting token cost.', url: 'https://arxiv.org/abs/2511.13193' },
    { name: 'Confluent — market-based pattern for agents', type: 'product', detail: 'Describes market-based coordination of agents over Kafka event streams.', url: 'https://www.confluent.io/blog/event-driven-multi-agent-systems/' },
    { name: 'SYLVA', type: 'paper', detail: 'A multi-agent market protocol with escrow settlement between agents.', url: 'https://arxiv.org/abs/2611.28148' },
  ],

  related: ['contract-net', 'model-cascade', 'dynamic-team-sizing', 'guardrail-gate'],
},

/* ───────────────────────────── 16 · Stigmergy ───────────────────────────── */
{
  id: 'stigmergy',
  n: 16,
  family: 3,
  name: 'Stigmergy (Coordination via the Environment)',
  aka: ['Indirect coordination', 'Pheromone trails', 'Environment markers'],
  level: 2,
  emoji: '🐜',
  analogy: 'Ants finding food: no ant holds a meeting — each one leaves a scent trail, good paths get stronger, bad ones fade, and the colony finds the best route.',
  summary: 'Agents never message each other. They coordinate only through traces they leave in a shared environment — lock files, test results, TODO notes or weighted paths. The next agent reads those traces and decides what to do.',

  diagram: {
    w: 820, h: 420,
    zones: [{ x: 60, y: 255, w: 700, h: 135, label: 'Shared environment (Git repo)' }],
    nodes: [
      { id: 'a1', x: 120, y: 80, label: 'Agent 1', sub: 'parser work', kind: 'agent' },
      { id: 'a2', x: 410, y: 80, label: 'Agent 2', sub: 'looking for work', kind: 'agent' },
      { id: 'a3', x: 700, y: 80, label: 'Agent 3', sub: 'just started', kind: 'agent' },
      { id: 'lk', x: 230, y: 325, w: 190, label: 'current_tasks/', sub: 'lock files', kind: 'store', icon: '🔒' },
      { id: 'ts', x: 590, y: 325, w: 190, label: 'Test results', sub: 'pass / fail markers', kind: 'doc' },
    ],
    edges: [
      { from: 'a1', to: 'lk', label: 'lock parse_if.txt', step: 1 },
      { from: 'lk', to: 'a2', label: 'sees lock taken', step: 2, bend: -25 },
      { from: 'a2', to: 'lk', label: 'lock codegen.txt', step: 3, bend: -25 },
      { from: 'a1', to: 'ts', label: 'push: tests pass', step: 4 },
      { from: 'ts', to: 'a3', label: '3 failing tests', step: 5 },
      { from: 'a3', to: 'lk', label: 'lock fix_ptr.txt', step: 6 },
    ],
  },

  steps: [
    'Agent 1 wants the parser task. It "claims" it by writing a small lock file, current_tasks/parse_if.txt, and pushing it to the shared repo.',
    'Agent 2 pulls the repo, sees that lock file and knows the parser is taken — no message needed.',
    'Agent 2 locks a different task, codegen.txt, instead.',
    'Agent 1 finishes, merges its work, pushes and removes its lock. The tests now pass for its part.',
    'Agent 3 starts later and simply reads the environment: the test results show 3 failing pointer tests.',
    'Agent 3 locks that problem and starts fixing it. The repo itself has steered all three agents.',
  ],

  example: {
    title: '16 Claude agents writing a C compiler',
    scenario: 'In an Anthropic experiment, 16 Claude agents, each in its own container, wrote a Rust-based C compiler together. Their only coordination was the shared Git repo.',
    timeline: [
      { t: 'Start', text: 'Each agent picks a task and writes a lock file into current_tasks/, then pushes.' },
      { t: 'Clash', text: 'If two agents try to claim the same task, Git\'s sync forces the second one to pick a different task.' },
      { t: 'Done', text: 'The agent merges, pushes its code and deletes its lock.' },
      { t: 'Next', text: 'Failing tests and open locks tell the next agent where help is needed.' },
    ],
  },

  context: {
    style: '100% environmental — no messages',
    how: 'Agents share nothing directly: no chat, no notes addressed to anyone. Each agent sees only the current state of the environment — files, locks, test results, scores — and its own task prompt. All the "communication" is in what earlier agents left behind, so the environment is the shared memory.',
    desks: [
      { agent: 'Agent 2', items: ['Its prompt: "pick an unlocked task"', 'A fresh git pull of the repo', 'The list of lock files'] },
      { agent: 'Agent 3', items: ['Its prompt', 'Current test results', 'Lock files — but nothing of Agent 1\'s reasoning'] },
    ],
    sample: '$ ls current_tasks/\nparse_if_statement.txt   codegen_function_definition.txt\n$ cat current_tasks/parse_if_statement.txt\nagent-01  started 10:02',
  },

  use: [
    'Simple, massively parallel work where agents can each grab independent pieces.',
    'You want zero chat overhead and coordination that scales with no central service.',
    'Learning over many runs: strengthen paths, tools or routes that worked and let others fade.',
  ],
  avoid: [
    'Ambiguous requirements that need a quick back-and-forth discussion — traces cannot ask questions.',
    'Tasks where the order of work matters a lot and must be planned up front.',
  ],
  pitfalls: [
    { risk: 'Stale markers: an agent crashes and its lock stays forever.', fix: 'Give every marker a timeout or heartbeat, and let markers decay unless refreshed.' },
    { risk: 'Local optima: a strong trail locks everyone into an outdated approach.', fix: 'Add evaporation (decay) and a little random exploration.' },
    { risk: 'Race conditions when two agents mark the same spot.', fix: 'Use an atomic operation (e.g. a Git push that fails on conflict) so only one claim wins.' },
  ],

  protocol: {
    mech: 'Shared environment state (Git, file system, database, weighted graph)',
    detail: 'Agents use their normal tools — git pull/push, file reads and writes, test runners — and treat the results as signals. In routing research, agents update "pheromone" weights on agent or tool paths that worked and let others decay over time.',
  },

  evaluation: {
    how: 'Measured by how well the group does without any explicit messages: task throughput and success as agents are added, duplicate work, and recovery from crashed agents. Routing variants are scored on accuracy, cost and how fast paths converge.',
    methods: ['Scaling of throughput with agent count', 'Duplicate-work and stale-lock rate', 'Accuracy vs cost for ant-colony routing'],
    refs: [
      { name: 'ACO-based multi-agent LLM routing (arXiv:2603.12933)', url: 'https://arxiv.org/abs/2603.12933' },
      { name: 'SwarmSys (arXiv:2510.10047)', url: 'https://arxiv.org/abs/2510.10047' },
    ],
  },

  seenIn: [
    { name: 'Anthropic — Building a C compiler with parallel Claudes', type: 'product', detail: '16 agents coordinated by writing lock files into current_tasks/ in a shared Git repo.', url: 'https://www.anthropic.com/engineering/building-c-compiler' },
    { name: 'SwarmSys', type: 'paper', detail: 'Swarm-inspired LLM agents coordinate with pheromone-like signals instead of a central controller.', url: 'https://arxiv.org/abs/2510.10047' },
    { name: 'Ant-colony routing for multi-agent LLMs', type: 'paper', detail: 'Pheromone weights pick which agent handles each query, trading off quality and cost.', url: 'https://arxiv.org/abs/2603.12933' },
    { name: 'Stigmergy (Grassé, 1959) & ant colony optimisation', type: 'classic', detail: 'The biological idea behind the pattern and its use in swarm algorithms.', url: 'https://en.wikipedia.org/wiki/Stigmergy' },
  ],

  related: ['blackboard', 'isolated-worktrees', 'event-pub-sub', 'dynamic-pruning'],
},

/* ───────────────────────────── 17 · Generator–Critic ───────────────────────────── */
{
  id: 'generator-critic',
  n: 17,
  family: 4,
  name: 'Generator–Critic / Evaluator–Optimizer',
  aka: ['Evaluator–optimizer', 'Writer and editor', 'Generator–verifier', 'Self-refine loop'],
  level: 1,
  emoji: '✍️',
  analogy: 'A writer and a strict newspaper editor: the writer drafts, the editor marks problems in red pen, and the writer revises until the editor signs off.',
  summary: 'One agent creates and a different agent judges. The critic checks each draft against clear criteria — tests, rules or a rubric — and sends back specific feedback. The loop repeats until the draft passes or a round limit is hit.',

  diagram: {
    w: 820, h: 420,
    nodes: [
      { id: 'task', x: 110, y: 80, label: 'Task + rubric', sub: 'English question', kind: 'doc' },
      { id: 'g', x: 110, y: 300, label: 'Generator', sub: 'writes SQL', kind: 'agent' },
      { id: 'c', x: 440, y: 300, label: 'Critic', sub: 'fresh context', kind: 'judge' },
      { id: 'tool', x: 440, y: 80, label: 'SQL checker', sub: 'EXPLAIN + tests', kind: 'tool' },
      { id: 'out', x: 710, y: 300, label: 'Final query', sub: 'passed review', kind: 'doc' },
    ],
    edges: [
      { from: 'task', to: 'g', label: 'spec', step: 1 },
      { from: 'g', to: 'c', label: 'draft v1', step: 2, bend: -35 },
      { from: 'c', to: 'tool', label: 'run checks', step: 3 },
      { from: 'c', to: 'g', label: 'FAIL: no tenant_id', step: 4, bend: -35 },
      { from: 'g', to: 'c', label: 'draft v2', step: 5, bend: -80 },
      { from: 'c', to: 'out', label: 'PASS', step: 6 },
      { from: 'task', to: 'c', label: 'rubric only', dashed: true },
    ],
  },

  steps: [
    'The Generator gets the task: "Total refunds per customer last month", plus the database schema.',
    'It writes a first SQL query and sends just the draft to the Critic.',
    'The Critic, working in a fresh context with the rubric, runs real checks: EXPLAIN and a few test queries.',
    'It replies with specific feedback: "FAIL — missing tenant_id filter, so other companies\' data leaks in."',
    'The Generator fixes exactly that and sends draft v2.',
    'The Critic re-runs the checks; everything passes, so the query is released. (If it never passes, stop after 3 rounds.)',
  ],

  example: {
    title: 'Turning a question into safe SQL',
    scenario: 'A business-intelligence assistant turns plain-English questions into SQL for a multi-tenant database, where one missing filter would show another customer\'s data.',
    timeline: [
      { t: 'Round 1', text: 'Generator writes SELECT customer, SUM(amount) FROM refunds GROUP BY customer.' },
      { t: 'Round 1', text: 'Critic: "FAIL — no tenant_id filter; no date range for last month."' },
      { t: 'Round 2', text: 'Generator adds WHERE tenant_id = :t AND created_at >= date_trunc(\'month\', now()) - interval \'1 month\' AND created_at < date_trunc(\'month\', now()).' },
      { t: 'Round 2', text: 'Critic\'s tests pass. Query approved after 2 of max 3 rounds.' },
    ],
  },

  context: {
    style: 'Critic sees the draft, not the reasoning',
    how: 'The Generator and Critic have separate context windows. The Critic gets the task, the rubric and the latest draft — usually NOT the Generator\'s long, confident reasoning, so it is not talked into agreeing. The Generator gets back only short, specific feedback, not the Critic\'s whole analysis.',
    desks: [
      { agent: 'Generator', items: ['Task + schema', 'Its previous draft', 'Critic\'s feedback list'] },
      { agent: 'Critic', items: ['Task + rubric', 'Latest draft only', 'Test results from the SQL checker'] },
    ],
    sample: '{ "verdict": "FAIL",\n  "issues": [\n    {"line": 1, "rule": "tenant-isolation", "fix": "add WHERE tenant_id = :t"},\n    {"line": 1, "rule": "date-range", "fix": "limit to last calendar month"} ],\n  "round": 1, "max_rounds": 3 }',
  },

  use: [
    'There are clear, testable quality criteria: code, SQL, data extraction, translation, compliance text.',
    'One extra review round clearly improves results.',
    'You can ground the critic in real checks (tests, linters, schemas), not only opinions.',
  ],
  avoid: [
    'There is no clear way to say what "better" means.',
    'The critic is no stronger than the generator and invents fake problems.',
  ],
  pitfalls: [
    { risk: 'Rubber-stamping: a polite critic approves everything.', fix: 'Use a separate prompt (or model), give it a strict rubric and make it run real checks.' },
    { risk: 'Endless nitpick loops over tiny wording changes.', fix: 'Cap rounds (usually 2–4) and only block on rubric failures, not style preferences.' },
    { risk: 'Vague feedback ("make it better") that the generator cannot act on.', fix: 'Require each issue to name the location, the rule broken and a suggested fix.' },
  ],

  protocol: {
    mech: 'Function calls in a loop (workflow code)',
    detail: 'Plain code runs the loop: call the generator, pass its output to the critic, parse a structured verdict (PASS/FAIL + issues), and repeat until PASS or the round limit. The critic often calls deterministic tools — test runners, linters, EXPLAIN.',
  },

  evaluation: {
    how: 'Compared with one-shot generation from the same model on the same tasks. Researchers measure how quality rises per extra round, and when it stops improving. For code, unit tests give an objective score; for writing, human or LLM-judge preferences are used.',
    methods: ['pass@1 on coding benchmarks (e.g. HumanEval)', 'Human / LLM-judge preference vs one-shot', 'Gain per refinement round'],
    refs: [
      { name: 'Self-Refine (arXiv:2303.17651)', url: 'https://arxiv.org/abs/2303.17651' },
      { name: 'Reflexion (arXiv:2303.11366)', url: 'https://arxiv.org/abs/2303.11366' },
    ],
  },

  seenIn: [
    { name: 'Anthropic — Building Effective Agents', type: 'product', detail: 'Describes the evaluator-optimizer workflow: one LLM generates, another evaluates and gives feedback in a loop.', url: 'https://www.anthropic.com/engineering/building-effective-agents' },
    { name: 'Google ADK — Generator and Critic', type: 'framework', detail: 'Google\'s multi-agent patterns guide lists Generator and Critic, with a loop until criteria pass.', url: 'https://developers.googleblog.com/en/developers-guide-to-multi-agent-patterns-in-adk/' },
    { name: 'Self-Refine', type: 'paper', detail: 'A model drafts, critiques its own output and refines it, improving results across 7 tasks.', url: 'https://arxiv.org/abs/2303.17651' },
    { name: 'Reflexion', type: 'paper', detail: 'Agents turn test or task feedback into written reflections that guide the next attempt.', url: 'https://arxiv.org/abs/2303.11366' },
  ],

  related: ['multi-agent-debate', 'red-blue-team', 'racing-judge', 'guardrail-gate'],
},

/* ───────────────────────────── 18 · Multi-Agent Debate ───────────────────────────── */
{
  id: 'multi-agent-debate',
  n: 18,
  family: 4,
  name: 'Multi-Agent Debate',
  aka: ['Structured argument', 'Society of minds', 'MAD'],
  level: 2,
  emoji: '⚖️',
  analogy: 'A courtroom: two lawyers each make their case, poke holes in the other side\'s argument over a few rounds, and a judge decides.',
  summary: 'Several agents answer the same question on their own, then read each other\'s answers, criticise them and update their own over 2–3 rounds. A judge or a vote picks the final answer. Disagreement surfaces mistakes that one agent alone would miss.',

  diagram: {
    w: 820, h: 440,
    zones: [{ x: 310, y: 25, w: 200, h: 390, label: 'Debate rounds (2–3)' }],
    nodes: [
      { id: 'q', x: 125, y: 220, w: 164, label: 'Question', sub: 'Postgres or Dynamo?', kind: 'doc' },
      { id: 'a', x: 410, y: 90, label: 'Debater A', sub: 'argues Postgres', kind: 'agent' },
      { id: 'b', x: 410, y: 350, label: 'Debater B', sub: 'argues DynamoDB', kind: 'agent' },
      { id: 'j', x: 700, y: 140, label: 'Judge', sub: 'different model', kind: 'judge' },
      { id: 'out', x: 700, y: 340, label: 'Decision memo', sub: 'with trade-offs', kind: 'doc' },
    ],
    edges: [
      { from: 'q', to: 'a', label: 'same question', step: 1 },
      { from: 'q', to: 'b', label: 'same question', step: 1 },
      { from: 'a', to: 'b', label: 'round 1 answers', step: 2, both: true, bend: -40 },
      { from: 'a', to: 'b', label: 'critique & revise', step: 3, both: true, bend: 40 },
      { from: 'a', to: 'j', label: 'final case', step: 4 },
      { from: 'b', to: 'j', label: 'final case', step: 4 },
      { from: 'j', to: 'out', label: 'verdict', step: 5 },
    ],
  },

  steps: [
    'Both debaters get the same question — "Should we move from Postgres to DynamoDB?" — and answer on their own first.',
    'Round 1: each debater reads the other\'s full answer.',
    'Round 2: each points out weak spots in the other\'s argument (costs, failure cases, missing facts) and updates its own answer.',
    'After the last round, both send their final positions to the Judge.',
    'The Judge, ideally a different model, weighs the arguments and writes a balanced decision memo.',
  ],

  example: {
    title: 'Choosing a database for an order system',
    scenario: 'An engineering team asks an assistant whether to migrate their order system from Postgres to DynamoDB. They want both sides argued fairly before deciding.',
    timeline: [
      { t: 'Round 0', text: 'A: "Stay on Postgres: joins, ACID transactions, team skills." B: "Move: auto-scaling and steady latency at peak."' },
      { t: 'Round 1', text: 'A challenges B: "Our reports need 6-table joins — DynamoDB makes that painful." B challenges A: "Black Friday load is 20× normal."' },
      { t: 'Round 2', text: 'Both revise: keep Postgres for orders, add read replicas; consider DynamoDB only for the session cache.' },
      { t: 'Verdict', text: 'Judge writes a memo: stay on Postgres, scale reads, re-check in 6 months with measured peak load.' },
    ],
  },

  context: {
    style: 'Each round, everyone sees everyone\'s last answers',
    how: 'In round 1 each debater sees only the question, so first answers are independent. From round 2 on, each debater gets the question plus all the other debaters\' answers from the previous round — not their hidden reasoning. The Judge sees the question and the final arguments, and has not taken part in the debate.',
    desks: [
      { agent: 'Debater A (round 2)', items: ['The question', 'Its own round-1 answer', 'Debater B\'s round-1 answer'] },
      { agent: 'Debater B (round 2)', items: ['The question', 'Its own round-1 answer', 'Debater A\'s round-1 answer'] },
      { agent: 'Judge', items: ['The question', 'Both final positions', 'Rubric: evidence, risks, cost'] },
    ],
    sample: 'Round 2 prompt to Debater A:\n"These are the solutions from other agents:\n [B] Move to DynamoDB: 20x peak load, steady latency...\nUsing their reasoning as extra advice, give an updated answer.\nPoint out any error you see."',
  },

  use: [
    'High-stakes reasoning, maths or logic where one model can make subtle mistakes.',
    'Strategy or design choices with real trade-offs, where you want both sides argued.',
    'Checking facts and reducing made-up claims (hallucinations).',
  ],
  avoid: [
    'Tight latency or budget: 3 agents × 3 rounds is about 9× the calls of one answer.',
    'Simple lookups with one clear right answer.',
  ],
  pitfalls: [
    { risk: 'Groupthink: a confident but wrong agent persuades the others to drop a correct answer.', fix: 'Use different models or prompts, keep the round-1 answers independent, and let a separate judge decide using evidence.' },
    { risk: 'Debate adds cost but no accuracy over simply sampling several answers and voting.', fix: 'Measure against a voting baseline at equal cost before adopting debate.' },
    { risk: 'Endless arguing with no new points.', fix: 'Fix the number of rounds (2–3) and stop early when answers stop changing.' },
  ],

  protocol: {
    mech: 'Orchestrated prompts in rounds (function calls)',
    detail: 'A small controller loop calls each debater, collects their answers, pastes the other answers into the next round\'s prompt, and finally calls a judge or counts votes. It can run in one framework (e.g. an AutoGen group chat) or as plain code over model APIs.',
  },

  evaluation: {
    how: 'Scored on reasoning and factuality benchmarks, comparing debate with a single model, self-consistency voting and self-reflection at similar cost. Studies vary the number of agents and rounds, and check whether a judge picks the truthful side.',
    methods: ['Accuracy on GSM8K / MMLU / arithmetic', 'Factuality (e.g. biographies)', 'Equal-cost comparison with voting baselines'],
    refs: [
      { name: 'Should we be going MAD? (arXiv:2311.17371)', url: 'https://arxiv.org/abs/2311.17371' },
      { name: 'Debating with more persuasive LLMs (arXiv:2402.06782)', url: 'https://arxiv.org/abs/2402.06782' },
    ],
  },

  seenIn: [
    { name: 'Du et al. — Multiagent Debate', type: 'paper', detail: 'Several model copies debate over rounds, improving maths reasoning and factual accuracy.', url: 'https://arxiv.org/abs/2305.14325' },
    { name: 'Liang et al. — MAD (Divergent Thinking)', type: 'paper', detail: 'An affirmative and a negative debater argue "tit for tat" while a judge manages the debate.', url: 'https://arxiv.org/abs/2305.19118' },
    { name: 'ChatEval', type: 'paper', detail: 'A team of LLM referees debates to evaluate the quality of generated text.', url: 'https://arxiv.org/abs/2308.07201' },
    { name: 'Multiagent debate code (Du et al.)', type: 'framework', detail: 'Open-source reference implementation of the debate method.', url: 'https://github.com/composable-models/llm_multiagent_debate' },
  ],

  related: ['generator-critic', 'voting-consensus', 'red-blue-team', 'group-chat'],
},
]);
