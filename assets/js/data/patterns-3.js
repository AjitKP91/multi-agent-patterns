/* Patterns 19–27: Reasoning & Collective Intelligence (19–22), Dynamic & Self-Optimizing (23–25),
   Context, Memory & State (26–27). Shape follows _sample.js. */
window.AP_PATTERNS = (window.AP_PATTERNS || []).concat([

/* ───────────────────────────── 19 ───────────────────────────── */
{
  id: 'voting-consensus',
  n: 19,
  family: 4,
  name: 'Voting & Consensus (Majority / Weighted / Quorum)',
  aka: ['Ensemble voting', 'Self-consistency', 'Majority vote', 'Quorum decision'],
  level: 1,
  emoji: '🗳️',
  analogy: 'Asking three doctors for a diagnosis without letting them talk to each other: if two say “flu” and one says “cold”, you go with flu — and if all three disagree, you call in a specialist.',
  summary: 'Several agents answer the exact same question on their own, with no chatting in between. A simple tally then picks the answer most of them agree on, or sends the case to a human when agreement is too weak.',

  diagram: {
    w: 820, h: 420,
    zones: [{ x: 270, y: 25, w: 180, h: 370, label: 'No cross-talk' }],
    nodes: [
      { id: 'q',  x: 105, y: 210, label: 'Same question', sub: 'ticket #4471', kind: 'user' },
      { id: 'a1', x: 360, y: 80,  label: 'Voter A', sub: 'model A', kind: 'agent' },
      { id: 'a2', x: 360, y: 210, label: 'Voter B', sub: 'model B', kind: 'agent' },
      { id: 'a3', x: 360, y: 340, w: 170, label: 'Voter C', sub: 'model C · other prompt', kind: 'agent' },
      { id: 't',  x: 620, y: 210, w: 166, label: 'Tally', sub: 'majority · quorum 2/3', kind: 'judge', icon: '🗳️' },
      { id: 'ok', x: 620, y: 80,  label: 'Decision', sub: 'auto-applied', kind: 'doc' },
      { id: 'h',  x: 620, y: 340, w: 180, label: 'Human moderator', sub: 'only if no quorum', kind: 'human' },
    ],
    edges: [
      { from: 'q', to: 'a1', label: 'same prompt', step: 1, bend: -20 },
      { from: 'q', to: 'a2', step: 1 },
      { from: 'q', to: 'a3', step: 1, bend: 20 },
      { from: 'a1', to: 't', label: 'VIOLATION', step: 2 },
      { from: 'a2', to: 't', label: 'VIOLATION', step: 2 },
      { from: 'a3', to: 't', label: 'SAFE', step: 2 },
      { from: 't', to: 'ok', label: '2 of 3 agree', step: 3 },
      { from: 't', to: 'h', label: 'no quorum → human', step: 4, dashed: true },
    ],
  },

  steps: [
    'The very same ticket and question go to three independent voters — ideally different models or different prompts, so they do not share the same blind spots.',
    'Each voter answers alone and returns only a short, structured label (plus a confidence). Nobody sees anyone else’s answer.',
    'The tally counts the votes. Two of three say VIOLATION, which meets the 2-of-3 quorum, so the decision is applied automatically.',
    'If a voter abstains (“unsure”) or confidence is too low, no label reaches 2 confident votes — so the tally sends the case to a human instead of guessing.',
  ],

  example: {
    title: 'Three-model content moderation',
    scenario: 'A forum flags a post that might be harassment. Three different LLMs each classify it as SAFE or VIOLATION, with a short reason.',
    timeline: [
      { t: '0.0 s', text: 'The post is sent, unchanged, to Model A, Model B and Model C in parallel.' },
      { t: '1.8 s', text: 'A: VIOLATION (0.91). B: VIOLATION (0.84). C: SAFE (0.55).' },
      { t: '1.9 s', text: 'Tally: 2 of 3 votes VIOLATION → quorum met → the post is hidden automatically.' },
      { t: 'Later', text: 'A different post gets A: SAFE, B: VIOLATION, C: unsure. No quorum → it goes to the human review queue.' },
    ],
  },

  context: {
    style: 'Zero sharing, then a structured tally',
    how: 'Independence is the whole point. Each voter sees only the original task and its own instructions — never the other votes, so one confident voter cannot sway the rest. What leaves each voter is a tiny structured answer (a label, a number, a choice), not its reasoning. Only the tally function sees all the answers, and it is often plain code, not an LLM.',
    desks: [
      { agent: 'Voter A / B / C', items: ['The post text', 'The moderation policy', 'Its own instructions', 'Nothing from the other voters'] },
      { agent: 'Tally (code)', items: ['3 labels + confidences', 'Voter weights', 'The quorum rule (2 of 3)'] },
      { agent: 'Human moderator', items: ['The post', 'All 3 votes and reasons', 'Why it was escalated'] },
    ],
    sample: '{"voter":"A","label":"VIOLATION","confidence":0.91}\n{"voter":"B","label":"VIOLATION","confidence":0.84}\n{"voter":"C","label":"SAFE","confidence":0.55}\n→ tally: VIOLATION 2/3, quorum=2 met → auto-apply',
  },

  use: [
    'The answer is short and easy to compare: a label, a multiple-choice letter, a number, yes/no, approve/reject.',
    'A wrong answer is costly, so paying for 3–5 calls instead of 1 is worth the extra reliability.',
    'You can make the voters genuinely different (different models, prompts or temperatures).',
    'You want a built-in “we are not sure” signal: disagreement is a cheap trigger for human review.',
  ],
  avoid: [
    'Long free-form outputs such as essays or 500-line code patches — you cannot count votes on two different designs (use Mixture-of-Agents or Racing + Judge instead).',
    'Latency- or budget-critical paths where one good call is already accurate enough.',
  ],
  pitfalls: [
    { risk: 'Correlated errors: five copies of the same model and prompt tend to share the same blind spot, so they agree on the same wrong answer.', fix: 'Mix different models, prompt framings or retrieved evidence, and check how often voters actually disagree.' },
    { risk: 'Answers that mean the same thing are counted as different (“42”, “42.0”, “forty-two”).', fix: 'Force a strict output format (JSON or an enum) and normalise answers before counting.' },
    { risk: 'A forced majority hides real uncertainty — 3 vs 2 is not a confident result.', fix: 'Set a quorum threshold, let voters abstain, and route low-agreement cases to a human.' },
  ],

  protocol: {
    mech: 'Parallel LLM/API calls + a tally function',
    detail: 'The same request is sent as independent, parallel calls (often to different model providers). Each call returns structured output (JSON / enum). A small piece of code — or a light judge model — counts, weights and applies the quorum rule.',
  },

  evaluation: {
    how: 'Researchers plot accuracy against the number of voters or samples on tasks with one right answer (GSM8K, MATH, MMLU) and compare it with a single call at equal cost. They also check whether agreement predicts correctness, so a split vote can be trusted as an “escalate” signal.',
    methods: ['Accuracy vs. number of samples/agents', 'Agreement rate vs. correctness (calibration)', 'Voting vs. consensus protocols at equal compute'],
    refs: [
      { name: 'Voting or Consensus? Decision-Making in Multi-Agent Debate (arXiv:2502.19130)', url: 'https://arxiv.org/abs/2502.19130' },
      { name: 'Universal Self-Consistency (arXiv:2311.17311)', url: 'https://arxiv.org/abs/2311.17311' },
    ],
  },

  seenIn: [
    { name: 'Self-Consistency (Wang et al., ICLR 2023)', type: 'paper', detail: 'Sample many reasoning paths from one model and take the majority final answer — large gains on math and commonsense benchmarks.', url: 'https://arxiv.org/abs/2203.11171' },
    { name: 'More Agents Is All You Need (Li et al., 2024)', type: 'paper', detail: 'Simple “sampling-and-voting” across more agents steadily raises accuracy, scaling with the number of agents.', url: 'https://arxiv.org/abs/2402.05120' },
    { name: 'Medprompt (Microsoft Research)', type: 'paper', detail: 'Choice-shuffle ensembling: GPT-4 answers several times with shuffled options and the majority answer is used for medical exams.', url: 'https://arxiv.org/abs/2311.16452' },
    { name: 'Anthropic — Building effective agents', type: 'product', detail: 'Lists “Voting” as a form of parallelization: run the same task several times to get diverse outputs, e.g. several prompts reviewing code for vulnerabilities.', url: 'https://www.anthropic.com/engineering/building-effective-agents' },
  ],

  related: ['multi-agent-debate', 'fan-out-fan-in', 'racing-judge', 'human-escalation'],
},

/* ───────────────────────────── 20 ───────────────────────────── */
{
  id: 'mixture-of-agents',
  n: 20,
  family: 4,
  name: 'Mixture-of-Agents (Layered Multi-Model Synthesis)',
  aka: ['MoA', 'Layered ensemble', 'Proposer–aggregator', 'Multi-model synthesis'],
  level: 2,
  emoji: '🍲',
  analogy: 'A layered kitchen: three chefs from different cuisines each cook a draft dish, two senior chefs taste all three and cook improved versions, and the head chef plates one final dish using the best of everything.',
  summary: 'Several different models each draft an answer; the next layer reads all of those drafts and writes better ones; a final aggregator merges them into one polished response. It works because models often get better when they can see other models’ attempts — even weaker ones.',

  diagram: {
    w: 860, h: 440,
    zones: [
      { x: 215, y: 40, w: 170, h: 360, label: 'Layer 1 · proposers' },
      { x: 445, y: 85, w: 170, h: 270, label: 'Layer 2 · refiners' },
    ],
    nodes: [
      { id: 'p',  x: 100, y: 220, label: 'Prompt', sub: 'write a tech RFC', kind: 'user' },
      { id: 'a',  x: 300, y: 90,  label: 'Proposer A', sub: 'model A', kind: 'model' },
      { id: 'b',  x: 300, y: 220, label: 'Proposer B', sub: 'model B', kind: 'model' },
      { id: 'c',  x: 300, y: 350, label: 'Proposer C', sub: 'model C', kind: 'model' },
      { id: 'r1', x: 530, y: 150, label: 'Refiner 1', sub: 'reads all 3 drafts', kind: 'agent' },
      { id: 'r2', x: 530, y: 290, label: 'Refiner 2', sub: 'reads all 3 drafts', kind: 'agent' },
      { id: 'g',  x: 760, y: 150, w: 140, label: 'Aggregator', sub: 'strongest model', kind: 'lead' },
      { id: 'o',  x: 760, y: 340, w: 140, label: 'Final answer', sub: 'one concise RFC', kind: 'doc' },
    ],
    edges: [
      { from: 'p', to: 'a', label: 'prompt', step: 1, bend: -20 },
      { from: 'p', to: 'b', step: 1 },
      { from: 'p', to: 'c', step: 1, bend: 20 },
      { from: 'a', to: 'r1', label: 'all drafts', step: 2 },
      { from: 'b', to: 'r1', step: 2 },
      { from: 'c', to: 'r1', step: 2 },
      { from: 'a', to: 'r2', step: 2 },
      { from: 'b', to: 'r2', step: 2 },
      { from: 'c', to: 'r2', step: 2 },
      { from: 'r1', to: 'g', label: 'refined', step: 3 },
      { from: 'r2', to: 'g', step: 3 },
      { from: 'g', to: 'o', label: 'merge & trim', step: 4 },
    ],
  },

  steps: [
    'The same prompt goes to several different models (Layer 1). Each writes its own first draft, independently.',
    'Every refiner in Layer 2 receives the prompt plus ALL Layer 1 drafts, and writes an improved answer that keeps the best ideas and fixes mistakes.',
    'The refined answers flow forward to a single aggregator — usually the strongest model available.',
    'The aggregator merges them into one final response, resolving contradictions and cutting repetition instead of gluing everything together.',
  ],

  example: {
    title: 'Drafting an architecture RFC with three providers',
    scenario: 'An engineering team wants the best possible design doc for migrating a payments service. They use models from three different providers.',
    timeline: [
      { t: 'Layer 1', text: 'Model A writes a draft with a clear architecture; Model B lists sharp security edge cases; Model C proposes a careful migration plan.' },
      { t: 'Layer 2', text: 'Two refiners each read all three drafts and write a combined version, catching that Draft A forgot rollback steps.' },
      { t: 'Final', text: 'The aggregator merges both refined drafts into one 3-page RFC, keeping A’s diagram, B’s threat list and C’s rollout plan.' },
      { t: 'Cost', text: '3 + 2 + 1 = 6 model calls instead of 1 — worth it for a document many people will rely on.' },
    ],
  },

  context: {
    style: 'Layer-by-layer forward feed',
    how: 'Agents inside the same layer never see each other while they work. Each agent in layer L sees the original prompt plus every output from layer L−1, given to it as reference material (“here are answers from other models — critique and improve”). Nothing flows backwards, and only final answers — not hidden reasoning — are passed on. The aggregator sees just the last layer.',
    desks: [
      { agent: 'Proposer (Layer 1)', items: ['The user prompt', 'Its own system prompt', 'No other drafts'] },
      { agent: 'Refiner (Layer 2)', items: ['The user prompt', 'All 3 Layer-1 drafts', 'Instruction: synthesise, don’t copy'] },
      { agent: 'Aggregator', items: ['The user prompt', 'The 2 refined answers', 'Instruction: be concise, resolve conflicts'] },
    ],
    sample: 'SYSTEM: You have been given responses from several models to the\nuser query. Critically evaluate them — some may be wrong or biased —\nand write one improved, accurate, concise answer.\n[1] Model A: ...  [2] Model B: ...  [3] Model C: ...\nUSER: Write an RFC for migrating the payments service.',
  },

  use: [
    'Open-ended, high-value outputs (reports, analyses, designs) where quality matters more than speed.',
    'You have access to several strong, genuinely different models.',
    'One model alone keeps missing things that another model catches.',
  ],
  avoid: [
    'Real-time or chatty uses — several layers of calls add seconds and multiply cost.',
    'Short answers with one correct value — plain voting is cheaper and just as good.',
    'Cases where one model is far stronger than the others: research shows mixing in weaker models can drag quality down.',
  ],
  pitfalls: [
    { risk: 'Verbosity bloat: the aggregator stitches every draft together into a giant wall of text.', fix: 'Tell it explicitly to resolve contradictions, drop duplicates and respect a length limit.' },
    { risk: 'Weak proposers pull the result down — the aggregator gets distracted by bad drafts.', fix: 'Pick proposers by measured quality, or try “Self-MoA” (several samples of your best model) and compare.' },
    { risk: 'Cost and latency explode as you add layers.', fix: 'Start with one proposer layer + aggregator; add a refiner layer only if an eval shows it helps.' },
  ],

  protocol: {
    mech: 'Layered parallel API calls (prompt concatenation)',
    detail: 'Each layer is a set of parallel chat-completion calls, often to different providers. The previous layer’s outputs are pasted into the next layer’s prompt as numbered references. In AutoGen it is built from message-passing agents: an orchestrator sends tasks to worker agents layer by layer.',
  },

  evaluation: {
    how: 'MoA is scored on open-ended instruction benchmarks where a strong judge model compares answers: AlpacaEval 2.0 (length-controlled win rate vs. a reference model), MT-Bench and FLASK. Good studies also plot quality against cost per query and test “Self-MoA” to check whether mixing different models really helps.',
    methods: ['AlpacaEval 2.0 length-controlled win rate', 'MT-Bench score', 'Quality vs. cost-per-query curve'],
    refs: [
      { name: 'Mixture-of-Agents (arXiv:2406.04692)', url: 'https://arxiv.org/abs/2406.04692' },
      { name: 'Rethinking Mixture-of-Agents / Self-MoA (arXiv:2502.00674)', url: 'https://arxiv.org/abs/2502.00674' },
      { name: 'AlpacaEval (GitHub)', url: 'https://github.com/tatsu-lab/alpaca_eval' },
    ],
  },

  seenIn: [
    { name: 'Together AI — Mixture-of-Agents', type: 'paper', detail: 'The original MoA: layers of open-source models beat GPT-4 Omni on AlpacaEval 2.0 (65.1% vs. 57.5% LC win rate).', url: 'https://arxiv.org/abs/2406.04692' },
    { name: 'togethercomputer/MoA (GitHub)', type: 'framework', detail: 'Reference implementation with proposer layers and an aggregator prompt you can run with several providers.', url: 'https://github.com/togethercomputer/MoA' },
    { name: 'Microsoft AutoGen — Mixture of Agents', type: 'framework', detail: 'AutoGen documents MoA as an official multi-agent design pattern built with an orchestrator and layered workers.', url: 'https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/design-patterns/mixture-of-agents.html' },
    { name: 'LLM-Blender (Jiang et al., ACL 2023)', type: 'paper', detail: 'An earlier ensemble: rank several LLM outputs pairwise, then fuse the top ones into a better answer.', url: 'https://arxiv.org/abs/2306.02561' },
  ],

  related: ['voting-consensus', 'fan-out-fan-in', 'generator-critic', 'racing-judge'],
},

/* ───────────────────────────── 21 ───────────────────────────── */
{
  id: 'red-blue-team',
  n: 21,
  family: 4,
  name: 'Red-Team / Blue-Team (Adversarial Verification)',
  aka: ['Adversarial testing', 'Attacker–defender', 'Automated red teaming', 'Breaker agent'],
  level: 2,
  emoji: '🛡️',
  analogy: 'A bank hires one crew to build the vault and a second crew whose only job is to break into it before opening day — every lock they pick becomes a must-fix for the builders.',
  summary: 'One agent (blue) builds something; a second agent (red) is told to assume it is flawed and actively try to break it. Every attack that really works — proven in a sandbox — goes back to the builder as a required fix.',

  diagram: {
    w: 820, h: 420,
    zones: [{ x: 240, y: 240, w: 440, h: 125, label: 'Isolated sandbox' }],
    nodes: [
      { id: 'spec', x: 105, y: 90,  label: 'Spec', sub: 'login middleware', kind: 'user' },
      { id: 'blue', x: 330, y: 90,  label: 'Blue Team', sub: 'builds the defence', kind: 'agent', icon: '🛡️' },
      { id: 'art',  x: 590, y: 90,  label: 'Deliverable', sub: 'code v1 + tests', kind: 'doc' },
      { id: 'red',  x: 590, y: 300, label: 'Red Team', sub: 'tries to break it', kind: 'agent', icon: '🗡️' },
      { id: 'box',  x: 330, y: 300, label: 'Exploit runner', sub: 'runs attacks for real', kind: 'tool' },
      { id: 'gate', x: 105, y: 300, label: 'Ship gate', sub: 'no working exploit', kind: 'guard' },
    ],
    edges: [
      { from: 'spec', to: 'blue', label: 'requirements', step: 1 },
      { from: 'blue', to: 'art', label: 'build v1', step: 2 },
      { from: 'art', to: 'red', label: 'black-box access', step: 3 },
      { from: 'red', to: 'box', label: 'exploit scripts', step: 4 },
      { from: 'box', to: 'blue', label: 'repro: bypass!', step: 5 },
      { from: 'box', to: 'gate', label: 'v2: 0 exploits', step: 6, dashed: true },
    ],
  },

  steps: [
    'The Blue Team gets the requirements: build a login middleware that only lets valid sessions through.',
    'Blue writes version 1 of the code plus its own tests and hands it over as the deliverable.',
    'The Red Team gets access to the running deliverable — often black-box, without Blue’s notes — and a hostile goal: assume it is broken and prove it.',
    'Red writes concrete attack scripts (expired tokens, header injection, race conditions) and runs them in an isolated sandbox.',
    'One attack really gets through. The sandbox returns a reproducible proof to Blue, which must fix it.',
    'After the fix, Red attacks version 2 again. Only when no attack succeeds does the work pass the ship gate.',
  ],

  example: {
    title: 'Hardening an authentication middleware',
    scenario: 'A team asks an AI coder to write session-checking middleware for a web API, and wants it attacked before release.',
    timeline: [
      { t: '10:00', text: 'Blue agent delivers middleware v1 with 12 passing unit tests.' },
      { t: '10:20', text: 'Red agent tries 40 attacks. Attack #17 — a token with alg="none" — is accepted. Red saves the failing request as a test.' },
      { t: '10:35', text: 'Blue receives the reproducible test, rejects unsigned tokens, and ships v2.' },
      { t: '10:50', text: 'Red re-runs all 40 attacks plus 10 new ones: 0 succeed. The ship gate opens and the exploit tests stay in CI forever.' },
    ],
  },

  context: {
    style: 'Deliverable out, proven exploits back',
    how: 'The two sides see deliberately different things. Blue sees the spec, its own code and only the attacks that actually worked — never Red’s full list of failed attempts, which would be noise. Red sees the deliverable (sometimes only its public interface, like a real attacker) and its adversarial brief, but not Blue’s reasoning, so it does not inherit Blue’s assumptions. What crosses back must be runnable proof, not opinions.',
    desks: [
      { agent: 'Blue Team', items: ['The spec', 'Its own code + tests', 'Reproducible exploit reports'] },
      { agent: 'Red Team', items: ['Running deliverable / API', 'Adversarial brief + attack ideas', 'Sandbox to run scripts', 'No Blue design notes'] },
      { agent: 'Ship gate', items: ['Exploit results per version', 'Pass/fail rule'] },
    ],
    sample: '{"finding":"auth-bypass","severity":"critical",\n "repro":"curl -H \'Authorization: Bearer eyJhbGciOiJub25lIn0.e30.\' /api/me",\n "expected":401,"actual":200,\n "test":"tests/redteam/test_alg_none.py"}',
  },

  use: [
    'Security-critical code: authentication, payments, smart contracts, permission checks.',
    'Safety guardrails and policies, where one missed loophole is very costly.',
    'Compliance or financial logic that must survive deliberately tricky inputs.',
  ],
  avoid: [
    'Creative or low-stakes work — an attacker agent will nitpick harmless text and slow everything down.',
    'When you cannot run attacks safely: no sandbox means a real exploit could do real damage.',
  ],
  pitfalls: [
    { risk: 'False alarms: Red reports vague worries like “this might be insecure”.', fix: 'Accept only findings with a runnable reproduction and an expected-vs-actual result.' },
    { risk: 'Red keeps trying the same few attack types, so coverage stays narrow.', fix: 'Give Red an attack taxonomy (e.g. OWASP categories) and reward diversity of successful attacks.' },
    { risk: 'Blue patches the exact exploit but not the underlying weakness.', fix: 'Keep every exploit as a permanent regression test and let Red generate variants after each fix.' },
  ],

  protocol: {
    mech: 'Artifact hand-off + sandboxed tool execution',
    detail: 'Blue publishes the artifact (Git commit, container or API endpoint). Red calls tools in a sandbox — HTTP requests, fuzzers, a code runner — and returns structured findings (JSON) with repro scripts. Tools like PyRIT and promptfoo automate this loop with an attacker model, a target and a scorer.',
  },

  evaluation: {
    how: 'Measured by Attack Success Rate (ASR): the share of attack attempts that break the target, before and after hardening. Benchmarks such as HarmBench standardise this for LLM safety. Teams also track how many distinct weaknesses are found and how many reported findings are false alarms.',
    methods: ['Attack Success Rate (ASR) before/after', 'Diversity of successful attacks', 'False-positive rate of findings'],
    refs: [
      { name: 'HarmBench (arXiv:2402.04249)', url: 'https://arxiv.org/abs/2402.04249' },
      { name: 'Anthropic — Challenges in red teaming AI systems', url: 'https://www.anthropic.com/news/challenges-in-red-teaming-ai-systems' },
    ],
  },

  seenIn: [
    { name: 'Red Teaming LMs with LMs (Perez et al., 2022)', type: 'paper', detail: 'One language model automatically generates test cases that make a target model fail — the start of LLM-vs-LLM red teaming.', url: 'https://arxiv.org/abs/2202.03286' },
    { name: 'Microsoft PyRIT', type: 'framework', detail: 'Open-source toolkit where an attacker model, a target and a scorer run multi-turn red-team attacks automatically.', url: 'https://github.com/Azure/PyRIT' },
    { name: 'promptfoo red teaming', type: 'framework', detail: 'Generates adversarial attacks (jailbreaks, prompt injection, data leaks) against your app and grades the results.', url: 'https://www.promptfoo.dev/docs/red-team/' },
    { name: 'Anthropic Constitutional Classifiers', type: 'product', detail: 'Safety classifiers hardened by large-scale human and automated red teaming before deployment.', url: 'https://www.anthropic.com/research/constitutional-classifiers' },
    { name: 'Rainbow Teaming (Meta, 2024)', type: 'paper', detail: 'Searches for many diverse adversarial prompts, then uses them to make the defending model more robust.', url: 'https://arxiv.org/abs/2402.16822' },
  ],

  related: ['generator-critic', 'guardrail-gate', 'multi-agent-debate', 'dual-llm'],
},

/* ───────────────────────────── 22 ───────────────────────────── */
{
  id: 'racing-judge',
  n: 22,
  family: 4,
  name: 'Racing & Constrained Judge (Best-of-N / Independent Testers)',
  aka: ['Best-of-N', 'Parallel racing', 'LLM-as-a-judge', 'Prune-only judge'],
  level: 2,
  emoji: '🏁',
  analogy: 'A design contest: three architects sketch plans on their own, and a strict jury picks or combines the best pieces — but the jury is not allowed to draw a new, untested plan of its own.',
  summary: 'Several agents attack the same job independently, each from its own angle. A separate judge then picks the best result or merges them — under strict rules (for example “you may only remove or keep, never invent”) so the judge cannot sneak in unchecked work.',

  diagram: {
    w: 880, h: 420,
    zones: [{ x: 255, y: 30, w: 170, h: 360, label: 'Isolated containers' }],
    nodes: [
      { id: 'spec', x: 105, y: 210, label: 'Spec', sub: 'no source code!', kind: 'user' },
      { id: 'r1',   x: 340, y: 80,  label: 'Racer 1', sub: 'angle: options', kind: 'agent' },
      { id: 'r2',   x: 340, y: 210, label: 'Racer 2', sub: 'angle: edge inputs', kind: 'agent' },
      { id: 'r3',   x: 340, y: 340, label: 'Racer 3', sub: 'angle: output format', kind: 'agent' },
      { id: 'j',    x: 580, y: 210, w: 180, label: 'Prune-only judge', sub: 'remove · rename · keep', kind: 'judge' },
      { id: 'out',  x: 790, y: 210, w: 110, label: 'Suite', sub: 'release #7', kind: 'doc' },
      { id: 'main', x: 580, y: 355, label: 'main branch', sub: 'suite runs here', kind: 'tool' },
    ],
    edges: [
      { from: 'spec', to: 'r1', label: 'same spec', step: 1, bend: -20 },
      { from: 'spec', to: 'r2', step: 1 },
      { from: 'spec', to: 'r3', step: 1, bend: 20 },
      { from: 'r1', to: 'j', label: 'draft 1', step: 2 },
      { from: 'r2', to: 'j', label: 'draft 2', step: 2 },
      { from: 'r3', to: 'j', label: 'draft 3', step: 2 },
      { from: 'j', to: 'out', label: 'merged', step: 3 },
      { from: 'out', to: 'main', label: 'run on main', step: 4, bend: 30 },
    ],
  },

  steps: [
    'Three tester agents get the same written spec — but never the builders’ source code — and each is given a different angle to cover.',
    'They race in isolated containers and each hands in a draft test suite. None of them sees the others’ drafts, which keeps the drafts diverse.',
    'The judge reads all drafts and merges them, but may only remove, rename or keep cases — it cannot write brand-new, unverified tests.',
    'The merged suite is released and run against the team’s main branch; every worker is told how main stands.',
  ],

  example: {
    title: 'Racing testers in Microsoft Agensh',
    scenario: 'A swarm of coding agents is rebuilding a command-line tool. Agensh’s tester skill periodically writes an independent test suite to check their work.',
    timeline: [
      { t: '+0 min', text: 'Three tester agents start at once, each with its own angle: command-line options, tricky inputs, output formats.' },
      { t: '+20 min', text: 'Each hands in a draft suite: 31, 44 and 27 cases. Some cases overlap.' },
      { t: '+28 min', text: 'The judge removes duplicates and broken cases, keeps 81, and reports how many came from each racer.' },
      { t: '+30 min', text: 'Release #7 runs on main: 9 failures. Every worker gets the report by direct message.' },
    ],
  },

  context: {
    style: 'Isolated racers, all-seeing judge',
    how: 'Racers are walled off from each other and, for testers, from the code under test, so they cannot copy each other or be biased by the implementation. They see only the spec and their own angle. The judge is the only one who sees every draft side by side, plus strict rules about what it may change. The builders see only the final, merged result.',
    desks: [
      { agent: 'Racer (tester)', items: ['The written spec', 'Its own angle', 'No source code', 'No other drafts'] },
      { agent: 'Judge', items: ['All 3 drafts', 'The spec', 'Rule: remove/rename/keep only'] },
      { agent: 'Workers (builders)', items: ['Released suite', 'Pass/fail report for main'] },
    ],
    sample: 'JUDGE REPORT release-7\nkept: 81  removed: 21 (17 duplicate, 4 contradict spec)\nfrom racer-1: 26  racer-2: 38  racer-3: 17\nnew cases written by judge: 0',
  },

  use: [
    'Test generation or verification where coverage and independence from the builders matter.',
    'Competitive solution search (coding, math) where you can afford N tries and have a way to check them.',
    'Picking the best of several long outputs that cannot simply be voted on.',
  ],
  avoid: [
    'One attempt already succeeds reliably — N parallel tries just multiply the cost.',
    'You have no trustworthy way to judge (no tests, no clear criteria) — the judge will pick by style, not substance.',
  ],
  pitfalls: [
    { risk: 'Judge bias: LLM judges tend to prefer longer answers or whichever came first.', fix: 'Shuffle the order, judge twice with positions swapped, and ground decisions in tests or spec quotes.' },
    { risk: 'The judge “helps” by writing new content that nobody has checked.', fix: 'Constrain it to selection/pruning and make it report where every kept item came from.' },
    { risk: 'Racers converge on the same easy cases, so N attempts give little extra coverage.', fix: 'Give each racer a distinct angle, model or temperature, and measure overlap between drafts.' },
  ],

  protocol: {
    mech: 'Parallel isolated runs + file artifacts to a judge',
    detail: 'Each racer runs in its own container and writes its draft as files. The orchestrating runtime collects the drafts, starts a judge agent with read access to all of them, then publishes the judged suite as a release. In Agensh the tester skill does this on a timer and DMs every worker the results.',
  },

  evaluation: {
    how: 'For Best-of-N, plot pass@k (did any of N tries succeed?) against how often the judge actually picks a correct one. For LLM judges, measure agreement with human judges and position-swap consistency. For test racing, count unique valid cases each racer adds.',
    methods: ['pass@k vs. selected@1', 'Judge–human agreement (MT-Bench)', 'Position-bias / swap consistency'],
    refs: [
      { name: 'Judging LLM-as-a-Judge with MT-Bench (arXiv:2306.05685)', url: 'https://arxiv.org/abs/2306.05685' },
      { name: 'Judging the Judges: position bias (arXiv:2406.07791)', url: 'https://arxiv.org/abs/2406.07791' },
      { name: 'Large Language Monkeys (arXiv:2407.21787)', url: 'https://arxiv.org/abs/2407.21787' },
    ],
  },

  seenIn: [
    { name: 'Microsoft Agensh — tester skill', type: 'framework', detail: 'tester_racers independent testers write suites from separate angles; a judge merges them into one release run on main.', url: 'https://github.com/microsoft/agensh/blob/main/skills/library/tester.py' },
    { name: 'AlphaCode (DeepMind)', type: 'paper', detail: 'Samples a huge number of programs, filters them on example tests, clusters them and submits only a few — Best-of-N at scale.', url: 'https://arxiv.org/abs/2203.07814' },
    { name: 'CodeT (Microsoft, 2022)', type: 'paper', detail: 'Generates code and tests separately, then picks the solutions that agree best with the generated tests.', url: 'https://arxiv.org/abs/2207.10397' },
    { name: 'MT-Bench / Chatbot Arena (LMSYS)', type: 'paper', detail: 'Established strong LLMs as judges that agree with humans over 80% of the time, and documented their biases.', url: 'https://arxiv.org/abs/2306.05685' },
  ],

  related: ['voting-consensus', 'fan-out-fan-in', 'generator-critic', 'isolated-worktrees'],
},

/* ───────────────────────────── 23 ───────────────────────────── */
{
  id: 'dynamic-pruning',
  n: 23,
  family: 5,
  name: 'Dynamic Agent Network & Pruning (DyLAN / AgentNet)',
  aka: ['Agent pruning', 'Dynamic topology', 'Agent importance scoring', 'Self-organising network'],
  level: 3,
  emoji: '✂️',
  analogy: 'A consulting squad starts a project with six specialists on the call; after the first meeting it is clear only two are adding value, so the others politely leave and the remaining two finish faster.',
  summary: 'Instead of running the same fixed team on every question, the system scores how much each agent actually contributes and drops the ones that are not helping — for this query, mid-run. Over time, the links between strong collaborators can also be strengthened while weak links fade.',

  diagram: {
    w: 840, h: 440,
    zones: [{ x: 255, y: 30, w: 170, h: 385, label: 'Round 1: full pool' }],
    nodes: [
      { id: 'q',   x: 105, y: 220, label: 'Query', sub: 'a math proof', kind: 'user' },
      { id: 'm',   x: 340, y: 85,  label: 'Mathematician', sub: 'score 0.82', kind: 'agent' },
      { id: 'hi',  x: 340, y: 220, label: 'Historian', sub: 'score 0.06', kind: 'agent' },
      { id: 'lg',  x: 340, y: 355, label: 'Legal expert', sub: 'score 0.04', kind: 'agent' },
      { id: 's',   x: 580, y: 290, w: 180, label: 'Importance scorer', sub: 'rates each answer', kind: 'judge' },
      { id: 'v',   x: 568, y: 85,  label: 'Verifier', sub: 'checks each step', kind: 'agent' },
      { id: 'ans', x: 754, y: 85,  w: 132, label: 'Answer', sub: 'half the tokens', kind: 'doc' },
    ],
    edges: [
      { from: 'q', to: 'm', label: 'round 1', step: 1, bend: -20 },
      { from: 'q', to: 'hi', step: 1 },
      { from: 'q', to: 'lg', step: 1, bend: 20 },
      { from: 'm', to: 's', label: 'answers', step: 2 },
      { from: 'hi', to: 's', step: 2 },
      { from: 'lg', to: 's', step: 2 },
      { from: 's', to: 'hi', label: 'prune', step: 3, dashed: true, bend: 25 },
      { from: 's', to: 'lg', bend: 25, label: 'prune', step: 3, dashed: true },
      { from: 'm', to: 'v', label: 'round 2 only', step: 4 },
      { from: 'v', to: 'ans', label: 'agree → stop', step: 5 },
    ],
  },

  steps: [
    'The query goes to the whole candidate pool in round 1 — the system does not yet know who will be useful.',
    'Every answer is passed to a scorer that rates how much each agent’s contribution actually helped (an “importance score”).',
    'Agents with very low scores for this query — here the Historian and the Legal expert — are pruned and get no more turns.',
    'Round 2 runs only along the surviving links: the Mathematician’s work goes to the Verifier.',
    'As soon as the surviving agents agree, the run stops early, using about half the tokens of the full team.',
  ],

  example: {
    title: 'A general research swarm answering a math question',
    scenario: 'A company runs one shared pool of 8 specialist personas for all kinds of questions. Today’s question is a pure number-theory proof.',
    timeline: [
      { t: 'Round 1', text: 'All 8 personas answer. The Mathematician gives a correct proof sketch; Historian, UX and Legal add nothing relevant.' },
      { t: 'Score', text: 'The scorer ranks contributions; the 5 lowest-scoring agents are dropped for this query.' },
      { t: 'Round 2', text: 'Only Mathematician, Verifier and Writer continue. The Verifier fixes one gap in step 3.' },
      { t: 'Done', text: 'Answers agree after round 2 → early stop. Tokens used: ~45% of the fixed 8-agent run, same accuracy.' },
    ],
  },

  context: {
    style: 'Only surviving edges carry messages',
    how: 'In round 1 each agent sees the query and, in DyLAN-style networks, the previous round’s answers from the agents it is connected to. The scorer sees all answers and how they were used downstream. Once an agent is pruned, its messages stop flowing: later rounds see only answers from surviving agents, which cuts both cost and noise. In AgentNet-style systems each agent also keeps its own small routing memory of who has been a good partner.',
    desks: [
      { agent: 'Mathematician (round 2)', items: ['The query', 'Verifier’s round-1 notes', 'Nothing from pruned agents'] },
      { agent: 'Importance scorer', items: ['All round-1 answers', 'Which answers were used later', 'Pruning threshold'] },
      { agent: 'Pruned Historian', items: ['Nothing more — it is idle for this query'] },
    ],
    sample: '{"round":1,"scores":{"mathematician":0.82,"verifier":0.61,\n "writer":0.33,"historian":0.06,"legal":0.04,"ux":0.03},\n "keep_top":3,"pruned":["historian","legal","ux"],\n "early_stop":"when 2 of 3 survivors agree"}',
  },

  use: [
    'A big, diverse pool of agents serves very different kinds of queries.',
    'Paying every agent on every query is too expensive, but you do not know ahead of time who is needed.',
    'You can measure contribution (agreement, peer ratings, downstream use) reasonably well.',
  ],
  avoid: [
    'A small fixed team (2–4 agents) on a narrow task — scoring adds overhead and makes runs harder to debug.',
    'Every agent is always needed (e.g. a mandatory security reviewer) — pruning would be dangerous.',
  ],
  pitfalls: [
    { risk: 'Premature pruning: a quiet specialist (like a security auditor) is dropped before the moment it matters.', fix: 'Mark must-keep roles as unprunable and require a minimum number of rounds before pruning.' },
    { risk: 'Unreliable scores: an LLM scorer rewards confident-sounding, not correct, answers.', fix: 'Score using downstream use or verification results, and audit scores against ground truth.' },
    { risk: 'Runs become hard to reproduce because the team changes each time.', fix: 'Log every score and pruning decision so a run can be replayed and explained.' },
  ],

  protocol: {
    mech: 'Graph of agents with weighted, prunable message edges',
    detail: 'Agents are nodes in a directed graph; each round, messages are passed along edges as prompt context. A scoring step (an LLM ranker or learned weights) updates edge or node weights, and edges/agents below a threshold are removed. In AgentNet there is no central scorer: each agent updates its own routing choices.',
  },

  evaluation: {
    how: 'Compared with fixed teams on reasoning and coding benchmarks (MMLU, MATH, HumanEval): does the pruned team keep or improve accuracy while using fewer API calls or tokens? Ablations remove top- vs. bottom-scored agents to show the importance score is meaningful.',
    methods: ['Accuracy at equal token/API budget', 'Agent Importance Score ablations', 'Communication-token savings'],
    refs: [
      { name: 'DyLAN (arXiv:2310.02170)', url: 'https://arxiv.org/abs/2310.02170' },
      { name: 'AgentPrune — Cut the Crap (arXiv:2410.02506)', url: 'https://arxiv.org/abs/2410.02506' },
    ],
  },

  seenIn: [
    { name: 'DyLAN — Dynamic LLM-Agent Network', type: 'paper', detail: 'Selects a team per task with an unsupervised Agent Importance Score, prunes low performers mid-run and stops early on agreement.', url: 'https://arxiv.org/abs/2310.02170' },
    { name: 'AgentNet (2025)', type: 'paper', detail: 'Decentralised, evolving graph: agents adjust their own connections and specialisations over tasks, no central controller.', url: 'https://arxiv.org/abs/2504.00587' },
    { name: 'AgentPrune', type: 'paper', detail: 'Removes redundant or harmful messages from multi-agent communication graphs, cutting token cost sharply with similar accuracy.', url: 'https://arxiv.org/abs/2410.02506' },
    { name: 'G-Designer', type: 'paper', detail: 'Uses a graph neural network to design a compact, task-specific communication topology per query.', url: 'https://arxiv.org/abs/2410.11782' },
  ],

  related: ['dynamic-team-sizing', 'meta-orchestration', 'multi-agent-debate', 'group-chat'],
},

/* ───────────────────────────── 24 ───────────────────────────── */
{
  id: 'dynamic-team-sizing',
  n: 24,
  family: 5,
  name: 'Dynamic Team Sizing (Auto-Shrinking & Reopening)',
  aka: ['Adaptive N', 'Elastic agent teams', 'Auto-scaling agents', 'Duplicate-claim retirement'],
  level: 3,
  emoji: '📉',
  analogy: 'A supermarket closes checkout lanes when the queues are short and cashiers start doing each other’s work — and reopens lanes the moment a rush arrives.',
  summary: 'Team size is not a fixed guess made before the run; it changes while the work happens. A person sets the maximum team size before the run; the team can only shrink below it. A worker that duplicates work someone else already claimed is stopped and its slot closes for good. Workers that left early on their own only pause their slot — when tests show new problems, those paused slots reopen (never above the maximum).',

  diagram: {
    w: 860, h: 440,
    zones: [{ x: 280, y: 315, w: 300, h: 100, label: 'Shared state' }],
    nodes: [
      { id: 'w4',  x: 110, y: 90,  label: 'Worker 4', sub: 'claimed: parser fix', kind: 'agent' },
      { id: 'w12', x: 330, y: 90,  label: 'Worker 12', sub: 'claims: parser fix', kind: 'agent' },
      { id: 'chk', x: 560, y: 90,  label: 'Claim checker', sub: 'one-shot LLM', kind: 'judge' },
      { id: 'rt',  x: 765, y: 230,  label: 'Runtime', sub: 'min_workers guard', kind: 'lead', icon: '⚙️' },
      { id: 'b',   x: 430, y: 365, w: 260, h: 64, label: 'Shared board', sub: 'CLAIM · RETIRE notes', kind: 'store' },
      { id: 'ts',  x: 765, y: 370, label: 'Tester suite', sub: 'runs on main', kind: 'tool' },
    ],
    edges: [
      { from: 'w4', to: 'b', label: 'CLAIM parser', step: 1 },
      { from: 'w12', to: 'b', label: 'CLAIM parser', step: 2 },
      { from: 'b', to: 'chk', label: 'new + old claims', step: 3 },
      { from: 'chk', to: 'rt', label: 'VERDICT: large', step: 4 },
      { from: 'rt', to: 'w12', label: 'retire, no refill', step: 5, dashed: true },
      { from: 'ts', to: 'rt', label: 'main fails', step: 6 },
      { from: 'rt', to: 'b', label: 'reopen slots', step: 7, bend: 30 },
    ],
  },

  steps: [
    'Earlier in the run, Worker 4 posted a CLAIM on the shared board: it is fixing the parser.',
    'Now Worker 12 posts a new CLAIM that describes almost the same parser work.',
    'Every new CLAIM triggers a one-shot checker agent, which compares it with the accepted claims of the other workers — including finished work by workers who have left.',
    'The checker answers with a verdict: none, marginal, large or complete overlap. Here it says “large”.',
    'The runtime checks its guards (still above the minimum team size, the claim is still current) and stops Worker 12 for good, with no replacement — the team shrinks from 16 to 15.',
    'Later, the independent test suite runs on main and finds failures.',
    'The runtime reopens the slots of workers that retired early because they thought the job was done, so capacity grows back to fix the regressions.',
  ],

  example: {
    title: 'A 16-agent coding swarm winding down',
    scenario: 'Sixteen coding agents rebuild a large program. Early on there are 16 modules to build; later only a few hard bugs remain.',
    timeline: [
      { t: 'Hour 0', text: 'All 16 workers claim distinct modules. The checker returns “none” for every claim.' },
      { t: 'Hour 4', text: 'Only 3 hard bugs remain. Workers start filing near-duplicate claims; the checker returns “large” and those workers are retired one by one.' },
      { t: 'Hour 5', text: 'The team has settled at 5 focused workers; the 1-worker minimum was never close. Spend per hour drops by about two-thirds.' },
      { t: 'Hour 6', text: 'The tester release shows 9 failing cases on main. Slots of workers that had quick-retired reopen to help.' },
    ],
  },

  context: {
    style: 'Driven by board events and test reports',
    how: 'Workers never vote on firing each other and never see the checker’s reasoning. The checker is a fresh, one-shot agent that sees only the new claim, its author, and the accepted claims of the other workers — not the claimer’s own earlier claims, because renewing your own claim is not duplication. The runtime sees verdicts, team size and test results. A retired worker’s accepted claims keep counting, so finished work is not done twice.',
    desks: [
      { agent: 'Claim checker', items: ['The new CLAIM + author', 'Accepted claims of other workers', 'Verdict format'] },
      { agent: 'Runtime', items: ['Verdicts', 'Live team size vs. min_workers', 'Tester results on main'] },
      { agent: 'Worker 4', items: ['Its own task', 'A RETIRE note for Worker 12 on the board'] },
    ],
    sample: '[G212 worker-12/CLAIM] fix parser crash on nested generics\n→ checker: VERDICT: large G187   (G187 = worker-4/CLAIM parser fixes)\n[G213 worker-12/RETIRE] stopped: claim largely repeats G187;\n  slot closed without replacement (team 16 → 15)',
  },

  use: [
    'Long, expensive runs of many parallel agents where the amount of parallel work changes a lot over time.',
    'Agents post their intentions (claims) somewhere you can check automatically.',
    'You have an independent signal of remaining work, such as a test suite.',
  ],
  avoid: [
    'Short (< 10 min) or small (2–4 agent) runs — checking every claim costs more than it saves.',
    'Work with no visible claims or progress signal; the checker would be guessing.',
  ],
  pitfalls: [
    { risk: 'Race condition: by the time the verdict arrives, the worker has already moved on to new, unique work.', fix: 'Re-check the board just before acting; skip the check if the worker has posted a newer claim.' },
    { risk: 'Shrinking too far — the last few workers are retired and progress stalls.', fix: 'Keep a hard minimum team size and never terminate below it.' },
    { risk: 'Workers retire early believing everything is done, but the code is actually broken.', fix: 'Tie reopening to an independent tester: when main fails, reopen the early-retired slots.' },
  ],

  protocol: {
    mech: 'Board event hook + one-shot checker agent + runtime control API',
    detail: 'In Agensh, the adaptive_n_agent skill hooks every CLAIM written to the shared board, runs a checker agent in its own container, parses its VERDICT line, and calls the runtime to terminate the worker (posting a RETIRE). The tester skill’s reopen_on_fail option calls the runtime to reopen slots when a release fails on main.',
  },

  evaluation: {
    how: 'Compare fixed-size teams with adaptive ones on the same long tasks: final quality (e.g. hidden-test pass rate) against total tokens, dollars and wall-clock time. Track the duplicate-claim rate and idle agent-hours, and check that shrinking never cuts quality.',
    methods: ['Quality vs. cost Pareto (fixed N vs. adaptive)', 'Duplicate-work / overlap rate', 'Scaling curves across team sizes'],
    refs: [
      { name: 'Towards a Science of Scaling Agent Systems (arXiv:2512.08296)', url: 'https://arxiv.org/abs/2512.08296' },
      { name: 'Scaling LLM-based Multi-Agent Collaboration (arXiv:2406.07155)', url: 'https://arxiv.org/abs/2406.07155' },
    ],
  },

  seenIn: [
    { name: 'Microsoft Agensh — adaptive_n_agent', type: 'framework', detail: 'A one-shot checker compares each CLAIM with others’ accepted claims; on large/complete overlap the worker is stopped with no replacement.', url: 'https://github.com/microsoft/agensh/blob/main/skills/library/adaptive_n_agent.py' },
    { name: 'Microsoft Agensh — tester reopen_on_fail', type: 'framework', detail: 'When main fails a test release, slots of workers that left early are reopened.', url: 'https://github.com/microsoft/agensh/blob/main/skills/library/tester.py' },
    { name: 'Anthropic multi-agent research system', type: 'product', detail: '“Scale effort to query complexity”: the lead spawns 1 agent for simple fact-finding and 10+ subagents for complex research.', url: 'https://www.anthropic.com/engineering/multi-agent-research-system' },
    { name: 'AgentVerse (ICLR 2024)', type: 'paper', detail: 'An expert-recruitment stage adjusts which and how many agents are in the group each round, based on feedback.', url: 'https://arxiv.org/abs/2308.10848' },
    { name: 'Kubernetes Horizontal Pod Autoscaler', type: 'classic', detail: 'The classic idea: automatically add or remove workers based on observed load.', url: 'https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/' },
  ],

  related: ['dynamic-pruning', 'blackboard', 'generation-reset', 'racing-judge'],
},

/* ───────────────────────────── 25 ───────────────────────────── */
{
  id: 'meta-orchestration',
  n: 25,
  family: 5,
  name: 'Meta-Orchestration / Self-Optimizing Workflows (AFlow / GPTSwarm)',
  aka: ['Automated workflow search', 'Agentic system design', 'Workflow optimisation', 'Meta Agent Search'],
  level: 3,
  emoji: '🧬',
  analogy: 'Instead of hand-designing one factory layout, you let a simulator try fifty layouts overnight, measure which one makes the fewest defects per dollar, and build the winner.',
  summary: 'The whole multi-agent setup — which agents exist, how they are wired, and their prompts — is treated as a program that can be improved automatically. An outer optimizer proposes variants, scores them on a labelled validation set, keeps the best, and repeats. A separate test set, never seen by the optimizer, gives the final score.',

  diagram: {
    w: 860, h: 440,
    zones: [{ x: 130, y: 225, w: 490, h: 140, label: 'Candidate workflow v7 (code)' }],
    nodes: [
      { id: 'data', x: 105, y: 90,  label: 'Validation set', sub: '200 labelled tickets', kind: 'doc' },
      { id: 'opt',  x: 420, y: 90,  w: 190, label: 'Meta-optimizer', sub: 'MCTS · mutate graph', kind: 'lead' },
      { id: 'arc',  x: 760, y: 90,  label: 'Archive', sub: 'best workflows', kind: 'store' },
      { id: 'c1',   x: 205, y: 300, w: 130, label: 'Router', sub: 'node 1', kind: 'agent' },
      { id: 'c2',   x: 375, y: 300, w: 130, label: 'Drafter', sub: 'node 2', kind: 'agent' },
      { id: 'c3',   x: 545, y: 300, w: 130, label: 'Fact-checker', sub: 'node 3', kind: 'agent' },
      { id: 'ev',   x: 745, y: 300, w: 130, label: 'Evaluator', sub: 'score + cost', kind: 'judge' },
    ],
    edges: [
      { from: 'opt', to: 'c2', label: 'write workflow v7', step: 1 },
      { from: 'data', to: 'c1', label: 'run 200 cases', step: 2 },
      { from: 'c1', to: 'c2' },
      { from: 'c2', to: 'c3' },
      { from: 'c3', to: 'ev', label: 'outputs', step: 3 },
      { from: 'ev', to: 'opt', label: 'score 0.86, $0.04', step: 4, bend: -30 },
      { from: 'opt', to: 'arc', label: 'keep if best', step: 5 },
    ],
  },

  steps: [
    'The meta-optimizer writes a candidate workflow as code — here version 7: Router → Drafter → Fact-checker — by mutating an earlier good one.',
    'The candidate is run on a labelled validation set of 200 real support tickets.',
    'The outputs go to an evaluator that compares them with the known correct answers.',
    'The evaluator reports a score and a cost per ticket back to the optimizer.',
    'If v7 beats the archive’s best, it is kept as a new parent for the next round of search; otherwise it is discarded.',
  ],

  example: {
    title: 'Finding the best support-bot design overnight',
    scenario: 'A team has 200 past support tickets with correct resolutions, and is not sure whether to use one agent, a debate, or a router with checkers.',
    timeline: [
      { t: '20:00', text: 'Start from simple seeds: single agent (71%), 3-agent debate (74%).' },
      { t: '23:30', text: 'After 25 candidates, the search finds Router → Drafter → Fact-checker at 83%.' },
      { t: '03:00', text: 'After 40 candidates the best is 86% at half the debate’s cost per ticket.' },
      { t: '09:00', text: 'The team checks the winner on 100 fresh tickets it never saw: 84%. They ship it.' },
    ],
  },

  context: {
    style: 'Inner workflow vs. outer optimizer',
    how: 'There are two levels. Inside a candidate workflow, agents share context however that design says (pipeline, debate, etc.). The outer optimizer never reads the full conversations: it sees the workflow’s code, its scores, its costs and a few failure examples. That keeps the optimizer’s context small and focused on “what to change next”.',
    desks: [
      { agent: 'Meta-optimizer', items: ['Code of the best workflows so far', 'Their scores + costs', 'A few failed examples'] },
      { agent: 'Drafter (inside v7)', items: ['One ticket', 'Router’s category', 'Its own prompt'] },
      { agent: 'Evaluator', items: ['Outputs for 200 tickets', 'Ground-truth answers', 'Scoring rule'] },
    ],
    sample: 'workflow_v7 = Router >> Drafter >> FactChecker\nscore=0.86  cost=$0.04/ticket  parent=v4\nfailures: #17 wrong refund policy, #88 missed escalation\nnext idea: add Escalate node after FactChecker',
  },

  use: [
    'You have a reliable automated evaluation (100+ labelled examples or a strong metric).',
    'The task runs at high volume, so a few points of accuracy or cost really matter.',
    'You honestly do not know which architecture is best and want evidence, not intuition.',
  ],
  avoid: [
    'You have no trustworthy metric — the optimizer will happily optimise the wrong thing (reward hacking).',
    'Small, one-off tasks where the search costs far more than it could ever save.',
  ],
  pitfalls: [
    { risk: 'Overfitting: the workflow scores 95% on the validation set and flops on real traffic.', fix: 'Keep a separate held-out test set the optimizer never sees, and re-check on fresh data.' },
    { risk: 'Huge search bills: every candidate runs the full dataset.', fix: 'Evaluate on a small sample first, run only promising candidates on the full set, and set a hard budget.' },
    { risk: 'The winning workflow is a tangle nobody understands.', fix: 'Limit the search to readable building blocks (operators) and review the final code by hand.' },
  ],

  protocol: {
    mech: 'Workflow-as-code + search loop (MCTS / evolution / gradient-style)',
    detail: 'Workflows are expressed as code or graphs (AFlow: Python with operators like Generate, Review, Ensemble, Test; GPTSwarm: computational graphs with optimisable edges and prompts). The optimizer is itself an LLM that writes new code, executes it in a harness and reads back scores.',
  },

  evaluation: {
    how: 'Discovered workflows are scored on held-out splits of public benchmarks — HumanEval, MBPP, GSM8K, MATH, HotpotQA, DROP — and compared with hand-designed systems (CoT, self-consistency, debate) on both accuracy and cost. Strong papers also test transfer to new models or domains.',
    methods: ['Held-out benchmark accuracy', 'Cost–accuracy Pareto frontier', 'Transfer to unseen models/tasks'],
    refs: [
      { name: 'AFlow (arXiv:2410.10762)', url: 'https://arxiv.org/abs/2410.10762' },
      { name: 'MASS: Optimizing prompts and topologies (arXiv:2502.02533)', url: 'https://arxiv.org/abs/2502.02533' },
    ],
  },

  seenIn: [
    { name: 'AFlow (ICLR 2025)', type: 'paper', detail: 'Monte Carlo Tree Search over code-represented workflows; open-sourced in the MetaGPT / FoundationAgents ecosystem.', url: 'https://github.com/FoundationAgents/AFlow' },
    { name: 'GPTSwarm (ICML 2024)', type: 'framework', detail: 'Language agents as optimisable graphs: optimises node prompts and the edges between agents automatically.', url: 'https://github.com/metauto-ai/GPTSwarm' },
    { name: 'ADAS — Automated Design of Agentic Systems', type: 'paper', detail: 'Meta Agent Search: an LLM programs new agent designs in code and keeps an archive of the best.', url: 'https://arxiv.org/abs/2408.08435' },
    { name: 'DSPy (Stanford)', type: 'framework', detail: 'Compiles multi-module LM programs, automatically optimising each module’s prompts and examples against a metric.', url: 'https://dspy.ai' },
    { name: 'MaAS — Agentic Supernet', type: 'paper', detail: 'Searches a “supernet” of agent architectures and samples a query-specific system at run time.', url: 'https://arxiv.org/abs/2502.04180' },
  ],

  related: ['dynamic-pruning', 'dynamic-team-sizing', 'plan-and-execute', 'shadow-mode'],
},

/* ───────────────────────────── 26 ───────────────────────────── */
{
  id: 'context-isolation',
  n: 26,
  family: 6,
  name: 'Context Isolation & Compression (Subagent Funnel)',
  aka: ['Subagents', 'Context firewall', 'Compression funnel', 'Agents-as-tools'],
  level: 1,
  emoji: '🗂️',
  analogy: 'You send an assistant into a 500-page archive room; they read everything in there and come back to your clean desk with a single one-page memo.',
  summary: 'Messy, token-heavy exploration happens inside a sub-agent’s own private context window. Only a short, clean summary comes back to the lead agent, so the lead stays sharp instead of drowning in raw logs and search results.',

  diagram: {
    w: 840, h: 440,
    zones: [
      { x: 70,  y: 205, w: 180, h: 220, label: 'Private context 1' },
      { x: 330, y: 205, w: 180, h: 220, label: 'Private context 2' },
      { x: 590, y: 205, w: 180, h: 220, label: 'Private context 3' },
    ],
    nodes: [
      { id: 'lead', x: 420, y: 80,  w: 220, label: 'Lead agent', sub: 'clean ~5k-token desk', kind: 'lead' },
      { id: 's1',   x: 160, y: 255, label: 'Subagent 1', sub: 'reads K8s logs', kind: 'agent' },
      { id: 's2',   x: 420, y: 255, label: 'Subagent 2', sub: 'reads Git history', kind: 'agent' },
      { id: 's3',   x: 680, y: 255, label: 'Subagent 3', sub: 'reads DB metrics', kind: 'agent' },
      { id: 't1',   x: 160, y: 375, label: '50k log lines', sub: '~80k tokens', kind: 'tool' },
      { id: 't2',   x: 420, y: 375, label: 'Recent commits', sub: '~95k tokens', kind: 'tool' },
      { id: 't3',   x: 680, y: 375, label: 'Metrics DB', sub: '~60k tokens', kind: 'tool' },
    ],
    edges: [
      { from: 'lead', to: 's1', label: 'brief', step: 1, bend: -25 },
      { from: 'lead', to: 's2', step: 1, bend: -25 },
      { from: 'lead', to: 's3', step: 1, bend: -25 },
      { from: 's1', to: 't1', label: 'grep × 40', step: 2, both: true },
      { from: 's2', to: 't2', label: 'git log', step: 2, both: true },
      { from: 's3', to: 't3', label: 'queries', step: 2, both: true },
      { from: 's1', to: 'lead', label: 'memo ~500 tok', step: 3, bend: -25 },
      { from: 's2', to: 'lead', step: 3, bend: -25 },
      { from: 's3', to: 'lead', step: 3, bend: -25 },
    ],
  },

  steps: [
    'The lead agent writes a short, specific brief for each sub-agent: what to find, which tools to use, and what format to return.',
    'Each sub-agent explores in its own private context window — reading huge logs, commit histories or metrics. All that raw material stays inside its box.',
    'Each sub-agent returns only a compact memo (about 500 tokens) with findings, exact IDs and file paths. The lead combines three memos, not 235,000 tokens of raw data.',
  ],

  example: {
    title: 'Investigating a production outage',
    scenario: 'Checkout errors spike at 14:02. An on-call AI agent must find the root cause quickly without filling its own context with raw data.',
    timeline: [
      { t: '14:10', text: 'Lead sends three briefs: “search pod logs 13:50–14:10”, “list commits deployed today”, “check DB latency and connections”.' },
      { t: '14:14', text: 'Subagent 1 (after reading 50k log lines): “Connection-pool timeouts start 14:01:48 in checkout-api; error ECONNPOOL.”' },
      { t: '14:15', text: 'Subagent 2: “Commit a1b2c3 at 13:58 lowered DB pool size from 50 to 5 (config/db.yaml:12).” Subagent 3: “DB itself healthy.”' },
      { t: '14:16', text: 'Lead, still at ~5k tokens, connects the dots and proposes reverting a1b2c3.' },
    ],
  },

  context: {
    style: 'One-way funnel: brief down, summary up',
    how: 'Each sub-agent starts with a fresh, empty context containing only its brief — not the lead’s conversation, and not the other sub-agents’ work. Its tool calls and raw outputs live only in its own window and are thrown away when it finishes. The lead never sees those raw traces; it sees just the final returned memo, usually as the result of a tool call. Sub-agents do not see each other at all.',
    desks: [
      { agent: 'Lead agent', items: ['User’s request', 'Its plan', '3 short memos', 'No raw logs'] },
      { agent: 'Subagent 1', items: ['Its brief only', '40 grep results (private)', 'Its draft memo'] },
      { agent: 'Subagent 2', items: ['Its brief only', 'Commit diffs (private)', 'No idea Subagent 1 exists'] },
    ],
    sample: 'Task(subagent="log-reader", prompt="Find the first error in checkout-api\n  pods 13:50–14:10. Return ≤10 lines: timestamp, error code, file:line.")\n→ result: "14:01:48 ECONNPOOL timeout (pool=5) in checkout-api;\n  first seen pod checkout-7f9; 1,204 occurrences; see db/pool.ts:41"',
  },

  use: [
    'The task needs lots of reading, searching or trial-and-error that would flood one context window.',
    'The work splits into independent investigations whose results can be summarised.',
    'You want the main agent to stay focused over a long session (avoiding “context rot”).',
  ],
  avoid: [
    'Sub-tasks that need to see each other’s step-by-step edits to the same files — isolation hides that until they return.',
    'Tiny tasks where writing the brief and reading the summary costs more than just doing it.',
  ],
  pitfalls: [
    { risk: 'Lossy compression: the summary drops the one file path or error code that mattered, and the lead never knows.', fix: 'Ask sub-agents to keep exact quotes, IDs and paths, and to save full findings to a file the lead can open.' },
    { risk: 'Vague briefs: sub-agents duplicate each other or explore the wrong thing.', fix: 'Give each brief a clear goal, boundaries, tools to use, and an exact output format.' },
    { risk: 'Too many sub-agents for a simple question burn tokens for nothing.', fix: 'Scale the number of sub-agents to the difficulty: one for a lookup, several only for broad research.' },
  ],

  protocol: {
    mech: 'Sub-agent as a tool call (agents-as-tools)',
    detail: 'The lead calls a “spawn subagent” tool (e.g. Claude Code’s Task tool) with a prompt. The runtime starts a new model session with a fresh context and its own tool set, runs it to completion, and returns only its final message as the tool result. The parent’s context grows by just that message.',
  },

  evaluation: {
    how: 'Teams compare a single agent with a lead + sub-agents on research or debugging evals at equal budgets, measuring answer quality and tokens. Anthropic reports its multi-agent research system beat single-agent Claude Opus 4 by 90.2% on an internal research eval. Context-rot studies show why: accuracy falls as context grows.',
    methods: ['Research/debug task success (e.g. BrowseComp)', 'Lead-context tokens & total cost', 'Long-context degradation (context rot)'],
    refs: [
      { name: 'Anthropic — How we built our multi-agent research system', url: 'https://www.anthropic.com/engineering/multi-agent-research-system' },
      { name: 'Chroma — Context Rot', url: 'https://research.trychroma.com/context-rot' },
      { name: 'Lost in the Middle (arXiv:2307.03172)', url: 'https://arxiv.org/abs/2307.03172' },
    ],
  },

  seenIn: [
    { name: 'Anthropic multi-agent research system', type: 'product', detail: 'A lead researcher spawns subagents that search in parallel in their own context windows and return condensed findings.', url: 'https://www.anthropic.com/engineering/multi-agent-research-system' },
    { name: 'Anthropic — Effective context engineering', type: 'product', detail: 'Describes sub-agent architectures: each sub-agent may use tens of thousands of tokens but returns a 1–2k-token summary.', url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents' },
    { name: 'Claude Code subagents', type: 'product', detail: 'Each subagent runs in its own context window with a custom prompt and tools, returning only its result.', url: 'https://code.claude.com/docs/en/sub-agents' },
    { name: 'OpenAI Codex subagents', type: 'product', detail: 'Codex can spawn subagents for parallel or exploratory work so the main thread’s context stays clean.', url: 'https://developers.openai.com/codex/subagents' },
    { name: 'LangChain Deep Agents', type: 'framework', detail: 'A built-in task tool spawns subagents for “context quarantine”, keeping the main agent’s context clean.', url: 'https://docs.langchain.com/oss/python/deepagents/subagents' },
  ],

  related: ['orchestrator-worker', 'fan-out-fan-in', 'shared-scratchpad', 'generation-reset'],
},

/* ───────────────────────────── 27 ───────────────────────────── */
{
  id: 'shared-scratchpad',
  n: 27,
  family: 6,
  name: 'Shared Scratchpad & Externalized Memory (incl. Sleep-Time “Dreaming”)',
  aka: ['Agentic memory', 'NOTES.md', 'Sleep-time compute', 'Memory consolidation'],
  level: 2,
  emoji: '📓',
  analogy: 'A team project notebook kept outside anyone’s head: during the day everyone jots down verified facts, and overnight an archivist tidies the scribbles and files the lasting lessons into the company handbook.',
  summary: 'Important state lives outside the prompt in a structured, shared store — a notes file, state object or database — instead of in every agent’s chat history. Between sessions, a background “sleep-time” agent cleans it up and promotes only verified lessons into protected long-term memory.',

  diagram: {
    w: 860, h: 440,
    zones: [
      { x: 30, y: 30, w: 520, h: 270, label: 'During the run (writable)' },
      { x: 580, y: 95, w: 255, h: 330, label: 'Sleep time (between runs)' },
    ],
    nodes: [
      { id: 'a1',  x: 130, y: 100, label: 'Agent 1', sub: 'coder', kind: 'agent' },
      { id: 'a2',  x: 130, y: 235, label: 'Agent 2', sub: 'reviewer', kind: 'agent' },
      { id: 'pad', x: 400, y: 165, w: 210, h: 70, label: 'SCRATCHPAD.md', sub: 'facts · TODO · links', kind: 'store', icon: '📓' },
      { id: 'con', x: 705, y: 165, label: 'Consolidator', sub: 'runs while idle', kind: 'agent', icon: '🌙' },
      { id: 'kb',  x: 705, y: 350, w: 200, label: 'Long-term memory', sub: 'read-only for workers', kind: 'store' },
    ],
    edges: [
      { from: 'a1', to: 'pad', label: 'FACT + evidence', step: 1, bend: -20 },
      { from: 'pad', to: 'a2', label: 'read at turn start', step: 2, bend: -20 },
      { from: 'a2', to: 'pad', label: 'TODO done', step: 3, bend: -20 },
      { from: 'pad', to: 'con', label: 'between sessions', step: 4, dashed: true },
      { from: 'con', to: 'kb', label: 'verified lessons', step: 5 },
      { from: 'kb', to: 'a2', label: 'next session', step: 6, dashed: true, bend: 40 },
    ],
  },

  steps: [
    'Agent 1 discovers something important and writes it to the shared scratchpad as a short FACT with evidence — not as a chat message.',
    'At the start of its turn, Agent 2 reads the scratchpad (or just what changed) instead of replaying Agent 1’s whole conversation.',
    'Agent 2 finishes a TODO and updates the scratchpad, so the shared state is always current.',
    'When the run goes idle, a consolidation agent reads the whole scratchpad and the logs it points to — this is the sleep-time “dreaming” pass.',
    'It removes stale notes, resolves contradictions, and promotes only verified, lasting lessons into long-term memory.',
    'In the next session, every agent starts with that long-term memory — which ordinary workers can read but cannot overwrite.',
  ],

  example: {
    title: 'A coding team’s sprint notebook',
    scenario: 'Several coding agents work on a service over a week. They share a writable SCRATCHPAD.md and a read-only ARCHITECTURE.md.',
    timeline: [
      { t: 'Mon 10:00', text: 'Coder writes: “FACT: integration tests need REDIS_URL set — see logs/run-41.txt”.' },
      { t: 'Mon 15:00', text: 'Reviewer reads the pad at turn start, skips an hour of rediscovery, and marks “TODO: retry logic” as done.' },
      { t: 'Mon 23:00', text: 'Overnight, the consolidator merges duplicate notes, deletes 6 stale TODOs and proposes a new ARCHITECTURE.md section on Redis.' },
      { t: 'Tue 09:00', text: 'A brand-new agent joins and is productive in minutes — it reads ARCHITECTURE.md and a tidy pad, not 2,000 old messages.' },
    ],
  },

  context: {
    style: 'Externalised, structured, permissioned state',
    how: 'No agent sees another agent’s chat history. What they share is the scratchpad: short, typed entries (facts, decisions, open questions, pointers to raw files). Agents read it via tools at the start of a turn and write to it when they learn something. Long-term memory is visible to everyone but writable only by the consolidator (or a human), so one hallucinating worker cannot corrupt permanent knowledge.',
    desks: [
      { agent: 'Agent 2 (reviewer)', items: ['Its task', 'Current scratchpad', 'Long-term memory (read-only)', 'Not Agent 1’s chat'] },
      { agent: 'Consolidator', items: ['Whole scratchpad', 'Logs it points to', 'Long-term memory (write)'] },
      { agent: 'New agent next day', items: ['Long-term memory', 'Fresh, tidy scratchpad'] },
    ],
    sample: '## FACTS\n- tests need REDIS_URL (evidence: logs/run-41.txt:88)  @coder Mon 10:00\n## OPEN QUESTIONS\n- is the 30s timeout intended?  @reviewer\n## TODO\n- [x] retry logic   - [ ] update API docs',
  },

  use: [
    'Work spans many turns, several sessions or several days.',
    'Many agents need the same verified facts without re-reading huge logs.',
    'You want knowledge to accumulate across runs (long-term, organisational memory).',
  ],
  avoid: [
    'Short, single-turn tasks where the in-prompt state is already tiny.',
    'You cannot control who writes to shared memory — an open, unguarded store is a poisoning risk.',
  ],
  pitfalls: [
    { risk: 'Memory poisoning: an unverified guess is promoted to long-term memory and every future session inherits the bug.', fix: 'Require evidence for every promoted note, and make long-term memory read-only for regular workers.' },
    { risk: 'The scratchpad turns into a second chat log — long, noisy and unread.', fix: 'Use a fixed structure (FACTS / DECISIONS / TODO), cap entry length, and store details behind file pointers.' },
    { risk: 'Stale notes: old facts contradict the current code.', fix: 'Timestamp entries and let the sleep-time pass expire or reconcile anything not re-verified.' },
  ],

  protocol: {
    mech: 'Shared files / key-value store via tool calls',
    detail: 'Agents use memory tools (read, write, search) over a file such as NOTES.md, a typed state object, or a database. Examples: Anthropic’s memory tool (a /memories directory), LangGraph’s checkpointers and Store, Letta memory blocks shared between a main agent and a sleep-time agent.',
  },

  evaluation: {
    how: 'Memory is tested on long, multi-session tasks: can the agent still recall and correctly use facts from many sessions ago (LongMemEval, LoCoMo)? Sleep-time compute is measured by how much test-time compute it saves at equal accuracy — about 5× on Stateful GSM-Symbolic in the Letta paper.',
    methods: ['Long-term memory QA (LongMemEval, LoCoMo)', 'Test-time compute saved at equal accuracy', 'Memory-poisoning / stale-fact rate'],
    refs: [
      { name: 'Sleep-time Compute (arXiv:2504.13171)', url: 'https://arxiv.org/abs/2504.13171' },
      { name: 'LongMemEval (arXiv:2410.10813)', url: 'https://arxiv.org/abs/2410.10813' },
      { name: 'LoCoMo — very long-term conversational memory (arXiv:2402.17753)', url: 'https://arxiv.org/abs/2402.17753' },
    ],
  },

  seenIn: [
    { name: 'Letta sleep-time agents', type: 'framework', detail: 'A background sleep-time agent shares memory blocks with the main agent and reorganises memory while it is idle.', url: 'https://www.letta.com/blog/sleep-time-compute' },
    { name: 'MemGPT (Packer et al., 2023)', type: 'paper', detail: 'Treats the context window like RAM and external storage like disk, with the agent moving memories in and out itself.', url: 'https://arxiv.org/abs/2310.08560' },
    { name: 'Anthropic memory tool', type: 'product', detail: 'Lets Claude create, read and update files in a memory directory that persists between conversations.', url: 'https://docs.claude.com/en/docs/agents-and-tools/tool-use/memory-tool' },
    { name: 'LangGraph memory (checkpointers & Store)', type: 'framework', detail: 'Short-term thread state via checkpointers plus a long-term Store shared across threads.', url: 'https://docs.langchain.com/oss/python/langgraph/memory' },
    { name: 'Microsoft Agensh shared board', type: 'framework', detail: 'Peer coding agents keep durable, typed notes (CLAIM, FACT, FAIL) on a shared board instead of in each other’s chats.', url: 'https://github.com/microsoft/agensh' },
  ],

  related: ['blackboard', 'context-isolation', 'generation-reset', 'tool-return-piggybacking'],
},

]);
