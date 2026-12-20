/* SAMPLE — the reference example of one pattern entry. Not loaded by the site.
   Pattern data files (patterns-1.js … patterns-4.js) must follow exactly this shape:

   window.AP_PATTERNS = (window.AP_PATTERNS || []).concat([ {...}, {...} ]);
*/
window.AP_PATTERNS = (window.AP_PATTERNS || []).concat([
{
  id: 'blackboard',                 // url slug, kebab-case, unique
  n: 12,                            // pattern number 1..36
  family: 3,                        // family number 1..8 (see content.js AP_FAMILIES)
  name: 'Blackboard / Shared Context Board',
  aka: ['Shared whiteboard', 'Shared context', 'Stigmergic board'],
  level: 3,                         // 1 = beginner, 2 = intermediate, 3 = advanced
  emoji: '📋',
  analogy: 'A giant office whiteboard: nobody reports to a boss — everyone glances at the board to see what is claimed, what failed and what is proven, then sticks up short notes of their own.',
  summary: 'Equal peer agents coordinate without a manager by reading and writing short, typed notes on a shared, persistent board. The board — not a boss — is what keeps everyone in sync.',

  // Diagram: viewBox w x h. Nodes are centred at (x,y), default 150x58 (override w/h).
  // kinds: user agent lead store tool judge guard human model event doc   (icon optional emoji override)
  // edges: from,to,label(short!),step(1..N, matches steps[] order),dashed,both,bend(px curvature, +/-)
  // Keep labels <= 18 chars, nodes inside the box with 20px margin, no overlapping nodes.
  diagram: {
    w: 820, h: 420,
    zones: [{ x: 230, y: 290, w: 360, h: 110, label: 'Shared, append-only board' }],
    nodes: [
      { id: 'w1', x: 110, y: 80,  label: 'Worker 1', sub: 'lexer', kind: 'agent' },
      { id: 'w2', x: 410, y: 80,  label: 'Worker 2', sub: 'parser', kind: 'agent' },
      { id: 'w3', x: 710, y: 80,  label: 'Worker 3', sub: 'just joined', kind: 'agent' },
      { id: 'b',  x: 410, y: 350, w: 300, h: 64, label: 'Board', sub: 'CLAIM · FACT · FAIL · PATCH', kind: 'store', icon: '📋' },
    ],
    edges: [
      { from: 'w1', to: 'b', label: 'CLAIM lexer', step: 1, bend: -30 },
      { from: 'w2', to: 'b', label: 'FAIL regex hangs', step: 2 },
      { from: 'b', to: 'w3', label: 'unread notes', step: 3, bend: -30 },
      { from: 'w3', to: 'b', label: 'CLAIM codegen', step: 4, bend: 30, dashed: true },
      { from: 'w1', to: 'w2', label: 'DM if overlap', dashed: true, both: true },
    ],
  },

  // One sentence per step; steps[i] is narrated while diagram edges with step === i+1 glow.
  steps: [
    'Worker 1 announces what it is taking with a short CLAIM note, so nobody else starts the same thing.',
    'Worker 2 tries a regex approach, finds it hangs, and posts a FAIL note — a dead end nobody else needs to repeat.',
    'Worker 3 joins late. Before acting, it is shown only the notes it has not read yet — a compact summary, not a chat transcript.',
    'Worker 3 picks an unclaimed area (code generation), posts its own CLAIM, and starts working.',
  ],

  example: {
    title: '32 coding agents rebuilding a compiler',
    scenario: 'A team of 32 AI coders must rebuild a compiler from scratch with no manager. They share a Git repo and one board.',
    timeline: [
      { t: '00:05', text: 'Worker 1 posts CLAIM: “lexer”. Worker 2 posts CLAIM: “parser”.' },
      { t: '00:40', text: 'Worker 2 posts FAIL: “recursive-descent overflows the stack on deep nesting — do not retry”.' },
      { t: '00:41', text: 'The other 30 workers see that FAIL in their next turn and skip that approach entirely.' },
      { t: '01:10', text: 'Worker 1 merges its lexer and posts PATCH_SUMMARY: files=lexer.c | idea=table scanner | evidence=24 tests passed.' },
    ],
  },

  context: {
    style: 'Shared, structured, pull-based broadcast',    // short chip label
    how: 'Nobody reads anyone else\'s full conversation. Each agent keeps a private context window; what crosses between agents is only short typed notes on the board. Each agent has a reading bookmark (cursor), so at the start of every turn it receives just the notes it has not seen yet. Long details sit behind an ID and are opened only on demand.',
    desks: [   // "what is on each agent's desk" — 2–4 entries, 2–5 short items each
      { agent: 'Worker 3 (just joined)', items: ['Task brief (issue #1)', '3 unread CLAIMs', '1 FAIL: regex hangs', 'Its own scratch work'] },
      { agent: 'Worker 1', items: ['Its own lexer code', '2 new notes since last turn', 'Nothing from Worker 3\'s private reasoning'] },
    ],
    sample: '[worker2/FAIL +40m] recursive descent overflows stack on deep nesting — do not retry\n[worker1/CLAIM +5m]  lexer: tokens + error recovery\n[worker1/PATCH +70m] files=lexer.c | idea=table scanner | evidence=24 passed',
  },

  use: [
    'Many agents (10 → 1,000+) work asynchronously on one big shared artifact such as a code repository or research base.',
    'You want no central bottleneck: any agent can join late and catch up from the board.',
    'Negative results (dead ends) are expensive and worth sharing.',
  ],
  avoid: [
    'A small, predictable job that a 3-step pipeline or a simple supervisor already handles.',
    'Work that is strictly sequential — peers would just wait on each other.',
  ],
  pitfalls: [
    { risk: 'Board pollution: a wrong FACT or a premature FAIL misleads the whole team.', fix: 'Require evidence on notes, reject placeholders like “tbd”, and tell agents to never post unverified guesses as facts.' },
    { risk: 'Context overflow as the board grows.', fix: 'Cap note length, show only unread notes, expire old CLAIMs, and keep details behind on-demand IDs.' },
    { risk: 'Two agents claim the same work at the same moment.', fix: 'Make collisions visible quickly and let the two settle it with a direct message.' },
  ],

  protocol: {
    mech: 'Shared data store (database / file) + tool calls',
    detail: 'Agents read and write the board through tools — in Agensh these are MCP tools (board_read, board_write, board_grep). Urgent messages travel by direct message; artifacts go through Git.',
  },

  // How the pattern's quality is evaluated. Keep `how` to 2–4 short sentences (renders as ≤ 5–6 lines).
  evaluation: {
    how: 'Compared against a single agent and against centralised set-ups at equal budgets on long, parallel tasks; measured by task success (e.g. hidden-test pass rate), time-to-quality, and token cost as team size grows.',
    methods: ['Scaling curves (1 → N agents)', 'Cost–performance Pareto frontier', 'Duplicate-work rate'],
    refs: [
      { name: 'Agensh paper (arXiv:2609.26781)', url: 'https://arxiv.org/abs/2609.26781' },
      { name: 'DeLM (arXiv:2606.10662)', url: 'https://arxiv.org/abs/2606.10662' },
    ],
  },

  // Real, publicly documented uses. type: 'framework' | 'product' | 'paper' | 'classic'. url must be real.
  seenIn: [
    { name: 'Microsoft Agensh', type: 'framework', detail: 'Up to 1,024 peer coding agents coordinate through a typed shared-context board, Git and chat — no orchestrator.', url: 'https://github.com/microsoft/agensh' },
    { name: 'DeLM', type: 'paper', detail: 'Decentralised LLM agents with a task queue and shared context.', url: 'https://arxiv.org/abs/2606.10662' },
    { name: 'Hearsay-II (1970s–80s)', type: 'classic', detail: 'The original blackboard architecture for speech understanding.', url: 'https://en.wikipedia.org/wiki/Blackboard_system' },
  ],

  related: ['stigmergy', 'event-pub-sub', 'tool-return-piggybacking', 'isolated-worktrees'],
},
]);
