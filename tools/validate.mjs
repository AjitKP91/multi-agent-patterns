// Validates pattern data files. Usage: node tools/validate.mjs file1.js [file2.js ...]
import fs from 'node:fs';
import vm from 'node:vm';
const IDS = 'sequential-pipeline router-triage fan-out-fan-in plan-and-execute sop-assembly-line orchestrator-worker hierarchical-teams ledger-orchestrator model-cascade handoff-swarm group-chat blackboard event-pub-sub contract-net market-allocation stigmergy generator-critic multi-agent-debate voting-consensus mixture-of-agents red-blue-team racing-judge dynamic-pruning dynamic-team-sizing meta-orchestration context-isolation shared-scratchpad tool-return-piggybacking isolated-worktrees generation-reset dual-llm guardrail-gate saga-rollback approval-gate human-escalation shadow-mode'.split(' ');
const FAM = n => n <= 5 ? 1 : n <= 9 ? 2 : n <= 16 ? 3 : n <= 22 ? 4 : n <= 25 ? 5 : n <= 30 ? 6 : n <= 33 ? 7 : 8;
const KINDS = 'user agent lead store tool judge guard human model event doc'.split(' ');
const files = process.argv.slice(2);
const ctx = { window: {} }; vm.createContext(ctx);
let errors = 0, warns = 0;
const err = (p, m) => { errors++; console.log(`ERROR [${p}] ${m}`); };
const warn = (p, m) => { warns++; console.log(`warn  [${p}] ${m}`); };
for (const f of files) {
  try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }); }
  catch (e) { err(f, 'JS does not parse/run: ' + e.message); }
}
const list = ctx.window.AP_PATTERNS || [];
const seen = new Set();
for (const p of list) {
  const id = p.id || '?';
  if (!IDS.includes(id)) err(id, 'unknown id');
  if (seen.has(id)) err(id, 'duplicate id'); seen.add(id);
  if (IDS.indexOf(id) + 1 !== p.n) err(id, `n should be ${IDS.indexOf(id) + 1}`);
  if (p.family !== FAM(p.n)) err(id, `family should be ${FAM(p.n)}`);
  for (const k of ['name', 'analogy', 'summary', 'emoji']) if (!p[k] || typeof p[k] !== 'string') err(id, `missing ${k}`);
  if (![1, 2, 3].includes(p.level)) err(id, 'level must be 1..3');
  if (!Array.isArray(p.aka)) err(id, 'aka must be array');
  const d = p.diagram || {};
  if (!d.w || !d.h || !Array.isArray(d.nodes) || !Array.isArray(d.edges)) { err(id, 'diagram needs w,h,nodes,edges'); continue; }
  const nodes = {};
  for (const n of d.nodes) {
    nodes[n.id] = n;
    const w = n.w || 150, h = n.h || 58;
    if (!KINDS.includes(n.kind)) err(id, `node ${n.id} bad kind ${n.kind}`);
    if (n.x - w / 2 < 15 || n.y - h / 2 < 15 || n.x + w / 2 > d.w - 15 || n.y + h / 2 > d.h - 15) err(id, `node ${n.id} outside diagram bounds`);
    if ((n.label || '').length > 20) warn(id, `node ${n.id} label long (${n.label.length})`);
    if ((n.sub || '').length > 24) warn(id, `node ${n.id} sub long (${n.sub.length})`);
  }
  const arr = d.nodes;
  for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) {
    const a = arr[i], b = arr[j];
    if (Math.abs(a.x - b.x) < ((a.w || 150) + (b.w || 150)) / 2 + 10 && Math.abs(a.y - b.y) < ((a.h || 58) + (b.h || 58)) / 2 + 10) err(id, `nodes ${a.id} and ${b.id} overlap`);
  }
  let maxStep = 0;
  for (const e of d.edges) {
    if (!nodes[e.from] || !nodes[e.to]) err(id, `edge ${e.from}->${e.to} references missing node`);
    if ((e.label || '').length > 20) warn(id, `edge label long: "${e.label}"`);
    if (e.step) maxStep = Math.max(maxStep, e.step);
  }
  if (!Array.isArray(p.steps) || !p.steps.length) err(id, 'steps missing');
  else if (maxStep !== p.steps.length) err(id, `steps.length ${p.steps.length} != max edge step ${maxStep}`);
  for (let s = 1; s <= maxStep; s++) if (!d.edges.some(e => e.step === s)) err(id, `no edge for step ${s}`);
  const ex = p.example || {};
  if (!ex.title || !ex.scenario || !Array.isArray(ex.timeline) || ex.timeline.length < 3) err(id, 'example needs title, scenario, timeline(>=3)');
  const c = p.context || {};
  if (!c.style || !c.how || !Array.isArray(c.desks) || c.desks.length < 2 || !c.sample) err(id, 'context needs style, how, desks(>=2), sample');
  for (const k of ['use', 'avoid']) if (!Array.isArray(p[k]) || p[k].length < 2) err(id, `${k} needs >=2 items`);
  if (!Array.isArray(p.pitfalls) || p.pitfalls.length < 2 || p.pitfalls.some(x => !x.risk || !x.fix)) err(id, 'pitfalls need risk+fix');
  if (!p.protocol || !p.protocol.mech || !p.protocol.detail) err(id, 'protocol needs mech+detail');
  const ev = p.evaluation || {};
  if (!ev.how || !Array.isArray(ev.methods) || !Array.isArray(ev.refs) || !ev.refs.length) err(id, 'evaluation needs how, methods, refs');
  else if (ev.how.length > 520) warn(id, `evaluation.how is long (${ev.how.length} chars; keep ≤ ~450)`);
  for (const r of ev.refs || []) if (!/^https?:\/\//.test(r.url || '')) err(id, `bad eval ref url ${r.url}`);
  if (!Array.isArray(p.seenIn) || p.seenIn.length < 3) err(id, 'seenIn needs >=3');
  for (const s of p.seenIn || []) {
    if (!s.name || !s.detail || !/^https?:\/\//.test(s.url || '')) err(id, `seenIn entry incomplete: ${s.name}`);
    if (!['framework', 'product', 'paper', 'classic'].includes(s.type)) err(id, `seenIn bad type ${s.type}`);
  }
  for (const r of p.related || []) if (!IDS.includes(r)) err(id, `related unknown id ${r}`);
}
console.log(`\n${list.length} patterns checked: ${errors} errors, ${warns} warnings`);
process.exit(errors ? 1 : 0);
