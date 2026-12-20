/* Site-wide content: families, learning path, chapters (basics, choose, protocols, failures, glossary). */
window.AP_FAMILIES = [
  { n: 1, name: 'Pipeline & Workflow', short: 'Workflows', range: [1, 5], color: '#38bdf8', icon: '🛤️', blurb: 'Fixed, predictable routes. You — the developer — draw the path; agents walk it.' },
  { n: 2, name: 'Centralized & Hierarchical', short: 'Centralized', range: [6, 9], color: '#a78bfa', icon: '🧭', blurb: 'One boss agent plans, delegates and stitches the results together.' },
  { n: 3, name: 'Decentralized & Peer-to-Peer', short: 'Peer-to-peer', range: [10, 16], color: '#34d399', icon: '🕸️', blurb: 'No boss. Peers coordinate through handoffs, chat rooms, boards, events and markets.' },
  { n: 4, name: 'Reasoning, Critique & Collective Intelligence', short: 'Collective IQ', range: [17, 22], color: '#fbbf24', icon: '⚖️', blurb: 'Several minds check, argue, vote and judge to get a better answer than one mind alone.' },
  { n: 5, name: 'Dynamic & Self-Optimizing', short: 'Adaptive', range: [23, 25], color: '#f472b6', icon: '🧬', blurb: 'The team reshapes itself while it runs — pruning, resizing and even redesigning its own workflow.' },
  { n: 6, name: 'Context, Memory & State', short: 'Context & memory', range: [26, 30], color: '#22d3ee', icon: '🧠', blurb: 'Who sees what, what gets remembered, and how long-running agents stay sane.' },
  { n: 7, name: 'Security, Safety & Governance', short: 'Safety', range: [31, 33], color: '#f87171', icon: '🛡️', blurb: 'Keeping untrusted data, risky actions and partial failures from hurting you.' },
  { n: 8, name: 'Human-in-the-Loop & Safe Rollout', short: 'Humans in the loop', range: [34, 36], color: '#fb923c', icon: '🧑‍💼', blurb: 'Where people approve, arbitrate and safely test agent teams before trusting them.' },
];

window.AP_LEVELS = [
  { n: 0, title: 'Foundations', sub: 'What an agent is, what a team of agents is, and when you need one', href: '#/basics', families: [] },
  { n: 1, title: 'Simple workflows', sub: 'Assembly lines, routers and parallel helpers', families: [1] },
  { n: 2, title: 'Who is in charge?', sub: 'Bosses, org charts — and teams with no boss at all', families: [2, 3] },
  { n: 3, title: 'Better answers', sub: 'Critics, debates, votes and judges', families: [4] },
  { n: 4, title: 'Adaptive minds & memory', sub: 'Self-reshaping teams and smart context sharing', families: [5, 6] },
  { n: 5, title: 'Production-ready', sub: 'Security, rollbacks, humans in the loop', families: [7, 8] },
];

window.AP_IDS = 'sequential-pipeline router-triage fan-out-fan-in plan-and-execute sop-assembly-line orchestrator-worker hierarchical-teams ledger-orchestrator model-cascade handoff-swarm group-chat blackboard event-pub-sub contract-net market-allocation stigmergy generator-critic multi-agent-debate voting-consensus mixture-of-agents red-blue-team racing-judge dynamic-pruning dynamic-team-sizing meta-orchestration context-isolation shared-scratchpad tool-return-piggybacking isolated-worktrees generation-reset dual-llm guardrail-gate saga-rollback approval-gate human-escalation shadow-mode'.split(' ');

/* ------------------------------------------------------------------ */
/* Diagrams used by the chapters                                        */
window.AP_CHAPTER_DIAGRAMS = {
  agentLoop: {
    w: 760, h: 330,
    nodes: [
      { id: 'u', x: 100, y: 165, label: 'You', sub: 'give a goal', kind: 'user' },
      { id: 'm', x: 380, y: 70, label: 'Think', sub: 'the LLM plans', kind: 'model' },
      { id: 't', x: 640, y: 165, label: 'Act', sub: 'call a tool', kind: 'tool' },
      { id: 'o', x: 380, y: 265, label: 'Observe', sub: 'read the result', kind: 'doc', icon: '👀' },
    ],
    edges: [
      { from: 'u', to: 'm', label: 'goal', step: 1, bend: 20 },
      { from: 'm', to: 't', label: 'search("…")', step: 2, bend: 20 },
      { from: 't', to: 'o', label: 'result', step: 3, bend: 20 },
      { from: 'o', to: 'm', label: 'decide next', step: 4 },
      { from: 'm', to: 'u', label: 'final answer', step: 5, bend: -60, dashed: true },
    ],
  },
  singleVsMulti: {
    w: 820, h: 410,
    zones: [{ x: 20, y: 20, w: 280, h: 370, label: 'One agent' }, { x: 320, y: 20, w: 480, h: 370, label: 'A multi-agent system', tone: 'good' }],
    nodes: [
      { id: 's', x: 160, y: 120, label: 'Generalist', sub: 'does everything', kind: 'agent' },
      { id: 'sd', x: 160, y: 290, label: 'One full desk', sub: 'context overflows', kind: 'doc', icon: '📚' },
      { id: 'l', x: 560, y: 90, label: 'Coordinator', sub: 'splits the goal', kind: 'lead' },
      { id: 'a', x: 405, y: 210, w: 130, label: 'Researcher', kind: 'agent', icon: '🔎' },
      { id: 'b', x: 560, y: 330, w: 130, label: 'Writer', kind: 'agent', icon: '✍️' },
      { id: 'c', x: 715, y: 210, w: 130, label: 'Reviewer', kind: 'judge' },
    ],
    edges: [
      { from: 's', to: 'sd', label: 'reads it all', step: 1 },
      { from: 'l', to: 'a', label: 'find facts', step: 2 },
      { from: 'a', to: 'b', label: 'short notes', step: 3 },
      { from: 'b', to: 'c', label: 'draft', step: 4 },
      { from: 'c', to: 'l', label: 'approved', step: 5, bend: 40 },
    ],
  },
};

/* ------------------------------------------------------------------ */
/* Chapters. Plain HTML strings — rendered inside styled "chapter" pages. */
window.AP_CHAPTERS = {
  basics: {
    title: 'What is a multi-agent system?',
    kicker: 'Level 0 · Foundations',
    lead: 'Before 36 patterns, five ideas. Read this page once and everything after it will feel familiar.',
    sections: [
      { id: 'agent', nav: 'AI agent', title: '1. First, what is an AI agent?', html: `
        <p>A normal chatbot answers once and stops. An <b>AI agent</b> is a large language model (LLM) running in a <b>loop</b>: it thinks about a goal, uses a <b>tool</b> (search the web, run code, read a file, call an API), looks at what happened, and decides what to do next — again and again until the job is done.</p>
        <div class="callout tip"><b>Analogy:</b> a chatbot is a librarian who answers a question from memory. An agent is a librarian who walks to the shelves, opens books, phones a colleague and comes back with a checked answer.</div>
        <div class="diagram-slot" data-diagram="agentLoop" data-steps="You hand the agent a goal.|The model thinks and picks a tool to use.|The tool runs and returns a result.|The agent reads the result and decides the next step — the loop repeats.|When it is satisfied, it returns the final answer."></div>` },
      { id: 'mas', nav: 'Multi-agent system', title: '2. So what is a multi-agent system?', html: `
        <p>A <b>multi-agent system (MAS)</b> is a group of agents that work together on one goal. Each agent has its <b>own instructions, its own tools and — crucially — its own context window</b> (the “desk” of text it can see at once). They pass work, messages or notes between each other.</p>
        <div class="callout"><b>Analogy:</b> a restaurant kitchen. One person <i>can</i> cook a whole dinner, but a kitchen brigade — a head chef, a grill cook, a pastry chef, a dishwasher — serves 200 guests in parallel, and each cook only needs to know their own station.</div>
        <div class="diagram-slot" data-diagram="singleVsMulti" data-steps="One generalist agent has to read everything itself — its desk overflows and quality drops.|In a multi-agent system, a coordinator splits the goal and hands a focused job to a researcher.|The researcher passes on short notes — not everything it read.|A writer turns the notes into a draft.|A separate reviewer, with a fresh desk, checks the draft before it goes back."></div>
        <p>A <b>multi-agent application</b> is simply a product built this way — a coding assistant that spawns helpers, a customer-support desk with specialist agents, a research tool that reads 50 sources in parallel.</p>` },
      { id: 'why', nav: 'Why more agents?', title: '3. Why not just use one agent?', html: `
        <p>Every major AI lab gives the same advice: <b>start with one good agent and good tools.</b> Add more agents only when you hit one of four real ceilings:</p>
        <div class="grid4">
          <div class="mini-card"><span>📚</span><b>Context overflow</b><p>One agent has to read so much that its desk gets cluttered and its reasoning gets worse (“context rot”).</p></div>
          <div class="mini-card"><span>⚡</span><b>Speed</b><p>The work has independent parts that could run at the same time — five competitors, ten modules.</p></div>
          <div class="mini-card"><span>🔍</span><b>Honest checking</b><p>The author of a piece of work is biased toward it. A reviewer with a fresh desk catches far more mistakes.</p></div>
          <div class="mini-card"><span>🔐</span><b>Safety & specialisation</b><p>Different steps need different permissions or models — reading untrusted email vs. issuing refunds.</p></div>
        </div>` },
      { id: 'blocks', nav: 'Building blocks', title: '4. The building blocks you will see everywhere', html: `
        <div class="glossary-cards">
          <div><b>🤖 Agent</b><p>An LLM in a loop with instructions and tools.</p></div>
          <div><b>🛠️ Tool</b><p>Something an agent can call: search, code runner, database, API — or even another agent.</p></div>
          <div><b>🗂️ Context window</b><p>The agent's desk: everything it can “see” right now. Finite. Most patterns are really about <i>who gets what on their desk</i>.</p></div>
          <div><b>🗄️ Shared state / memory</b><p>Where facts live between turns: a JSON object, a database, a Git repo, a whiteboard.</p></div>
          <div><b>✉️ Messages & protocols</b><p>How agents talk: function calls, chat, an event bus, or standards like MCP and A2A.</p></div>
          <div><b>🛤️ Workflow vs. agent</b><p>A <i>workflow</i> follows a path you wrote in code. An <i>agent</i> decides the path itself. Great systems mix both.</p></div>
          <div><b>🧑‍💼 Human</b><p>People who approve, correct or take over when the agents should not decide alone.</p></div>
          <div><b>⚖️ Evaluator</b><p>A test, a rule or a judge model that decides whether the output is actually good.</p></div>
        </div>
        <div class="callout"><b>Workflow or multi-agent system?</b> A system is <i>multi-agent</i> when two or more agents, each with its own instructions and context, decide things and work together. A fixed chain of LLM calls, a model cascade or an approval step is a <i>workflow pattern</i> — it can wrap even a single agent. This guide covers both, because real multi-agent systems are built out of workflow patterns.</div>` },
      { id: 'questions', nav: '4 key questions', title: '5. The four questions every pattern answers', html: `
        <p>Every one of the 36 patterns is just a different answer to four questions. Each pattern page is organised around them:</p>
        <ol class="big-list">
          <li><b>Control — who decides what happens next?</b> Your code, a boss agent, the agents themselves, or a human?</li>
          <li><b>Context — who sees what?</b> Does everyone read everything, or only short summaries and notes?</li>
          <li><b>Communication — how do they talk?</b> Direct calls, a chat room, a shared board, events, a protocol?</li>
          <li><b>Evaluation — how do we know it worked?</b> Tests, judges, votes, benchmarks, humans?</li>
        </ol>` },
      { id: 'proscons', nav: 'Trade-offs', title: '6. The honest trade-off', html: `
        <div class="two-col">
          <div class="pro-card"><h4>✅ What you gain</h4><ul>
            <li><b>Parallel speed</b> — independent work finishes at the same time.</li>
            <li><b>Cleaner desks</b> — each agent focuses on one job with less noise.</li>
            <li><b>Better quality</b> — independent checkers, debaters and judges catch errors.</li>
            <li><b>Specialisation</b> — the right model, prompt and tools per job.</li>
            <li><b>Safety boundaries</b> — risky permissions live in one guarded agent.</li>
            <li><b>Scale</b> — research shows teams of up to 1,024 agents still improving on hard coding tasks.</li></ul></div>
          <div class="con-card"><h4>⚠️ What you pay</h4><ul>
            <li><b>Tokens & money</b> — Anthropic reports its multi-agent research system used ~15× the tokens of a chat.</li>
            <li><b>Coordination overhead</b> — agents can talk past each other, repeat work or loop forever.</li>
            <li><b>Error amplification</b> — unchecked agents can multiply each other's mistakes (Google measured 17.2× more errors for independent agents than a single agent).</li>
            <li><b>Harder debugging</b> — a bug may live <i>between</i> agents, not inside one.</li>
            <li><b>Bigger attack surface</b> — one injected instruction can travel through the whole team.</li>
            <li><b>Sequential tasks can get worse</b> — when every step depends on the previous one, splitting can hurt (−39% to −70% on one planning benchmark).</li></ul></div>
        </div>
        <div class="callout tip">Ready? The patterns go from simple to complex. Start with <a href="#/p/sequential-pipeline">#1 Sequential Pipeline</a>, or browse the <a href="#/patterns">map of all 36</a>.</div>` },
    ],
  },

  choose: {
    title: 'Golden rules & how to choose',
    kicker: 'After the 36 patterns',
    lead: 'The rules experienced builders keep coming back to — and an interactive guide to pick a pattern.',
    sections: [
      { id: 'golden', nav: 'Golden rules', title: 'The 10 golden rules', html: `
        <div class="rules">
          <div class="rule"><span>1</span><div><b>Start with one agent.</b> One well-prompted agent with good tools beats a badly coordinated team almost every time.</div></div>
          <div class="rule"><span>2</span><div><b>Split for a reason.</b> Only add agents for context overflow, parallel speed, independent checking, or security boundaries.</div></div>
          <div class="rule"><span>3</span><div><b>Prefer workflows over free-form agents</b> when you already know the steps. Predictable beats clever.</div></div>
          <div class="rule"><span>4</span><div><b>Design the desks.</b> Decide exactly what each agent sees. Pass short summaries and typed notes, not raw transcripts.</div></div>
          <div class="rule"><span>5</span><div><b>Never let the author grade itself.</b> Use a fresh-context reviewer, tests or a judge.</div></div>
          <div class="rule"><span>6</span><div><b>Always have a stop condition.</b> Max turns, budgets, timeouts — and an escape hatch for stuck gates.</div></div>
          <div class="rule"><span>7</span><div><b>Keep untrusted data away from powerful tools.</b> Quarantine it, validate it, and gate risky actions.</div></div>
          <div class="rule"><span>8</span><div><b>Make work recoverable.</b> Version control, checkpoints and undo steps for everything agents change.</div></div>
          <div class="rule"><span>9</span><div><b>Put humans where mistakes are expensive</b> — and make escalation easy, not shameful.</div></div>
          <div class="rule"><span>10</span><div><b>Measure, don't guess.</b> Compare against a single-agent baseline at the same budget. Track cost, latency and quality together.</div></div>
        </div>` },
      { id: 'when', nav: 'When to use', title: 'When to go multi-agent — and when not to', html: `
        <div class="two-col">
          <div class="pro-card"><h4>👍 Go multi-agent when…</h4><ul>
            <li>The task is <b>broad and parallel</b>: many sources, many modules, many angles.</li>
            <li>One agent's context <b>keeps overflowing</b> and quality drops in long runs.</li>
            <li>Quality matters enough to pay for <b>independent review</b>.</li>
            <li>Steps need <b>different permissions</b>, tools or models.</li>
            <li>The value of the result is <b>higher than the extra token cost</b>.</li></ul></div>
          <div class="con-card"><h4>👎 Stay single-agent when…</h4><ul>
            <li>The task is <b>short or strictly sequential</b> — each step needs the previous one.</li>
            <li>All the context <b>fits comfortably on one desk</b>.</li>
            <li>A <b>simple workflow</b> (prompt chain, router) already works.</li>
            <li>You <b>can't yet measure</b> whether it works — build the evaluation first.</li>
            <li>Latency or cost budgets are <b>tight</b>.</li></ul></div>
        </div>` },
      { id: 'wizard', nav: 'Pick a pattern', title: 'Interactive: which pattern fits my problem?', html: `<div id="wizard"></div>` },
      { id: 'matrix', nav: 'Compare', title: 'Quick comparison of the core patterns', html: `
        <div class="table-wrap"><table class="matrix">
          <thead><tr><th>Pattern</th><th>Who's in control</th><th>Speed</th><th>Token cost</th><th>Best for</th><th>Biggest risk</th></tr></thead>
          <tbody>
            <tr><td><a href="#/p/sequential-pipeline">#1 Sequential Pipeline</a></td><td>Your code</td><td>●●○</td><td>Low</td><td>Predictable multi-step transforms</td><td>Errors cascade step to step</td></tr>
            <tr><td><a href="#/p/router-triage">#2 Router / Triage</a></td><td>A classifier</td><td>●●●</td><td>Very low</td><td>Sending requests to the right specialist</td><td>Wrong route, no recovery</td></tr>
            <tr><td><a href="#/p/fan-out-fan-in">#3 Fan-Out / Fan-In</a></td><td>Your code</td><td>●●●</td><td>Medium</td><td>Independent research or reviews</td><td>Merging conflicting outputs</td></tr>
            <tr><td><a href="#/p/orchestrator-worker">#6 Orchestrator–Worker</a></td><td>A boss agent</td><td>●●○</td><td>Med–high</td><td>Dynamic tasks needing oversight</td><td>Boss becomes the bottleneck</td></tr>
            <tr><td><a href="#/p/handoff-swarm">#10 Handoff / Swarm</a></td><td>Whoever holds the baton</td><td>●●●</td><td>Low–med</td><td>Conversations that switch topics</td><td>Ping-pong between agents</td></tr>
            <tr><td><a href="#/p/group-chat">#11 Group Chat</a></td><td>A chat manager</td><td>●○○</td><td>Very high</td><td>Small brainstorming teams</td><td>Token bloat, polite loops</td></tr>
            <tr><td><a href="#/p/blackboard">#12 Blackboard</a></td><td>Nobody — the board</td><td>●●● async</td><td>Scales well</td><td>10–1,000+ peers on one artifact</td><td>Wrong notes spreading</td></tr>
            <tr><td><a href="#/p/event-pub-sub">#13 Event Pub/Sub</a></td><td>Events</td><td>●●● async</td><td>Low–med</td><td>Always-on, real-time systems</td><td>Hidden loops, hard tracing</td></tr>
            <tr><td><a href="#/p/generator-critic">#17 Generator–Critic</a></td><td>A loop</td><td>●●○</td><td>Medium</td><td>Code, SQL, writing that can be checked</td><td>Flattering or nit-picking critic</td></tr>
            <tr><td><a href="#/p/multi-agent-debate">#18–20 Debate / Vote / MoA</a></td><td>Many minds</td><td>●○○</td><td>High</td><td>High-stakes answers</td><td>Groupthink, shared blind spots</td></tr>
          </tbody></table></div>` },
    ],
  },

  protocols: {
    title: 'How agents talk: communication & protocols',
    kicker: 'Cross-cutting',
    lead: 'Every pattern needs a way for agents to pass work, messages and context. Here is the whole map — from a simple function call to open standards.',
    sections: [
      { id: 'ladder', nav: '6 ways to talk', title: 'The six ways agents communicate (simplest first)', html: `
        <div class="ladder">
          <div class="rung"><span>1</span><div><b>Direct function / tool calls</b><p>One agent calls another like a function and waits for the answer (“agents-as-tools”). Simple, synchronous, easy to trace. Used by orchestrators and pipelines.</p></div></div>
          <div class="rung"><span>2</span><div><b>Shared state object</b><p>A single JSON/dict “state” passed along a graph; each agent reads it and writes its part. LangGraph's core idea.</p></div></div>
          <div class="rung"><span>3</span><div><b>Conversation / chat messages</b><p>Agents post natural-language messages into a shared thread or direct messages. Flexible but token-hungry. Group chats, handoffs.</p></div></div>
          <div class="rung"><span>4</span><div><b>Message bus / events (pub-sub)</b><p>Agents publish events to topics (Kafka, Redis, cloud queues) and subscribe to the ones they care about. Decoupled and asynchronous.</p></div></div>
          <div class="rung"><span>5</span><div><b>Shared store or environment</b><p>Coordination through something everybody can read and write — a blackboard, a database, a Git repo, files. No direct talk needed (stigmergy).</p></div></div>
          <div class="rung"><span>6</span><div><b>Open standard protocols</b><p>Standards that let agents and tools from different vendors interoperate: MCP, A2A, ACP and AG-UI — below.</p></div></div>
        </div>` },
      { id: 'standards', nav: 'Open standards', title: 'The open standards, explained simply', html: `
        <div class="proto-grid">
          <div class="proto"><div class="proto-tag">Agent ↔ Tools</div><h4>MCP — Model Context Protocol</h4><p>Introduced by Anthropic (Nov 2024), now governed by the Linux Foundation's Agentic AI Foundation. A universal “USB-C port” that connects <b>one agent to its tools and data</b> (files, databases, APIs) through MCP servers. Vertical: agent → tools.</p><a href="https://modelcontextprotocol.io" target="_blank" rel="noopener">modelcontextprotocol.io ↗</a></div>
          <div class="proto"><div class="proto-tag">Agent ↔ Agent</div><h4>A2A — Agent2Agent Protocol</h4><p>Introduced by Google (Apr 2025), donated to the Linux Foundation. Lets <b>independent agents, built by different teams or companies, find each other</b> (via “Agent Cards”), hand over tasks and stream progress over HTTP, JSON-RPC and SSE. Horizontal: agent → agent. IBM's earlier “Agent Communication Protocol” merged into A2A in 2025.</p><a href="https://a2a-protocol.org" target="_blank" rel="noopener">a2a-protocol.org ↗</a></div>
          <div class="proto"><div class="proto-tag">Editor/Runtime ↔ Agent</div><h4>ACP — Agent Client Protocol</h4><p>Created by Zed Industries (2025). A standard way for an <b>editor or outer harness to drive a coding agent</b> (Claude Code, Codex, Gemini CLI…) — start sessions, send prompts, stream turns. Used by Microsoft Agensh to run 4 different agent tools behind one interface.</p><a href="https://agentclientprotocol.com" target="_blank" rel="noopener">agentclientprotocol.com ↗</a></div>
          <div class="proto"><div class="proto-tag">Agent ↔ User interface</div><h4>AG-UI — Agent-User Interaction</h4><p>From CopilotKit (2025). An event protocol for streaming an agent's progress, tool calls and state into a front-end app — so humans can watch and steer.</p><a href="https://docs.ag-ui.com" target="_blank" rel="noopener">docs.ag-ui.com ↗</a></div>
        </div>
        <div class="callout">They don't compete — they connect different things. A real system often uses several: <b>MCP</b> for tools, <b>A2A</b> to call a partner's agent, <b>ACP</b> inside the harness, <b>AG-UI</b> to show it to the user. Classic multi-agent research had its own standards too — <b>KQML</b> and <b>FIPA-ACL</b> (1990s) defined “performatives” like <i>request</i>, <i>inform</i> and <i>propose</i> that still inspire today's designs.</div>` },
      { id: 'per-pattern', nav: 'Per pattern', title: 'What each of the 36 patterns uses', html: `<div id="protocolTable"></div>` },
    ],
  },

  failures: {
    title: 'Why multi-agent systems fail',
    kicker: 'Learn from others\' mistakes',
    lead: 'Multi-agent systems fail in ways single agents don\'t. Research has now measured exactly how — and the fixes are surprisingly practical.',
    sections: [
      { id: 'research', nav: 'Research', title: 'What the research measured', html: `
        <div class="stat-cards">
          <div class="stat"><b>41–86.7%</b><span>failure rates across 7 popular open-source multi-agent frameworks</span><small>MAST, Cemri et al. 2025 · <a href="https://arxiv.org/abs/2503.13657" target="_blank" rel="noopener">arXiv ↗</a></small></div>
          <div class="stat"><b>14</b><span>distinct failure modes, in 3 root-cause groups</span><small>MAST taxonomy</small></div>
          <div class="stat"><b>17.2×</b><span>more trace-level errors for independent agents (no checking) than a single agent; centralized coordination: 4.4×</span><small>Kim et al., Google 2025 · <a href="https://arxiv.org/abs/2512.08296" target="_blank" rel="noopener">arXiv ↗</a></small></div>
          <div class="stat"><b>−39…−70%</b><span>performance drop for multi-agent set-ups on PlanCraft, a sequential planning benchmark</span><small>Kim et al. 2025 · one benchmark, not a universal rule</small></div>
        </div>
        <h4>The three root causes (MAST)</h4>
        <div class="bars">
          <div class="bar-row"><span>System design issues</span><div class="bar"><i style="--v:44%"></i></div><em>~44%</em></div>
          <div class="bar-row"><span>Inter-agent misalignment</span><div class="bar"><i style="--v:32%"></i></div><em>~32%</em></div>
          <div class="bar-row"><span>Task verification failures</span><div class="bar"><i style="--v:24%"></i></div><em>~24%</em></div>
        </div>
        <p class="muted">Design issues: repeating finished steps, unclear stop conditions, agents ignoring their role. Misalignment: derailing, not asking for clarification, ignoring a peer's message, saying one thing and doing another. Verification: declaring “done!” without checking.</p>` },
      { id: 'gallery', nav: 'Failure gallery', title: 'The failure gallery', html: `
        <div class="fail-grid">
          <div class="fail"><span>🔁</span><b>Infinite loops & ping-pong</b><p>Two agents hand work back and forth, or a critic is never satisfied.</p><em>Fix: max turns, budgets, clear exit criteria.</em></div>
          <div class="fail"><span>🍲</span><b>Context soup</b><p>Raw 50,000-token tool outputs get passed along until every desk is cluttered.</p><em>Fix: summaries, typed notes, context isolation.</em></div>
          <div class="fail"><span>🙇</span><b>Sycophancy & groupthink</b><p>Agents politely agree with a confident but wrong peer.</p><em>Fix: independent first drafts, diverse models, devil's advocate.</em></div>
          <div class="fail"><span>✅</span><b>Self-grading</b><p>“Are you sure?” — “Yes!” The author approves its own broken work.</p><em>Fix: fresh-context reviewers, real tests.</em></div>
          <div class="fail"><span>📈</span><b>Error amplification</b><p>One agent's mistake becomes the next agent's “fact”.</p><em>Fix: verify at every handoff.</em></div>
          <div class="fail"><span>💸</span><b>Cost explosion</b><p>Every extra agent and message burns tokens — quietly.</p><em>Fix: token budgets, cascades, smaller teams.</em></div>
          <div class="fail"><span>🧨</span><b>Prompt injection spreading</b><p>A malicious instruction in one web page travels from agent to agent.</p><em>Fix: quarantine untrusted data, gate risky tools.</em></div>
          <div class="fail"><span>🧩</span><b>Semantic merge conflicts</b><p>Two agents' changes merge cleanly but break each other. In one Agensh run the PHP score climbed to ~29% then fell to 12% by the end.</p><em>Fix: CI gates on main, testers.</em></div>
          <div class="fail"><span>👻</span><b>Duplicate work</b><p>Several agents silently build the same thing.</p><em>Fix: claims on a shared board, direct messages.</em></div>
        </div>` },
      { id: 'anti', nav: 'Anti-patterns', title: '7 beginner anti-patterns', html: `
        <div class="table-wrap"><table class="matrix">
          <thead><tr><th>Anti-pattern</th><th>What goes wrong</th><th>Fix with</th></tr></thead>
          <tbody>
            <tr><td><b>Multi-agent everywhere</b></td><td>A 2-step job split into 5 agents is slower and loses state between handoffs.</td><td>One agent first; split only for a real ceiling.</td></tr>
            <tr><td><b>The chatty telephone game</b></td><td>8 agents in one chat burn tokens and fill every desk with politeness.</td><td><a href="#/p/blackboard">Blackboard</a>, <a href="#/p/context-isolation">Context Isolation</a>, <a href="#/p/sop-assembly-line">SOP artifacts</a></td></tr>
            <tr><td><b>Shared context soup</b></td><td>Huge raw outputs dumped into shared state.</td><td>Typed gists + on-demand detail; compressed summaries.</td></tr>
            <tr><td><b>The self-grading builder</b></td><td>The same context that wrote the work approves it.</td><td><a href="#/p/generator-critic">Generator–Critic</a>, <a href="#/p/red-blue-team">Red/Blue</a>, <a href="#/p/racing-judge">Independent testers</a></td></tr>
            <tr><td><b>No stop condition</b></td><td>Infinite critic loops or a stuck gate freezes everyone.</td><td>Max turns, budgets, timed escape hatches.</td></tr>
            <tr><td><b>Blind trust in untrusted data</b></td><td>One agent reads web pages <i>and</i> can send email.</td><td><a href="#/p/dual-llm">Dual LLM</a>, <a href="#/p/plan-and-execute">Plan-then-Execute</a>, <a href="#/p/approval-gate">Approval Gate</a></td></tr>
            <tr><td><b>Unchecked concurrent writes</b></td><td>Ten agents edit the same files with no versioning.</td><td><a href="#/p/isolated-worktrees">Worktrees</a> + <a href="#/p/guardrail-gate">CI gate</a>, <a href="#/p/saga-rollback">Saga</a></td></tr>
          </tbody></table></div>` },
      { id: 'evaluate', nav: 'Evaluation', title: 'How multi-agent systems are evaluated overall', html: `
        <p>Every pattern page has its own short “How it's evaluated” box. Across all of them, the same ideas recur:</p>
        <ul class="check-list">
          <li><b>Compare against a single-agent baseline at the same budget</b> (tokens, money or agent-hours) — otherwise you are only measuring “more compute”.</li>
          <li><b>Measure quality, cost and latency together</b> — a Pareto frontier shows which set-up is best for each budget.</li>
          <li><b>Use task benchmarks</b>: <a href="https://www.swebench.com" target="_blank" rel="noopener">SWE-bench</a> (coding), <a href="https://arxiv.org/abs/2311.12983" target="_blank" rel="noopener">GAIA</a> (assistant tasks), <a href="https://arxiv.org/abs/2406.12045" target="_blank" rel="noopener">τ-bench</a> (tool + user conversations), <a href="https://arxiv.org/abs/2503.01935" target="_blank" rel="noopener">MultiAgentBench</a> (collaboration & competition), <a href="https://arxiv.org/abs/2308.03688" target="_blank" rel="noopener">AgentBench</a>.</li>
          <li><b>Read the traces</b>: classify failures with a taxonomy like <a href="https://arxiv.org/abs/2503.13657" target="_blank" rel="noopener">MAST</a>, often with an LLM-as-a-judge.</li>
          <li><b>Ablate</b>: switch one mechanism off (the board, the critic, the router) and see if results drop — that proves the mechanism matters.</li>
        </ul>` },
    ],
  },
};

window.AP_GLOSSARY = [
  ['Agent', 'An LLM running in a loop with instructions and tools; it plans, acts, observes and decides the next step.'],
  ['Multi-agent system (MAS)', 'Several agents, each with its own context, working together toward one goal.'],
  ['Context window', 'The finite text an LLM can see at once — its “desk”.'],
  ['Context rot', 'Quality dropping as the context fills with long, noisy or stale text.'],
  ['Context isolation', 'Giving each helper agent its own private desk so its messy work does not clutter others.'],
  ['Orchestrator / supervisor', 'A boss agent that plans, delegates to workers and merges their results.'],
  ['Handoff', 'Passing control of a live conversation from one agent to another.'],
  ['Blackboard', 'A shared board where peers read and write short structured notes instead of talking directly.'],
  ['Stigmergy', 'Coordinating indirectly through traces left in a shared environment, like ant trails or lock files.'],
  ['Pub/sub', 'Publish–subscribe: agents publish events to topics; any agent subscribed to a topic receives them.'],
  ['Tool call', 'An agent asking the system to run a function (search, code, API) and give back the result.'],
  ['MCP', 'Model Context Protocol — the open standard connecting an agent to tools and data.'],
  ['A2A', 'Agent2Agent protocol — the open standard for agents from different systems to discover and task each other.'],
  ['ACP', 'Agent Client Protocol — a standard for editors/harnesses to drive coding agents.'],
  ['LLM-as-a-judge', 'Using a model to grade or compare outputs according to a rubric.'],
  ['Best-of-N', 'Generating N answers and picking the best with a judge or test.'],
  ['Sycophancy', 'A model agreeing with a user or peer even when they are wrong.'],
  ['Prompt injection', 'Malicious instructions hidden in data (email, web page) trying to hijack an agent.'],
  ['Guardrail', 'An automatic check that blocks unsafe or invalid inputs, outputs or actions.'],
  ['Saga / compensating action', 'An “undo” step registered for each action so a failed workflow can roll back.'],
  ['HITL / HOTL', 'Human-in-the-loop (a person approves before action) vs. human-on-the-loop (a person watches and steps in).'],
  ['Semantic merge conflict', 'Two changes that merge cleanly in Git but break each other at runtime.'],
  ['Ablation', 'Turning one part of a system off to measure how much it really contributes.'],
  ['Pareto frontier', 'The set of options where you cannot get better quality without paying more (or vice versa).'],
  ['Baseline', 'The simple thing you compare against — usually one agent with the same budget.'],
  ['Token', 'A chunk of text (≈ ¾ of a word) — the unit LLM cost and context are measured in.'],
];

window.AP_REFERENCES = [
  ['Anthropic — Building Effective Agents (2024)', 'https://www.anthropic.com/engineering/building-effective-agents'],
  ['Anthropic — How we built our multi-agent research system (2025)', 'https://www.anthropic.com/engineering/multi-agent-research-system'],
  ['Anthropic — Effective context engineering for AI agents (2025)', 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents'],
  ['OpenAI — A practical guide to building agents', 'https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf'],
  ['OpenAI Agents SDK — multi-agent orchestration', 'https://openai.github.io/openai-agents-python/multi_agent/'],
  ['Microsoft — AI agent orchestration patterns (Azure Architecture Center)', 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns'],
  ['Google — Multi-agent systems in ADK', 'https://google.github.io/adk-docs/agents/multi-agents/'],
  ['LangGraph — Multi-agent concepts', 'https://langchain-ai.github.io/langgraph/concepts/multi_agent/'],
  ['Cemri et al. — Why Do Multi-Agent LLM Systems Fail? (MAST)', 'https://arxiv.org/abs/2503.13657'],
  ['Kim et al. — Towards a Science of Scaling Agent Systems', 'https://arxiv.org/abs/2512.08296'],
  ['Beurer-Kellner et al. — Design Patterns for Securing LLM Agents against Prompt Injections', 'https://arxiv.org/abs/2506.08837'],
  ['Liu et al. — Agent Design Pattern Catalogue', 'https://arxiv.org/abs/2405.10467'],
  ['Zhan et al. — Agensh: Scaling Organizational Intelligence to 1,024 Agents', 'https://arxiv.org/abs/2609.26781'],
  ['Model Context Protocol', 'https://modelcontextprotocol.io'],
  ['Agent2Agent (A2A) Protocol', 'https://a2a-protocol.org'],
];

/* Decision wizard: a small tree. Leaves list pattern ids. */
window.AP_WIZARD = {
  q: 'Can ONE well-prompted agent with good tools do this reliably?',
  options: [
    { label: 'Yes, probably', leaf: { title: 'Use a single agent', text: 'Keep it simple. Add guardrails and tests. Come back when you hit a real ceiling.', ids: ['guardrail-gate'] } },
    { label: 'No', next: {
      q: 'What is the main problem?',
      options: [
        { label: 'The steps are known and fixed', next: { q: 'Which describes it best?', options: [
          { label: 'A strict chain of transformations', leaf: { title: 'A fixed workflow', ids: ['sequential-pipeline', 'sop-assembly-line'] } },
          { label: 'Different kinds of requests', leaf: { title: 'Route it', ids: ['router-triage', 'model-cascade'] } },
          { label: 'Independent chunks', leaf: { title: 'Run in parallel', ids: ['fan-out-fan-in'] } },
          { label: 'Plan first, then execute safely', leaf: { title: 'Plan-and-execute', ids: ['plan-and-execute'] } },
        ] } },
        { label: 'The steps are unpredictable', next: { q: 'How many agents, and how should they coordinate?', options: [
          { label: 'A few specialists, one owner of the answer', leaf: { title: 'A coordinator', ids: ['orchestrator-worker', 'ledger-orchestrator'] } },
          { label: 'Many specialists in departments', leaf: { title: 'Hierarchy', ids: ['hierarchical-teams'] } },
          { label: 'One conversation that switches topics', leaf: { title: 'Pass the baton', ids: ['handoff-swarm'] } },
          { label: 'Many peers on one big artifact', leaf: { title: 'No boss — shared state', ids: ['blackboard', 'isolated-worktrees', 'stigmergy'] } },
          { label: 'Always-on, reacting to events', leaf: { title: 'Event-driven', ids: ['event-pub-sub'] } },
        ] } },
        { label: 'Quality / accuracy is not good enough', next: { q: 'What kind of output?', options: [
          { label: 'Checkable (code, SQL, format)', leaf: { title: 'Critique and test', ids: ['generator-critic', 'racing-judge'] } },
          { label: 'A choice or classification', leaf: { title: 'Ask several and vote', ids: ['voting-consensus'] } },
          { label: 'Open-ended reasoning or synthesis', leaf: { title: 'Several minds', ids: ['multi-agent-debate', 'mixture-of-agents'] } },
          { label: 'Security or robustness', leaf: { title: 'Attack it first', ids: ['red-blue-team'] } },
        ] } },
        { label: 'Context overflows / long runs drift', leaf: { title: 'Manage context and memory', ids: ['context-isolation', 'shared-scratchpad', 'generation-reset'] } },
        { label: 'It touches untrusted data or risky actions', leaf: { title: 'Safety first', ids: ['dual-llm', 'guardrail-gate', 'approval-gate', 'saga-rollback'] } },
        { label: 'It costs too much', leaf: { title: 'Spend smarter', ids: ['model-cascade', 'dynamic-team-sizing', 'dynamic-pruning'] } },
      ] } },
  ],
};
