// Reports text whose contrast against its effective background is below WCAG AA.
window.auditContrast = function () {
  const parse = c => { const m = c.match(/[\d.]+/g); if (!m) return null; const v = m.map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
  const ctx = document.createElement('canvas').getContext('2d');
  const norm = c => { ctx.fillStyle = '#000'; ctx.fillStyle = c; const f = ctx.fillStyle; if (f[0] === '#') { const n = parseInt(f.slice(1), 16); return { r: n >> 16 & 255, g: n >> 8 & 255, b: n & 255, a: 1 }; } return parse(f); };
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
  const toRGB = c => { if (!c || c === 'transparent') return null; cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 }; };
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const blend = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const pageBg = toRGB(getComputedStyle(document.body).backgroundColor);
  function bgOf(el) {
    const layers = [];
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) { if (/gradient/.test(getComputedStyle(e).backgroundImage) && !layers.length) return null; const c = toRGB(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; } }
    let bg = pageBg; for (let i = layers.length - 1; i >= 0; i--) bg = blend(layers[i], bg); return bg;
  }
  const out = [], seen = new Set();
  const walker = document.createTreeWalker(document.getElementById('app'), NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) {
    const t = n.textContent.trim(); if (t.length < 2) continue;
    const el = n.parentElement; if (!el || el.closest('svg, .code')) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) === 0) continue;
    const r = el.getBoundingClientRect(); if (!r.width) continue;
    if (cs.webkitTextFillColor === 'rgba(0, 0, 0, 0)' || cs.color === 'rgba(0, 0, 0, 0)') continue; // gradient text
    const fg = toRGB(cs.color); const bg = bgOf(el); if (!bg) continue; const f = fg.a < 1 ? blend(fg, bg) : fg;
    const L1 = lum(f), L2 = lum(bg), ratio = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
    const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight) >= 700;
    const need = (size >= 24 || (size >= 18.6 && bold)) ? 3 : 4.5;
    if (ratio < need) { const key = el.className + '|' + cs.color; if (seen.has(key)) continue; seen.add(key); out.push(`${ratio.toFixed(2)} <${need}  .${String(el.className).split(' ')[0] || el.tagName}  "${t.slice(0, 40)}"  ${cs.color}`); }
  }
  return out;
};
