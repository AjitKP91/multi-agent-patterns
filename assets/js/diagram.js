/* Animated, step-synchronised SVG diagram engine.
   A diagram is data: { w, h, zones:[], nodes:[], edges:[] }.
   Edges carry an optional `step` (1..N). The player walks the steps, lights up
   the edges/nodes of the current step and sends glowing "message" particles
   along them. Edges without a step carry slow ambient traffic. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const KIND = {
    user:  { icon: '👤', cls: 'k-user' },
    agent: { icon: '🤖', cls: 'k-agent' },
    lead:  { icon: '🧭', cls: 'k-lead' },
    store: { icon: '🗄️', cls: 'k-store' },
    tool:  { icon: '🛠️', cls: 'k-tool' },
    judge: { icon: '⚖️', cls: 'k-judge' },
    guard: { icon: '🛡️', cls: 'k-guard' },
    human: { icon: '🧑‍💼', cls: 'k-human' },
    model: { icon: '🧠', cls: 'k-model' },
    event: { icon: '⚡', cls: 'k-event' },
    doc:   { icon: '📄', cls: 'k-doc' },
  };
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(name, attrs, parent) {
    const n = document.createElementNS(NS, name);
    for (const k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  function clip(cx, cy, w, h, tx, ty) {
    const dx = tx - cx, dy = ty - cy;
    if (!dx && !dy) return [cx, cy];
    const sx = dx ? (w / 2 + 6) / Math.abs(dx) : Infinity;
    const sy = dy ? (h / 2 + 6) / Math.abs(dy) : Infinity;
    const s = Math.min(sx, sy);
    return [cx + dx * s, cy + dy * s];
  }

  function render(host, d, opts) {
    opts = opts || {};
    host.innerHTML = '';
    host.classList.add('dg');
    const W = d.w || 800, H = d.h || 420;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': opts.title || 'Pattern diagram', class: 'dg-svg' }, host);
    const uid = 'm' + Math.random().toString(36).slice(2, 8);
    const defs = el('defs', {}, svg);
    const mk = (id, cls) => {
      const m = el('marker', { id, viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M0,0 L10,5 L0,10 z', class: cls }, m);
    };
    mk(uid + 'a', 'dg-arrow');
    mk(uid + 'h', 'dg-arrow hot');
    const glow = el('filter', { id: uid + 'g', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
    el('feGaussianBlur', { stdDeviation: 3.2, result: 'b' }, glow);
    const fm = el('feMerge', {}, glow);
    el('feMergeNode', { in: 'b' }, fm); el('feMergeNode', { in: 'SourceGraphic' }, fm);

    // grid backdrop
    const gp = el('pattern', { id: uid + 'p', width: 24, height: 24, patternUnits: 'userSpaceOnUse' }, defs);
    el('circle', { cx: 1, cy: 1, r: 1, class: 'dg-dot' }, gp);
    el('rect', { x: 0, y: 0, width: W, height: H, fill: `url(#${uid}p)` }, svg);

    const gZones = el('g', {}, svg), gEdges = el('g', {}, svg), gLabels = el('g', {}, svg), gNodes = el('g', {}, svg), gPart = el('g', {}, svg);

    (d.zones || []).forEach(z => {
      el('rect', { x: z.x, y: z.y, width: z.w, height: z.h, rx: 18, class: 'dg-zone' + (z.tone ? ' ' + z.tone : '') }, gZones);
      const t = el('text', { x: z.x + 14, y: z.y + 20, class: 'dg-zone-label' }, gZones);
      t.textContent = z.label || '';
    });

    const nodes = {};
    (d.nodes || []).forEach((n, i) => {
      const k = KIND[n.kind] || KIND.agent;
      const w = n.w || 150, h = n.h || 58;
      nodes[n.id] = { ...n, w, h, el: null };
      const g = el('g', { class: `dg-node ${k.cls}`, transform: `translate(${n.x - w / 2},${n.y - h / 2})`, style: `--i:${i}` }, gNodes);
      el('rect', { width: w, height: h, rx: 14, class: 'dg-node-bg' }, g);
      el('rect', { width: w, height: h, rx: 14, class: 'dg-node-ring' }, g);
      const ic = el('text', { x: 14, y: h / 2 + 7, class: 'dg-icon' }, g);
      ic.textContent = n.icon || k.icon;
      const tx = 40;
      const lab = el('text', { x: tx, y: n.sub ? h / 2 - 3 : h / 2 + 5, class: 'dg-label' }, g);
      lab.textContent = n.label;
      if (n.sub) { const s = el('text', { x: tx, y: h / 2 + 14, class: 'dg-sub' }, g); s.textContent = n.sub; }
      nodes[n.id].el = g;
    });

    const edges = (d.edges || []).map((e, i) => {
      const a = nodes[e.from], b = nodes[e.to];
      if (!a || !b) { console.warn('diagram edge refers to missing node', e); return null; }
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      const bend = e.bend || 0;
      const cx = mx - (dy / len) * bend, cy = my + (dx / len) * bend;
      const p1 = clip(a.x, a.y, a.w, a.h, bend ? cx : b.x, bend ? cy : b.y);
      const p2 = clip(b.x, b.y, b.w, b.h, bend ? cx : a.x, bend ? cy : a.y);
      const dStr = `M${p1[0]},${p1[1]} Q${cx},${cy} ${p2[0]},${p2[1]}`;
      const path = el('path', { d: dStr, class: 'dg-edge' + (e.dashed ? ' dashed' : ''), 'marker-end': `url(#${uid}a)` }, gEdges);
      if (e.both) path.setAttribute('marker-start', `url(#${uid}a)`);
      let lab = null;
      if (e.label) {
        const lx = 0.25 * p1[0] + 0.5 * cx + 0.25 * p2[0];
        const ly = 0.25 * p1[1] + 0.5 * cy + 0.25 * p2[1];
        lab = el('g', { class: 'dg-elabel', transform: `translate(${lx},${ly})` }, gLabels);
        const t = el('text', { x: 0, y: 4, 'text-anchor': 'middle' }, lab);
        t.textContent = e.label;
        // measure later (after attach) to size the pill
        lab._t = t;
      }
      return { ...e, i, path, lab, len: 0 };
    }).filter(Boolean);

    // size label pills now that the svg is in the DOM
    requestAnimationFrame(() => {
      edges.forEach(e => {
        e.len = e.path.getTotalLength();
        if (e.lab) {
          let bb; try { bb = e.lab._t.getBBox(); } catch (_) { bb = { width: 60, height: 14 }; }
          const r = el('rect', { x: -bb.width / 2 - 8, y: -bb.height / 2 - 3, width: bb.width + 16, height: bb.height + 6, rx: 9 }, null);
          e.lab.insertBefore(r, e.lab._t);
        }
      });
    });

    const maxStep = edges.reduce((m, e) => Math.max(m, e.step || 0), 0);
    let cur = maxStep ? 1 : 0, playing = !reduced, visible = true, raf = 0, stepT0 = performance.now();
    const STEP_MS = opts.stepMs || 2600;
    const listeners = [];
    const particles = [];

    function spawn(e, hot) {
      const c = el('circle', { r: hot ? 5.5 : 3, class: 'dg-particle' + (hot ? ' hot' : ''), filter: `url(#${uid}g)` }, gPart);
      particles.push({ e, c, t0: performance.now(), dur: hot ? 1250 : 3200 + Math.random() * 1500, hot });
    }

    function applyStep() {
      const activeNodes = new Set();
      edges.forEach(e => {
        const on = maxStep && e.step === cur;
        e.path.classList.toggle('hot', !!on);
        e.path.classList.toggle('dim', !!(maxStep && e.step && e.step !== cur));
        e.path.setAttribute('marker-end', `url(#${uid}${on ? 'h' : 'a'})`);
        if (e.both) e.path.setAttribute('marker-start', `url(#${uid}${on ? 'h' : 'a'})`);
        if (e.lab) e.lab.classList.toggle('hot', !!on);
        if (on) { activeNodes.add(e.from); activeNodes.add(e.to); }
      });
      Object.values(nodes).forEach(n => {
        n.el.classList.toggle('hot', activeNodes.has(n.id));
        n.el.classList.toggle('dim', !!(maxStep && activeNodes.size && !activeNodes.has(n.id)));
      });
      listeners.forEach(f => f(cur, maxStep));
    }

    let lastHotSpawn = 0, lastAmbient = 0;
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      if (playing && maxStep && now - stepT0 > STEP_MS) { cur = cur % maxStep + 1; stepT0 = now; applyStep(); lastHotSpawn = 0; }
      if (!reduced) {
        if (maxStep && now - lastHotSpawn > 620) {
          edges.filter(e => e.step === cur).forEach(e => spawn(e, true));
          lastHotSpawn = now;
        }
        if (now - lastAmbient > 900) {
          const amb = edges.filter(e => !e.step);
          if (amb.length) spawn(amb[Math.floor(Math.random() * amb.length)], false);
          lastAmbient = now;
        }
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        let t = (now - p.t0) / p.dur;
        if (t >= 1 || !p.e.len) { p.c.remove(); particles.splice(i, 1); continue; }
        const ease = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const pt = p.e.path.getPointAtLength(ease * p.e.len);
        p.c.setAttribute('cx', pt.x); p.c.setAttribute('cy', pt.y);
        p.c.setAttribute('opacity', Math.min(1, Math.sin(Math.PI * t) * 1.6));
      }
    }

    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0.15 }) : null;
    if (io) io.observe(host);
    requestAnimationFrame(() => { applyStep(); raf = requestAnimationFrame(frame); });

    return {
      maxStep,
      get step() { return cur; },
      get playing() { return playing; },
      play() { playing = true; stepT0 = performance.now(); },
      pause() { playing = false; },
      toggle() { playing ? this.pause() : this.play(); return playing; },
      go(i) { if (!maxStep) return; cur = ((i - 1 + maxStep) % maxStep) + 1; stepT0 = performance.now(); lastHotSpawn = 0; applyStep(); },
      next() { this.go(cur + 1); },
      prev() { this.go(cur - 1); },
      onStep(f) { listeners.push(f); },
      destroy() { cancelAnimationFrame(raf); if (io) io.disconnect(); },
    };
  }

  window.APDiagram = { render, KIND };
})();
