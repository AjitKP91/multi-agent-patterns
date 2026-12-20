(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FAMS = window.AP_FAMILIES;
  const famOf = n => FAMS.find(f => f.n === n) || FAMS[0];
  const ORDER = window.AP_IDS;
  const PATTERNS = (window.AP_PATTERNS || []).slice().sort((a, b) => a.n - b.n);
  const byId = Object.fromEntries(PATTERNS.map(p => [p.id, p]));
  const LEVEL = ['', 'Beginner', 'Intermediate', 'Advanced'];
  const app = $('#app');
  let activeDiagrams = [];
  let cleanup = [];

  /* ---------------- progress ---------------- */
  const store = {
    get() { try { return new Set(JSON.parse(localStorage.getItem('ap-learned') || '[]')); } catch (_) { return new Set(); } },
    set(s) { localStorage.setItem('ap-learned', JSON.stringify([...s])); },
  };
  function updateXP() {
    const s = store.get();
    const n = [...s].filter(id => byId[id]).length;
    const total = PATTERNS.length || 36;
    $('#xpText').textContent = `${n}/${total}`;
    $('#xpRing').style.strokeDashoffset = 97.4 * (1 - n / total);
    $$('.side-link[data-id]').forEach(a => a.classList.toggle('is-done', s.has(a.dataset.id)));
  }
  function markLearned(id, quiet) {
    const s = store.get();
    if (s.has(id)) return false;
    s.add(id); store.set(s); updateXP();
    const n = s.size;
    const p = byId[id];
    const fam = p && famOf(p.family);
    const famDone = fam && PATTERNS.filter(x => x.family === fam.n).every(x => s.has(x.id));
    if (!quiet) {
      if (n === PATTERNS.length) { toast('🏆 All 36 patterns learned. You are a multi-agent architect!'); confetti(160); }
      else if (famDone) { toast(`🎉 Family complete: ${fam.name}!`); confetti(90); }
      else toast(`✅ Learned! ${n} of ${PATTERNS.length} patterns`);
    }
    return true;
  }
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2800);
  }
  function confetti(count) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = FAMS.map(f => f.color);
    for (let i = 0; i < count; i++) {
      const c = document.createElement('i');
      c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = 1.8 + Math.random() * 2.2 + 's';
      c.style.animationDelay = Math.random() * .4 + 's';
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 4800);
    }
  }

  /* ---------------- sidebar ---------------- */
  function buildSidebar() {
    const sb = $('#sidebar');
    let h = `<div class="side-group"><div class="side-title"><i style="--c:var(--accent-2)"></i>Start here</div>
      <a class="side-link" href="#/" data-route="/">🏠 Home</a>
      <a class="side-link" href="#/basics" data-route="/basics">🌱 What is a multi-agent system?</a>
      <a class="side-link" href="#/patterns" data-route="/patterns">🗺️ Map of all 36 patterns</a></div>`;
    FAMS.forEach(f => {
      h += `<div class="side-group"><div class="side-title" style="--c:${f.color}"><i></i>${f.n}. ${esc(f.short)}</div>`;
      PATTERNS.filter(p => p.family === f.n).forEach(p => {
        h += `<a class="side-link" style="--c:${f.color}" href="#/p/${p.id}" data-id="${p.id}"><span class="num">${p.n}</span>${esc(shortName(p.name))}<span class="done">✓</span></a>`;
      });
      h += `</div>`;
    });
    h += `<div class="side-group"><div class="side-title"><i style="--c:var(--warn)"></i>Big picture</div>
      <a class="side-link" href="#/choose" data-route="/choose">⭐ Golden rules & choosing</a>
      <a class="side-link" href="#/protocols" data-route="/protocols">🔌 Protocols & communication</a>
      <a class="side-link" href="#/failures" data-route="/failures">💥 Why systems fail</a>
      <a class="side-link" href="#/glossary" data-route="/glossary">📖 Glossary & references</a></div>`;
    sb.innerHTML = h;
    sb.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  }
  const shortName = n => n.split(/\s[\/(]/)[0].replace(/\s*\(.*\)$/, '');
  function setActiveNav(route, id) {
    $$('.side-link').forEach(a => a.classList.toggle('active', id ? a.dataset.id === id : a.dataset.route === route));
    $$('.pill-link').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + route));
    const act = $('.side-link.active');
    if (act) act.scrollIntoView({ block: 'nearest' });
  }
  function closeMenu() { $('#sidebar').classList.remove('open'); $('#scrim').classList.remove('open'); }

  /* ---------------- helpers ---------------- */
  function footer() {
    return `<footer class="foot reveal">Made for curious beginners · ${PATTERNS.length} patterns · animated diagrams ·
      <a href="#/glossary">references</a> · progress is stored only in your browser.</footer>`;
  }
  function chipFam(f) { return `<a class="chip fam" style="--c:${f.color}" href="#/patterns/${f.n}">${f.icon} ${esc(f.name)}</a>`; }
  function lvlDots(l, c) { return `<span class="lvl" style="--c:${c}">${[1, 2, 3].map(i => `<i class="${i <= l ? 'on' : ''}"></i>`).join('')}</span>`; }
  function hl(code) {
    return esc(code)
      .replace(/(^|\s)(\/\/[^\n]*)/gm, '$1<span class="c">$2</span>')
      .replace(/(&quot;[^&\n]*?&quot;)/g, '<span class="s">$1</span>')
      .replace(/^(\[[^\]\n]{1,60}\])/gm, '<span class="t">$1</span>')
      .replace(/\b(true|false|null|FACT|FAIL|CLAIM|PATCH_SUMMARY|PATCH|OBSERVED|SUGGESTION|APPROVE|REJECT|PASS|BLOCK)\b/g, '<span class="k">$1</span>');
  }
  function pcard(p) {
    const f = famOf(p.family);
    const done = store.get().has(p.id);
    return `<a class="p-card reveal" style="--c:${f.color}" href="#/p/${p.id}" data-search="${esc((p.name + ' ' + p.aka.join(' ') + ' ' + p.summary + ' ' + p.seenIn.map(s => s.name).join(' ')).toLowerCase())}" data-fam="${p.family}">
      <div class="top"><span class="n">#${String(p.n).padStart(2, '0')}</span>${lvlDots(p.level, f.color)}<span class="emo">${p.emoji}</span></div>
      <h4>${esc(p.name)}</h4><p>${esc(p.analogy)}</p>
      <div class="meta"><span>${esc(f.short)}</span>·<span>${LEVEL[p.level]}</span>${done ? '<span class="done-tag">✓ learned</span>' : ''}</div></a>`;
  }

  /* ---------------- pages ---------------- */
  function pageHome() {
    const fams = FAMS.map(f => `<a class="fam-card reveal" style="--c:${f.color}" href="#/patterns/${f.n}"><span class="rng">#${f.range[0]}–${f.range[1]}</span><span class="ic">${f.icon}</span><h4>${esc(f.name)}</h4><p>${esc(f.blurb)}</p></a>`).join('');
    const levels = window.AP_LEVELS.map(l => {
      const href = l.href || (l.families.length ? `#/p/${(PATTERNS.find(p => p.family === l.families[0]) || {}).id}` : '#/patterns');
      const chips = l.families.map(n => { const f = famOf(n); return `<span class="chip fam" style="--c:${f.color}">${f.icon} ${esc(f.short)}</span>`; }).join('');
      return `<a class="level reveal" href="${href}"><span class="lv">L${l.n}</span><div><h4>${esc(l.title)}</h4><p>${esc(l.sub)}</p></div><div class="chips">${chips}</div></a>`;
    }).join('');
    const refCount = PATTERNS.reduce((n, p) => n + p.seenIn.length + (p.evaluation ? p.evaluation.refs.length : 0), 0);
    return `
      <section class="hero">
        <div class="hero-inner">
          <span class="eyebrow"><span class="dot"></span> A free, visual field guide for beginners</span>
          <h1><span class="grad">Multi-Agent System</span><br/>Patterns</h1><p class="tagline">Many minds. One goal.</p>
          <p class="lead">A beginner's guide to multi-agent AI: how AI agents team up to <span class="typed" id="typed">research faster</span><br/>— through ${PATTERNS.length} design patterns, each with an animated diagram, a real example and where it is used today.</p>
          <div class="cta-row"><a class="btn primary" href="#/basics">Start from zero <span class="arrow">→</span></a><a class="btn" href="#/patterns">Explore all ${PATTERNS.length} patterns</a></div>
        </div><div class="scroll-cue">scroll ↓</div></section>
      <div class="stats">
        <div class="stat-tile reveal"><b data-count="${PATTERNS.length}">0</b><span>design patterns</span></div>
        <div class="stat-tile reveal"><b data-count="8">0</b><span>pattern families</span></div>
        <div class="stat-tile reveal"><b data-count="${PATTERNS.length}">0</b><span>animated diagrams</span></div>
        <div class="stat-tile reveal"><b data-count="${refCount}">0</b><span>real-world references</span></div>
      </div>
      <div class="page wide" style="padding-top:20px">
        <div class="section-head reveal"><span class="kicker">Your learning path</span><h2>From “what is an agent?” to production-grade teams</h2><p class="muted">Simple first, then deeper. Each level builds on the one before. Your progress is saved as you go.</p></div>
        <div class="journey">${levels}</div>
        <div class="section-head reveal"><span class="kicker">8 families</span><h2>Every way agents can work together</h2></div>
        <div class="fam-grid">${fams}</div>
        <div class="section-head reveal" style="margin-top:90px"><span class="kicker">Every pattern page answers</span><h2>The same 8 questions, every time</h2></div>
        <div class="grid4">
          ${[['🎬', 'How does it work?', 'An animated, step-by-step diagram you can play and pause.'], ['🍳', 'A concrete example', 'A realistic scenario with a timeline.'], ['🧠', 'Who sees what?', 'Exactly how context is shared — every agent\'s “desk”.'], ['🚦', 'When to use it — or not', 'Clear green and red lights.'], ['⚠️', 'What to watch out for', 'Real pitfalls, each with a fix.'], ['🔌', 'How agents talk', 'The communication mechanism or protocol.'], ['📏', 'How it is evaluated', 'Methods, metrics and further reading.'], ['🌍', 'Where it is used', 'Real frameworks, products and papers — with links.']].map(x => `<div class="mini-card reveal"><span>${x[0]}</span><b>${x[1]}</b><p>${x[2]}</p></div>`).join('')}
        </div>
        <div class="cta-row reveal" style="margin-top:60px"><a class="btn primary" href="#/basics">Begin the journey <span class="arrow">→</span></a></div>
      </div>${footer()}`;
  }

  function pagePatterns(fam) {
    const filters = `<button class="filter ${!fam ? 'on' : ''}" data-f="0">All ${PATTERNS.length}</button>` + FAMS.map(f => `<button class="filter ${fam === f.n ? 'on' : ''}" style="--c:${f.color}" data-f="${f.n}">${f.icon} ${esc(f.short)}</button>`).join('');
    const groups = FAMS.map(f => `<section class="fam-sec" data-fam="${f.n}"><div class="block-title reveal" style="--fam:${f.color};margin-top:34px"><span class="ico">${f.icon}</span><h2>${f.n}. ${esc(f.name)}<small>${esc(f.blurb)}</small></h2></div>
      <div class="p-grid">${PATTERNS.filter(p => p.family === f.n).map(pcard).join('')}</div></section>`).join('');
    return `<div class="page wide"><div class="explorer-head"><div><div class="chapter-head" style="margin:0"><span class="kicker">The map</span><h1>All ${PATTERNS.length} patterns</h1><p>Ordered from simple to advanced. Hover a card, pick a family, or search.</p><p class="muted note">Not every pattern needs many autonomous agents. Some — like a prompt chain, a model cascade or an approval gate — are workflow patterns that also work around a single agent; they are here because multi-agent systems are built from them.</p></div></div>
      <input class="find" id="find" placeholder="Filter by name, idea or tool…" /></div>
      <div class="filters" id="filters">${filters}</div><div id="groups">${groups}</div><div class="empty" id="empty" hidden>No pattern matches that search.</div></div>${footer()}`;
  }
  function wirePatterns(fam) {
    let cur = fam || 0;
    const apply = () => {
      const q = ($('#find').value || '').toLowerCase().trim();
      let shown = 0;
      $$('.fam-sec').forEach(sec => {
        let any = false;
        $$('.p-card', sec).forEach(c => {
          const ok = (!cur || +c.dataset.fam === cur) && (!q || c.dataset.search.includes(q));
          c.style.display = ok ? '' : 'none'; if (ok) { any = true; shown++; }
        });
        sec.style.display = any ? '' : 'none';
      });
      $('#empty').hidden = !!shown;
    };
    $('#filters').addEventListener('click', e => {
      const b = e.target.closest('.filter'); if (!b) return;
      cur = +b.dataset.f; $$('.filter').forEach(x => x.classList.toggle('on', x === b));
      history.replaceState(null, '', cur ? `#/patterns/${cur}` : '#/patterns'); apply();
    });
    $('#find').addEventListener('input', apply);
    apply();
    tiltCards();
  }

  function pagePattern(p) {
    const f = famOf(p.family);
    const i = PATTERNS.indexOf(p);
    const prev = PATTERNS[i - 1], next = PATTERNS[i + 1];
    const done = store.get().has(p.id);
    const ev = p.evaluation || { how: '', methods: [], refs: [] };
    const sections = [['how', 'How it works', 'How it works — animated diagram'], ['example', 'Example', 'A concrete example'], ['context', 'Context', 'How context is shared'], ['when', 'When to use', 'When to use it — and when not to'], ['watch', 'Watch out', 'What to watch out for'], ['talk', 'Protocol & eval', 'How agents talk & how it\'s evaluated'], ['seen', 'Real world', 'Where it is used in the real world'], ['next', 'Recap', 'Mark as learned & next pattern']];
    return `<div class="page" style="--fam:${f.color}">
      <div class="crumbs"><a href="#/patterns">Patterns</a>›<a href="#/patterns/${f.n}">${esc(f.name)}</a>›<span>#${p.n}</span></div>
      <header class="p-hero reveal in"><span class="big-emo">${p.emoji}</span>
        <div class="badges"><span class="chip fam" style="--c:${f.color}">Pattern ${p.n} of ${PATTERNS.length}</span>${chipFam(f)}<span class="chip">${lvlDots(p.level, f.color)} ${LEVEL[p.level]}</span></div>
        <h1>${esc(p.name)}</h1>
        ${p.aka.length ? `<div class="aka">Also known as: ${p.aka.map(esc).join(' · ')}</div>` : ''}
        <p class="summary">${esc(p.summary)}</p></header>
      <div class="analogy reveal"><span class="q">💡</span><div><b>In everyday terms</b>${esc(p.analogy)}</div></div>
      ${secNav(`#/p/${p.id}`, sections)}

      <section class="block" id="s-how"><div class="block-title reveal"><span class="ico">🎬</span><h2>How it works<small>Press play, or click any step to jump to it</small></h2></div>
        <div class="diagram-card reveal" id="dgCard"><div class="dg-tools"><span class="swipe-hint">↔ Swipe sideways to see all of it</span><button class="fs-btn" type="button" aria-label="Open the diagram full screen">⤢ Full screen</button></div><div id="dg"></div>
          <div class="player"><button class="play" id="pPlay" aria-label="Play or pause">❚❚</button><button id="pPrev" aria-label="Previous step">‹</button><button id="pNext" aria-label="Next step">›</button>
            <div class="cap" id="pCap"></div><div class="dots" id="pDots"></div></div>
          <div class="legend"><span>● moving dots = messages / data</span><span>— solid = main flow</span><span>- - dashed = optional / background</span></div></div>
        <div class="steps" id="steps" style="margin-top:16px">${p.steps.map((s, k) => `<div class="step reveal" data-k="${k + 1}"><span class="sn">${k + 1}</span><p>${esc(s)}</p></div>`).join('')}</div></section>

      <section class="block" id="s-example"><div class="block-title reveal"><span class="ico">🍳</span><h2>A concrete example</h2></div>
        <p class="muted note">📝 Illustrative scenario — names, times and numbers are made up to explain the idea. Research results are in “How it's evaluated” below.</p>
        <div class="example"><div class="scenario reveal"><h3>${esc(p.example.title)}</h3><p>${esc(p.example.scenario)}</p></div>
        <div class="timeline">${p.example.timeline.map(t => `<div class="tl reveal"><time>${esc(t.t)}</time><p>${esc(t.text)}</p></div>`).join('')}</div></div></section>

      <section class="block" id="s-context"><div class="block-title reveal"><span class="ico">🧠</span><h2>How context is shared<small>Who sees what — the most important design decision</small></h2></div>
        <div class="card reveal"><span class="ctx-style">🔗 ${esc(p.context.style)}</span><p style="margin:0">${esc(p.context.how)}</p>
          <div class="desks">${p.context.desks.map(d => `<div class="desk"><header><i></i>🗂️ ${esc(d.agent)}'s desk</header><ul>${d.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
          <div class="code" data-label="what actually gets passed">${hl(p.context.sample)}</div></div></section>

      <section class="block" id="s-when"><div class="block-title reveal"><span class="ico">🚦</span><h2>When to use it — and when not to</h2></div>
        <div class="two-col"><div class="pro-card reveal"><h4>✅ Use it when…</h4><ul>${p.use.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="con-card reveal"><h4>⛔ Avoid it when…</h4><ul>${p.avoid.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div></section>

      <section class="block" id="s-watch"><div class="block-title reveal"><span class="ico">⚠️</span><h2>What to watch out for</h2></div>
        <div class="pitfalls">${p.pitfalls.map(x => `<div class="pitfall reveal"><div class="risk"><b>Risk</b>${esc(x.risk)}</div><div class="fix"><b>Fix</b>${esc(x.fix)}</div></div>`).join('')}</div></section>

      <section class="block" id="s-talk"><div class="block-title reveal"><span class="ico">🔌</span><h2>How agents talk & how it's evaluated</h2></div>
        <div class="duo"><div class="card proto-card reveal"><div class="chip" style="margin-bottom:10px">Communication</div><div class="mech">${esc(p.protocol.mech)}</div><p>${esc(p.protocol.detail)}</p><a class="refs" href="#/protocols" style="color:var(--accent-2);font-size:13.5px;text-decoration:none">All protocols explained →</a></div>
        <div class="card eval-card reveal"><div class="chip" style="margin-bottom:10px">📏 How it's evaluated</div><p>${esc(ev.how)}</p>
          <div class="methods">${ev.methods.map(m => `<span class="chip">${esc(m)}</span>`).join('')}</div>
          <div class="refs">${ev.refs.map(r => `<a href="${esc(r.url)}" target="_blank" rel="noopener">📄 ${esc(r.name)} ↗</a>`).join('')}</div></div></div></section>

      <section class="block" id="s-seen"><div class="block-title reveal"><span class="ico">🌍</span><h2>Where it is used in the real world</h2></div>
        <div class="seen">${p.seenIn.map(s => `<a class="reveal" href="${esc(s.url)}" target="_blank" rel="noopener"><span class="ty ${esc(s.type)}">${esc(s.type)}</span><b>${esc(s.name)}</b><p>${esc(s.detail)}</p><span class="go">${esc(hostOf(s.url))} ↗</span></a>`).join('')}</div>
        ${p.related && p.related.length ? `<h4 style="margin-top:26px">Related patterns</h4><div class="related">${p.related.filter(r => byId[r]).map(r => { const q = byId[r], qf = famOf(q.family); return `<a class="chip" style="--c:${qf.color}" href="#/p/${q.id}">${q.emoji} #${q.n} ${esc(shortName(q.name))}</a>`; }).join('')}</div>` : ''}</section>

      <section id="s-next"><div class="learned reveal"><div><h3>${done ? 'You have learned this one ✨' : 'Got it?'}</h3><p>Mark this pattern as learned to track your progress through all ${PATTERNS.length}.</p></div>
        <button class="btn ${done ? 'is-done' : 'primary'}" id="learnBtn">${done ? '✓ Learned' : 'Mark as learned'}</button></div>
      <div class="pn">${prev ? `<a class="reveal" href="#/p/${prev.id}"><small>← Previous</small><b>${prev.emoji} ${esc(shortName(prev.name))}</b></a>` : `<a class="reveal" href="#/basics"><small>← Back to</small><b>🌱 The basics</b></a>`}
        ${next ? `<a class="next reveal" href="#/p/${next.id}" data-learn="${p.id}"><small>Next →</small><b>${next.emoji} ${esc(shortName(next.name))}</b></a>` : `<a class="next reveal" href="#/choose" data-learn="${p.id}"><small>Next →</small><b>⭐ Golden rules & choosing</b></a>`}</div></section>
    </div>${footer()}`;
  }
  const hostOf = u => { try { return new URL(u).host.replace(/^www\./, ''); } catch (_) { return 'link'; } };

  function wirePattern(p) {
    const ctrl = window.APDiagram.render($('#dg'), p.diagram, { title: p.name + ' diagram' });
    activeDiagrams.push(ctrl);
    wireFullscreenButton($('#dgCard'), ctrl, p.diagram, p.steps, p.name, famOf(p.family).color);
    const cap = $('#pCap'), dots = $('#pDots'), steps = $$('.step');
    dots.innerHTML = p.steps.map((_, k) => `<i data-k="${k + 1}"></i>`).join('');
    const playBtn = $('#pPlay');
    const sync = cur => {
      cap.innerHTML = `<span><b style="color:var(--fam-ink)">Step ${cur}/${p.steps.length}</b> — ${esc(p.steps[cur - 1] || '')}</span>`;
      $$('i', dots).forEach(d => d.classList.toggle('on', +d.dataset.k === cur));
      steps.forEach(s => s.classList.toggle('on', +s.dataset.k === cur));
    };
    ctrl.onStep(sync);
    if (!ctrl.playing) playBtn.textContent = '▶';
    playBtn.onclick = () => { playBtn.textContent = ctrl.toggle() ? '❚❚' : '▶'; };
    $('#pNext').onclick = () => { ctrl.pause(); playBtn.textContent = '▶'; ctrl.next(); };
    $('#pPrev').onclick = () => { ctrl.pause(); playBtn.textContent = '▶'; ctrl.prev(); };
    dots.onclick = e => { const d = e.target.closest('i'); if (d) { ctrl.pause(); playBtn.textContent = '▶'; ctrl.go(+d.dataset.k); } };
    steps.forEach(s => s.addEventListener('click', () => { ctrl.pause(); playBtn.textContent = '▶'; ctrl.go(+s.dataset.k); jumpTo($('#s-how')); }));
    const lb = $('#learnBtn');
    lb.onclick = () => { if (markLearned(p.id)) { lb.textContent = '✓ Learned'; lb.classList.remove('primary'); lb.classList.add('is-done'); confettiBurst(lb); } };
    $$('[data-learn]').forEach(a => a.addEventListener('click', () => markLearned(a.dataset.learn, true)));
    wireSecNav();
  }
  function confettiBurst() { confetti(40); }

  /* ---- full-screen, landscape diagram viewer (small screens) ---- */
  function openFullscreen({ diagram, steps, title, fam, start, onClose }) {
    const ov = document.createElement('div');
    ov.className = 'fs-overlay';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', title + ' — full-screen diagram');
    if (fam) ov.style.setProperty('--fam', fam);
    ov.innerHTML = `<div class="fs-inner">
      <header class="fs-head"><b>${esc(title)}</b><button class="fs-close" type="button" aria-label="Close full screen">✕ Close</button></header>
      <div class="fs-stage"><div class="fs-dg"></div></div>
      <div class="player fs-player"><button class="play" aria-label="Play or pause">❚❚</button><button class="prev" aria-label="Previous step">‹</button><button class="next" aria-label="Next step">›</button>
        <div class="cap"></div><div class="dots">${steps.map((_, k) => `<i data-k="${k + 1}"></i>`).join('')}</div></div>
    </div>`;
    document.body.appendChild(ov);
    const prevOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const ctrl = window.APDiagram.render($('.fs-dg', ov), diagram, { title });
    const cap = $('.cap', ov), playBtn = $('.play', ov);
    ctrl.onStep(cur => {
      cap.innerHTML = `<span><b style="color:var(--fam-ink)">Step ${cur}/${steps.length}</b> — ${esc(steps[cur - 1] || '')}</span>`;
      $$('.dots i', ov).forEach(d => d.classList.toggle('on', +d.dataset.k === cur));
    });
    if (start) ctrl.go(start);
    if (!ctrl.playing) playBtn.textContent = '▶';
    const stop = () => { ctrl.pause(); playBtn.textContent = '▶'; };
    playBtn.onclick = () => { playBtn.textContent = ctrl.toggle() ? '❚❚' : '▶'; };
    $('.next', ov).onclick = () => { stop(); ctrl.next(); };
    $('.prev', ov).onclick = () => { stop(); ctrl.prev(); };
    $('.dots', ov).onclick = e => { const d = e.target.closest('i'); if (d) { stop(); ctrl.go(+d.dataset.k); } };
    // landscape: real orientation lock where the browser allows it, otherwise rotate the viewer with CSS
    const fit = () => ov.classList.toggle('rotated', innerHeight > innerWidth);
    let wentFull = false;
    const req = ov.requestFullscreen || ov.webkitRequestFullscreen;
    if (req) {
      Promise.resolve(req.call(ov)).then(() => {
        wentFull = true;
        if (screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape');
      }).catch(() => {}).finally(fit);
    }
    fit();
    addEventListener('resize', fit); addEventListener('orientationchange', fit);
    let closed = false;
    const close = () => {
      if (closed) return; closed = true;
      removeEventListener('resize', fit); removeEventListener('orientationchange', fit);
      document.removeEventListener('keydown', onKey); document.removeEventListener('fullscreenchange', onFs);
      try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (_) {}
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      const step = ctrl.step; ctrl.destroy(); ov.remove();
      document.body.style.overflow = prevOverflow;
      onClose && onClose(step);
    };
    const onKey = e => { if (e.key === 'Escape') close(); };
    const onFs = () => { if (wentFull && !document.fullscreenElement) close(); };
    document.addEventListener('keydown', onKey); document.addEventListener('fullscreenchange', onFs);
    $('.fs-close', ov).onclick = close;
    setTimeout(() => $('.fs-close', ov).focus(), 50);
  }
  function wireFullscreenButton(card, ctrl, diagram, steps, title, fam) {
    const btn = $('.fs-btn', card); if (!btn) return;
    btn.onclick = () => {
      const wasPlaying = ctrl.playing; ctrl.pause();
      openFullscreen({ diagram, steps, title, fam, start: ctrl.step, onClose: s => { ctrl.go(s); if (wasPlaying) ctrl.play(); } });
    };
  }

  /* Scroll so a section's heading sits just below the sticky top bar + section bar. */
  function jumpTo(el, smooth = true) {
    if (!el) return;
    const nav = $('#secnav'), bar = document.querySelector('.topbar');
    let offset = (bar ? bar.offsetHeight : 64) + 16;
    if (nav) offset = parseFloat(getComputedStyle(nav).top) + nav.offsetHeight + 18;
    const h = document.documentElement; const y = el.getBoundingClientRect().top + scrollY - offset;
    if (!smooth) { h.style.scrollBehavior = 'auto'; scrollTo(0, y); h.style.scrollBehavior = ''; }
    else scrollTo({ top: y, behavior: 'smooth' });
  }

  /* ---- "on this page" navigation: numbered stepper (desktop) / jump menu (mobile) ---- */
  function secNav(base, items) {
    const n = items.length;
    return `<nav class="secnav" id="secnav" style="--n:${n}" aria-label="Sections on this page">
      <div class="sn-steps">${items.map((s, i) => `<a class="sn-step" href="${base}?s=${s[0]}" data-s="${s[0]}" data-full="${esc(s[2])}" title="${esc(s[2])}"><span class="sn-dot">${i + 1}</span><span class="sn-txt">${esc(s[1])}</span></a>`).join('')}<div class="sn-line"><i class="sn-fill"></i></div></div>
      <button class="sn-toggle" type="button" aria-expanded="false" aria-label="Jump to a section"><span class="sn-count">1/${n}</span><span class="sn-cur">${esc(items[0][2])}</span><span class="sn-caret">▾</span></button>
      <div class="sn-bar"><i class="sn-fill"></i></div>
      <div class="sn-menu"><div class="sn-menu-title">Jump to section</div>${items.map((s, i) => `<a href="${base}?s=${s[0]}" data-s="${s[0]}"><span class="sn-dot">${i + 1}</span><span>${esc(s[2])}</span></a>`).join('')}</div>
    </nav>`;
  }
  function wireSecNav() {
    const nav = $('#secnav'); if (!nav) return;
    const steps = $$('.sn-step', nav), menuLinks = $$('.sn-menu a', nav);
    const secs = steps.map(a => $('#s-' + a.dataset.s));
    if (secs.some(x => !x)) return;
    const toggle = $('.sn-toggle', nav);
    const close = () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); };
    nav.addEventListener('click', e => {
      if (e.target.closest('.sn-toggle')) { const o = nav.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(o)); return; }
      const a = e.target.closest('a[data-s]'); if (!a) return;
      e.preventDefault(); close();
      forced = steps.findIndex(x => x.dataset.s === a.dataset.s); forcedUntil = Date.now() + 1400; last = -1; update();
      jumpTo($('#s-' + a.dataset.s));
    });
    const outside = e => { if (!nav.contains(e.target)) close(); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('click', outside); document.addEventListener('keydown', onKey);
    let raf = 0, last = -1, forced = -1, forcedUntil = 0;
    const update = () => {
      raf = 0;
      const y = innerHeight * 0.35, n = secs.length;
      let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < y) k = i; });
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      if (atEnd) k = n - 1;
      if (forced >= 0 && Date.now() < forcedUntil) k = forced; else forced = -1;
      const r = secs[k].getBoundingClientRect(), next = secs[k + 1] ? secs[k + 1].getBoundingClientRect().top : r.bottom;
      const frac = atEnd ? 1 : Math.min(1, Math.max(0, (y - r.top) / Math.max(1, next - r.top)));
      nav.style.setProperty('--p', n > 1 ? Math.min(1, (k + frac) / (n - 1)) : 1);
      if (k === last) return; last = k;
      steps.forEach((a, i) => { a.classList.toggle('active', i === k); a.classList.toggle('done', i < k); if (i === k) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
      menuLinks.forEach((a, i) => a.classList.toggle('active', i === k));
      $('.sn-count', nav).textContent = `${k + 1}/${n}`;
      $('.sn-cur', nav).textContent = steps[k].dataset.full;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
    update();
    cleanup.push(() => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); document.removeEventListener('click', outside); document.removeEventListener('keydown', onKey); cancelAnimationFrame(raf); });
  }

  function pageChapter(key) {
    const c = window.AP_CHAPTERS[key];
    const toc = secNav(`#/${key}`, c.sections.map(s => [s.id, s.nav || s.title, s.title.replace(/^\d+\.\s*/, '')]));
    return `<div class="page"><div class="chapter-head reveal in"><span class="kicker">${esc(c.kicker)}</span><h1>${esc(c.title)}</h1><p>${esc(c.lead)}</p></div>
      ${toc}
      ${c.sections.map(s => `<section class="chapter-sec reveal" id="s-${s.id}"><h2>${esc(s.title)}</h2>${s.html}</section>`).join('')}
      ${chapterNext(key)}</div>${footer()}`;
  }
  function chapterNext(key) {
    const nexts = { basics: ['#/p/sequential-pipeline', '🛤️ Pattern #1: Sequential Pipeline'], choose: ['#/protocols', '🔌 Protocols & communication'], protocols: ['#/failures', '💥 Why systems fail'], failures: ['#/glossary', '📖 Glossary & references'] };
    const n = nexts[key]; if (!n) return '';
    return `<div class="pn"><a class="reveal" href="#/patterns"><small>← Browse</small><b>🗺️ All patterns</b></a><a class="next reveal" href="${n[0]}"><small>Next →</small><b>${n[1]}</b></a></div>`;
  }
  function wireChapter(key) {
    $$('.diagram-slot').forEach(slot => {
      const d = window.AP_CHAPTER_DIAGRAMS[slot.dataset.diagram];
      const steps = (slot.dataset.steps || '').split('|');
      slot.innerHTML = `<div class="diagram-card" style="--fam:var(--accent-2)"><div class="dg-tools"><span class="swipe-hint">↔ Swipe sideways to see all of it</span><button class="fs-btn" type="button" aria-label="Open the diagram full screen">⤢ Full screen</button></div><div class="dgc"></div><div class="player"><button class="play">❚❚</button><div class="cap"></div><div class="dots">${steps.map((_, k) => `<i data-k="${k + 1}"></i>`).join('')}</div></div></div>`;
      const ctrl = window.APDiagram.render($('.dgc', slot), d, {});
      activeDiagrams.push(ctrl);
      wireFullscreenButton(slot, ctrl, d, steps, 'Diagram', null);
      const cap = $('.cap', slot), btn = $('.play', slot);
      if (!ctrl.playing) btn.textContent = '▶';
      ctrl.onStep(cur => { cap.innerHTML = `<span><b style="color:var(--accent-2)">Step ${cur}</b> — ${esc(steps[cur - 1] || '')}</span>`; $$('.dots i', slot).forEach(x => x.classList.toggle('on', +x.dataset.k === cur)); });
      btn.onclick = () => { btn.textContent = ctrl.toggle() ? '❚❚' : '▶'; };
      $('.dots', slot).onclick = e => { const x = e.target.closest('i'); if (x) { ctrl.pause(); btn.textContent = '▶'; ctrl.go(+x.dataset.k); } };
    });
    wireSecNav();
    if ($('#wizard')) wizard();
    if ($('#protocolTable')) protocolTable();
  }

  function wizard() {
    const root = $('#wizard');
    const trail = [];
    function show(node) {
      if (node.leaf) {
        const L = node.leaf;
        const items = (L.ids || []).filter(id => byId[id]).map(id => { const p = byId[id], f = famOf(p.family); return `<a href="#/p/${id}" style="--c:${f.color}"><span>${p.emoji}</span><div><b>#${p.n} ${esc(p.name)}</b><small>${esc(p.analogy)}</small></div></a>`; }).join('');
        root.innerHTML = `<div class="wizard"><div class="wiz-trail">${trail.map(t => `<span>${esc(t)}</span>`).join('')}</div><h3>🎯 ${esc(L.title)}</h3>${L.text ? `<p class="muted">${esc(L.text)}</p>` : ''}<div class="wiz-result">${items}</div><button class="btn wiz-reset">↺ Start over</button></div>`;
        $('.wiz-reset', root).onclick = () => { trail.length = 0; show(window.AP_WIZARD); };
        return;
      }
      root.innerHTML = `<div class="wizard"><div class="wiz-trail">${trail.map(t => `<span>${esc(t)}</span>`).join('')}</div><h3>${esc(node.q)}</h3><div class="wiz-opts">${node.options.map((o, k) => `<button data-k="${k}" style="animation-delay:${k * 60}ms">${esc(o.label)}</button>`).join('')}</div>${trail.length ? '<button class="btn wiz-reset">↺ Start over</button>' : ''}</div>`;
      $$('.wiz-opts button', root).forEach(b => b.onclick = () => { const o = node.options[+b.dataset.k]; trail.push(o.label); show(o.next || { leaf: o.leaf }); });
      const r = $('.wiz-reset', root); if (r) r.onclick = () => { trail.length = 0; show(window.AP_WIZARD); };
    }
    show(window.AP_WIZARD);
  }

  function protocolTable() {
    $('#protocolTable').innerHTML = `<div class="table-wrap"><table class="matrix"><thead><tr><th>#</th><th>Pattern</th><th>Main communication mechanism</th></tr></thead><tbody>
      ${PATTERNS.map(p => { const f = famOf(p.family); return `<tr><td style="--c:${f.color};color:var(--c-ink);font-family:var(--mono)">${p.n}</td><td><a href="#/p/${p.id}">${p.emoji} ${esc(shortName(p.name))}</a></td><td><b>${esc(p.protocol.mech)}</b><br/><span class="muted" style="font-size:13px">${esc(p.protocol.detail)}</span></td></tr>`; }).join('')}
      </tbody></table></div>`;
  }

  function pageGlossary() {
    return `<div class="page"><div class="chapter-head reveal in"><span class="kicker">Reference</span><h1>Glossary & further reading</h1><p>Every term used in this guide, in plain English — plus the best sources to go deeper.</p></div>
      <section class="chapter-sec"><h2>Glossary</h2><div class="gloss-table">${window.AP_GLOSSARY.map(g => `<div class="reveal"><b>${esc(g[0])}</b><p>${esc(g[1])}</p></div>`).join('')}</div></section>
      <section class="chapter-sec"><h2>Key guides & papers</h2><div class="ref-list">${window.AP_REFERENCES.map(r => `<a class="reveal" href="${esc(r[1])}" target="_blank" rel="noopener">📄 ${esc(r[0])} <span class="muted">↗</span></a>`).join('')}</div></section>
      <div class="pn"><a class="reveal" href="#/failures"><small>← Previous</small><b>💥 Why systems fail</b></a><a class="next reveal" href="#/"><small>Back to</small><b>🏠 Home</b></a></div></div>${footer()}`;
  }

  /* ---------------- effects ---------------- */
  function reveals() {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal:not(.in)').forEach((el, i) => { el.style.setProperty('--d', Math.min(i % 6, 5) * 60 + 'ms'); io.observe(el); });
    cleanup.push(() => io.disconnect());
  }
  function counters() {
    $$('[data-count]').forEach(el => {
      const target = +el.dataset.count; const t0 = performance.now();
      const tick = now => { const k = Math.min(1, (now - t0) / 1400); el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
  }
  function tiltCards() {
    $$('.p-card').forEach(c => c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      const rx = ((e.clientY - r.top) / r.height - .5) * -5, ry = ((e.clientX - r.left) / r.width - .5) * 5;
      c.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    }));
    $$('.p-card').forEach(c => c.addEventListener('pointerleave', () => { c.style.transform = ''; }));
  }
  function typed() {
    const el = $('#typed'); if (!el) return;
    const words = ['research faster', 'write better code', 'check each other\'s work', 'argue toward the truth', 'stay safe with untrusted data', 'scale to 1,024 agents'];
    let w = 0, i = words[0].length, del = true, timer;
    const step = () => {
      const word = words[w];
      i += del ? -1 : 1; el.textContent = word.slice(0, i);
      let wait = del ? 35 : 70;
      if (!del && i === word.length) { del = true; wait = 1800; }
      else if (del && i === 0) { del = false; w = (w + 1) % words.length; wait = 300; }
      timer = setTimeout(step, wait);
    };
    timer = setTimeout(step, 2200);
    cleanup.push(() => clearTimeout(timer));
  }
  function heroCanvas() {
    const cv = $('#bgCanvas'); if (!cv) return;
    const ctx = cv.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W, H, dpr, nodes = [], pulses = [], raf, mouse = { x: -999, y: -999 };
    const colors = FAMS.map(f => f.color);
    const icons = ['🤖', '🧭', '📋', '⚖️', '🛡️', '🧠', '🔎', '✍️'];
    function size() {
      dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(70, W * H / 16000));
      nodes = Array.from({ length: count }, (_, k) => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: 2 + Math.random() * 2.5, c: colors[k % colors.length], icon: k % 7 === 0 ? icons[k % icons.length] : null }));
    }
    function frame() {
      raf = requestAnimationFrame(frame);
      ctx.clearRect(0, 0, W, H);
      const light = document.documentElement.dataset.theme === 'light';
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1; if (n.y < 0 || n.y > H) n.vy *= -1;
        const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy);
        if (d < 160) { n.x += dx * .004; n.y += dy * .004; }
      }
      for (let a = 0; a < nodes.length; a++) for (let b = a + 1; b < nodes.length; b++) {
        const A = nodes[a], B = nodes[b], d = Math.hypot(A.x - B.x, A.y - B.y);
        if (d < 150) {
          ctx.strokeStyle = light ? `rgba(60,70,140,${(1 - d / 150) * .18})` : `rgba(160,170,255,${(1 - d / 150) * .2})`;
          ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
          if (!reduced && Math.random() < .0009) pulses.push({ A, B, t: 0, c: A.c });
        }
      }
      for (let k = pulses.length - 1; k >= 0; k--) {
        const p = pulses[k]; p.t += .018; if (p.t >= 1) { pulses.splice(k, 1); continue; }
        const x = p.A.x + (p.B.x - p.A.x) * p.t, y = p.A.y + (p.B.y - p.A.y) * p.t;
        ctx.fillStyle = p.c; ctx.shadowColor = p.c; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      }
      for (const n of nodes) {
        if (n.icon) { ctx.font = '18px serif'; ctx.globalAlpha = .75; ctx.fillText(n.icon, n.x - 9, n.y + 6); ctx.globalAlpha = 1; continue; }
        ctx.fillStyle = n.c; ctx.globalAlpha = .8; ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      }
    }
    size(); frame();
    const onR = () => size(), onM = e => { const r = cv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; };
    addEventListener('resize', onR); addEventListener('pointermove', onM);
    document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) frame(); });
  }

  /* ---------------- search palette ---------------- */
  const pal = $('#palette'), pin = $('#paletteInput'), pres = $('#paletteResults');
  let sel = 0, results = [];
  const extra = [
    { href: '#/basics', emoji: '🌱', name: 'What is a multi-agent system?', sub: 'Foundations', s: 'basics intro agent what is multi-agent foundations beginner' },
    { href: '#/choose', emoji: '⭐', name: 'Golden rules & how to choose', sub: 'Decision wizard', s: 'golden rules choose when decision wizard matrix' },
    { href: '#/protocols', emoji: '🔌', name: 'Protocols & communication', sub: 'MCP · A2A · ACP · AG-UI', s: 'protocol mcp a2a acp ag-ui communication message bus' },
    { href: '#/failures', emoji: '💥', name: 'Why multi-agent systems fail', sub: 'MAST · anti-patterns · evaluation', s: 'failure fail mast anti-pattern evaluation benchmark' },
    { href: '#/glossary', emoji: '📖', name: 'Glossary & references', sub: 'Terms & papers', s: 'glossary terms references papers' },
  ];
  function openPal() { pal.classList.add('open'); pin.value = ''; renderPal(); setTimeout(() => pin.focus(), 30); }
  function closePal() { pal.classList.remove('open'); }
  function renderPal() {
    const q = pin.value.toLowerCase().trim();
    const all = PATTERNS.map(p => ({ href: `#/p/${p.id}`, emoji: p.emoji, name: `${p.name}`, sub: p.analogy, n: p.n, c: famOf(p.family).color, s: (p.name + ' ' + p.aka.join(' ') + ' ' + p.summary + ' ' + p.seenIn.map(x => x.name).join(' ') + ' ' + p.protocol.mech).toLowerCase() })).concat(extra.map(e => ({ ...e, c: 'var(--accent-2)' })));
    results = q ? all.filter(r => q.split(/\s+/).every(w => r.s.includes(w) || r.name.toLowerCase().includes(w))) : all;
    results = results.slice(0, 40); sel = 0;
    pres.innerHTML = results.length ? results.map((r, k) => `<a class="pr ${k === 0 ? 'sel' : ''}" href="${r.href}" style="--c:${r.c}"><span class="emo">${r.emoji}</span><div><b>${esc(r.name)}</b><small>${esc((r.sub || '').slice(0, 90))}</small></div>${r.n ? `<span class="n">#${r.n}</span>` : ''}</a>`).join('') : '<div class="empty">Nothing found — try another word.</div>';
  }
  pin.addEventListener('input', renderPal);
  pin.addEventListener('keydown', e => {
    const items = $$('.pr', pres);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((x, k) => x.classList.toggle('sel', k === sel)); items[sel] && items[sel].scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter' && items[sel]) { location.hash = items[sel].getAttribute('href'); closePal(); }
  });
  pres.addEventListener('click', () => closePal());
  pal.addEventListener('click', e => { if (e.target === pal) closePal(); });
  addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.classList.contains('open') ? closePal() : openPal(); }
    else if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openPal(); }
    else if (e.key === 'Escape') { closePal(); closeMenu(); }
    else if (!/input|textarea/i.test(document.activeElement.tagName) && location.hash.startsWith('#/p/')) {
      const id = location.hash.slice(4).split('?')[0], i = PATTERNS.findIndex(p => p.id === id);
      if (e.key === 'ArrowRight' && PATTERNS[i + 1]) location.hash = `#/p/${PATTERNS[i + 1].id}`;
      if (e.key === 'ArrowLeft' && PATTERNS[i - 1]) location.hash = `#/p/${PATTERNS[i - 1].id}`;
    }
  });
  $('#searchBtn').onclick = openPal;
  $('#xpBadge').onclick = () => { location.hash = '#/patterns'; };
  $('#menuBtn').onclick = () => { $('#sidebar').classList.add('open'); $('#scrim').classList.add('open'); };
  $('#scrim').onclick = closeMenu;

  /* ---------------- theme ---------------- */
  const themeBtn = $('#themeBtn');
  function setTheme(t) { document.documentElement.dataset.theme = t; themeBtn.textContent = t === 'dark' ? '🌙' : '☀️'; localStorage.setItem('ap-theme', t); }
  setTheme(localStorage.getItem('ap-theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
  themeBtn.onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

  /* ---------------- reading progress ---------------- */
  addEventListener('scroll', () => {
    const h = document.documentElement; const max = h.scrollHeight - h.clientHeight;
    $('#readProgress').style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  }, { passive: true });

  /* ---------------- router ---------------- */
  function route() {
    activeDiagrams.forEach(d => d.destroy()); activeDiagrams = [];
    cleanup.forEach(f => f()); cleanup = [];
    const raw = location.hash.slice(1) || '/';
    const [path, query] = raw.split('?');
    const sParam = new URLSearchParams(query || '').get('s');
    const parts = path.split('/').filter(Boolean);
    let html, after = () => {}, title = '', active = '/' + (parts[0] || '');
    if (!parts.length) { html = pageHome(); after = () => { counters(); typed(); }; }
    else if (parts[0] === 'patterns') { const fam = +parts[1] || 0; html = pagePatterns(fam); after = () => wirePatterns(fam); title = 'All patterns'; }
    else if (parts[0] === 'p' && byId[parts[1]]) { const p = byId[parts[1]]; html = pagePattern(p); after = () => wirePattern(p); title = `#${p.n} ${p.name}`; }
    else if (window.AP_CHAPTERS[parts[0]]) { html = pageChapter(parts[0]); after = () => wireChapter(parts[0]); title = window.AP_CHAPTERS[parts[0]].title; }
    else if (parts[0] === 'glossary') { html = pageGlossary(); title = 'Glossary'; }
    else { html = `<div class="page"><div class="chapter-head"><span class="kicker">404</span><h1>This agent got lost.</h1><p>That page doesn't exist. <a href="#/">Go home</a> or <a href="#/patterns">browse the patterns</a>.</p></div></div>`; }
    app.innerHTML = html;
    document.body.classList.toggle('is-home', !parts.length);
    document.title = title ? title + ' — Multi-Agent System Patterns' : 'Multi-Agent System Patterns — The Beginner\'s Field Guide';
    setActiveNav(active, parts[0] === 'p' ? parts[1] : null);
    after(); reveals();
    if (sParam && $('#s-' + sParam)) setTimeout(() => jumpTo($('#s-' + sParam), false), 60);
    else { const h = document.documentElement; h.style.scrollBehavior = 'auto'; window.scrollTo(0, 0); h.style.scrollBehavior = ''; }
  }
  if (!PATTERNS.length) console.warn('No pattern data loaded.');
  buildSidebar(); updateXP(); heroCanvas();
  addEventListener('hashchange', route);
  route();
})();
