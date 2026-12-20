// Paste/inject into the running site (browser). Renders every diagram and reports geometric problems.
window.auditDiagrams = async function () {
  await document.fonts.ready;
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:0;top:0;width:1000px;opacity:0;pointer-events:none';
  document.body.appendChild(host);
  const area = (a, b) => { const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); return w > 0 && h > 0 ? w * h : 0; };
  const list = (window.AP_PATTERNS || []).map(p => [p.id, p.diagram]).concat(Object.entries(window.AP_CHAPTER_DIAGRAMS || {}).map(([k, d]) => ['chapter:' + k, d]));
  const out = [];
  for (const [id, d] of list) {
    const div = document.createElement('div'); host.appendChild(div);
    const c = window.APDiagram.render(div, d, {});
    const { nodes, edges, zoneLabels, W, H } = c._debug;
    const issues = [];
    const NR = Object.values(nodes).map(n => ({ id: n.id, x: n.x - n.w / 2, y: n.y - n.h / 2, w: n.w, h: n.h, n }));
    NR.forEach(r => {
      [['label', r.n.labEl], ['sub', r.n.subEl]].forEach(([k, t]) => {
        if (!t) return;
        const fs = parseFloat(t.style.fontSize);
        if (t.getAttribute('textLength')) issues.push(`node ${r.id} ${k} squeezed (too long for width ${r.w})`);
        else if ((k === 'label' && fs < 12) || (k === 'sub' && fs < 9.5)) issues.push(`node ${r.id} ${k} shrunk to ${fs.toFixed(1)}px`);
      });
    });
    const LB = edges.filter(e => e.labelBox).map(e => ({ e, r: e.labelBox }));
    LB.forEach(({ e, r }) => {
      NR.forEach(n => { if (area(r, n) > 4) issues.push(`label "${e.label}" overlaps node ${n.id}`); });
    });
    for (let i = 0; i < LB.length; i++) for (let j = i + 1; j < LB.length; j++) if (area(LB[i].r, LB[j].r) > 4) issues.push(`labels "${LB[i].e.label}" & "${LB[j].e.label}" overlap`);
    zoneLabels.forEach(({ t, z }) => {
      const b = t.getBBox(); const r = { x: b.x, y: b.y, w: b.width, h: b.height };
      NR.forEach(n => { if (area(r, n) > 4) issues.push(`zone label "${z.label}" overlaps node ${n.id}`); });
      LB.forEach(({ e, r: lr }) => { if (area(r, lr) > 4) issues.push(`zone label "${z.label}" overlaps label "${e.label}"`); });
    });
    edges.forEach(e => {
      if (e.len < 28) issues.push(`edge ${e.from}->${e.to} too short to see (${Math.round(e.len)}px)`);
      for (let k = 1; k < 40; k++) {
        const p = e.path.getPointAtLength(e.len * k / 40);
        const hit = NR.find(n => n.id !== e.from && n.id !== e.to && p.x > n.x + 3 && p.x < n.x + n.w - 3 && p.y > n.y + 3 && p.y < n.y + n.h - 3);
        if (hit) { issues.push(`edge ${e.from}->${e.to} passes through node ${hit.id}`); break; }
      }
    });
    // near-identical paths (edges drawn on top of each other)
    for (let i = 0; i < edges.length; i++) for (let j = i + 1; j < edges.length; j++) {
      const A = edges[i], B = edges[j]; let close = 0;
      for (let k = 1; k < 10; k++) { const p = A.path.getPointAtLength(A.len * k / 10); let m = Infinity; for (let q = 0; q <= 20; q++) { const s = B.path.getPointAtLength(B.len * q / 20); m = Math.min(m, Math.hypot(p.x - s.x, p.y - s.y)); } if (m < 7) close++; }
      if (close >= 6) issues.push(`edges ${A.from}->${A.to} and ${B.from}->${B.to} lie on top of each other`);
    }
    c.destroy(); div.remove();
    if (issues.length) out.push({ id, issues: [...new Set(issues)] });
  }
  host.remove();
  return out;
};
