// 8-Б · віджет «Зараз урок» для Scriptable (iPhone / iPad)
// Згенеровано на сайті класу, вкладка «Віджет». Щоб змінити стиль — згенеруй код там заново й встав замість цього.
// Параметр віджета (Редагувати віджет → Parameter) може перевизначити стиль і групу: напр. «term», «2» або «oled 2».
// Стилі: glass mini oled term mat note dot retro tablo

const CFG = {"style":"glass","size":"medium","g":1,"al":true,"nx":true,"ac":""}; // @cfg
const SITE = "https://layeroua-a.github.io/8b/"; // @site

/* ───────────── модель: що зараз, що далі ───────────── */
// Та сама логіка, що й на сайті (eff/NI): дзвінки, заміни D.sub, онлайн/перенос D.ov, дві групи.
function model(D, now, cfg, A) {
  const pad = n => String(n).padStart(2, '0');
  const mm = s => { const p = String(s || '0:0').split(':'); return +p[0] * 60 + +p[1]; };
  const hm = v => pad(Math.floor(v / 60)) + ':' + pad(Math.round(v % 60));
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const DN = ['Понеділок', 'Вівторок', 'Середа', 'Четвер', 'П’ятниця', 'Субота', 'Неділя'];
  const SI = [[/матем|алгебр|геометр/, 'sig'], [/істор|право|громад|економ|фінанс/, 'land'], [/англ|нім|франц|іноз|польськ|польск/, 'glb'], [/укр|літ|мов|читан|журнал/, 'book'], [/фізик/, 'atom'], [/біол|природ|здоров/, 'leaf'], [/хім/, 'flask'], [/геогр/, 'map'], [/інформ|комп/, 'mon'], [/фізк|спорт|тілов/, 'gym'], [/муз|мистецтв|образот/, 'mus'], [/технол|захист|трудов/, 'wr']];
  const icOf = s => (D.ic && D.ic[s]) || (SI.find(x => x[0].test(String(s).toLowerCase())) || [0, 'book'])[1];
  const gi = +(cfg && cfg.g) === 2 ? 1 : 0;
  const day = d => {
    const w = (d.getDay() + 6) % 7;
    if (w > 4) return [];
    return (D.schedule[w] || []).map((x, i) => {
      const k = iso(d) + '|' + i, sb = (D.sub || {})[k], v = (D.ov || {})[k] || {}, bl = (D.bells || [])[i] || {};
      let s = x.s, r = x.r || '', st = '';
      if (sb) { if (sb.k == 'x') st = 'x'; else { s = sb.s || x.s; r = sb.r || x.r || ''; st = 's'; } }
      const on = v.on !== undefined && v.on !== '' ? !!+v.on : !!x.o;
      let a = bl.a || '', b = bl.b || '', mv = false;
      if (v.t && a) { b = hm(mm(v.t) + mm(b) - mm(a)); a = v.t; mv = true; }
      if (x.g && x.g.length == 2 && !(sb && sb.k == 's')) { const q = x.g[gi] || {}; s = q.s || x.s; r = q.r || ''; }
      return { n: i + 1, s, r: on ? 'онлайн' : r, on, st, mv, a, b, A: mm(a), B: mm(b) };
    }).filter(x => x.a && x.s && x.st != 'x').sort((p, q) => p.A - q.A);
  };
  const m = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  const L = day(now), cur = L.find(x => m >= x.A && m < x.B), nx = L.find(x => x.A > m), pv = L.slice().reverse().find(x => x.B <= m);
  const lf = v => v >= 100 ? [Math.floor(v / 60), 'год'] : [Math.max(1, Math.ceil(v)), 'хв'];
  const sy = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
  const mon = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
  const M = {
    cls: String(D.cls || '').replace(/\s*клас\s*$/i, '').trim() || 'Клас',
    wk: Math.max(1, Math.floor(Math.round((mon(now) - mon(new Date(sy, 8, 1))) / 864e5) / 7) + 1),
    al: null, left: null, lu: '', lt: '', pct: null, nx: null, foot: '', note: ''
  };
  const put = (x, o) => Object.assign(M, {
    n: x.n, s: x.s, r: x.r, a: x.a, b: x.b, on: x.on, ic: icOf(x.s),
    note: x.st == 's' ? 'заміна' : x.mv ? 'перенесено' : x.on ? 'онлайн' : ''
  }, o);
  const nxo = x => x ? { n: x.n, s: x.s, r: x.r, a: x.a } : null;
  if (cur) {
    const [v, u] = lf(cur.B - m);
    put(cur, { st: 'cur', k: 'Зараз', tag: 'Зараз · ' + cur.n + ' урок', till: 'до ' + cur.b, left: v, lu: u, lt: 'ще ' + v + ' ' + u, pct: (m - cur.A) / Math.max(1, cur.B - cur.A), nx: nxo(nx), foot: 'Це останній урок' });
  } else if (nx) {
    const s0 = pv ? pv.B : nx.A - 60, [v, u] = lf(nx.A - m);
    put(nx, { st: pv ? 'brk' : 'pre', k: pv ? 'Перерва' : 'Скоро', tag: (pv ? 'Перерва · далі ' : 'Скоро · ') + nx.n + ' урок', till: 'о ' + nx.a, left: v, lu: u, lt: 'за ' + v + ' ' + u, pct: (m - s0) / Math.max(1, nx.A - s0), nx: nxo(L[L.indexOf(nx) + 1]), foot: 'Це останній урок' });
  } else {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let k = 0, L2 = [];
    while (k < 14 && !L2.length) { d.setDate(d.getDate() + 1); k++; L2 = day(d); }
    const wkd = (now.getDay() + 6) % 7 > 4;
    if (!L2.length) Object.assign(M, { st: 'none', k: 'Розклад', tag: 'Розклад порожній', n: 0, s: 'Уроків немає', r: '', a: '', b: '', till: '', ic: 'book' });
    else {
      const f = L2[0], dn = k == 1 ? 'Завтра' : DN[(d.getDay() + 6) % 7];
      put(f, { st: wkd ? 'wk' : 'end', k: dn, tag: dn + ' · ' + f.n + ' урок', till: 'о ' + f.a, foot: wkd ? 'Вихідні — відпочивай' : 'Уроки закінчились' });
    }
  }
  M.ts = { cur: M.n + ' урок', brk: 'Перерва', pre: 'Скоро уроки' }[M.st] || M.k;
  if (M.pct != null) M.pct = Math.max(0, Math.min(1, M.pct));
  if (A) {
    const hh = t => { if (!t) return ''; const d = new Date(t); return ' · з ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
    if (A.c && A.c.a) M.al = { k: 'r', t: 'Повітряна тривога', p: 'Тривога' + hh(A.c.t), s: 'Київ' + hh(A.c.t) };
    else if (A.o && A.o.a) M.al = { k: 'y', t: 'Тривога в області', p: 'Тривога в області', s: 'Київська область' + hh(A.o.t) };
  }
  // коли оновити: найближча межа уроку/перерви, але не пізніше ніж за 5 хв (у неробочий час — 15 хв)
  const nb = L.reduce((a, x) => a.concat([x.A, x.B]), []).filter(v => v > m).sort((p, q) => p - q)[0];
  const cap = new Date(+now + (M.st == 'cur' || M.st == 'brk' || M.st == 'pre' ? 5 : 15) * 6e4);
  const bd = nb == null ? null : new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, nb, 2);
  M.refresh = bd && bd < cap ? bd : cap;
  return M;
}

/* ───────────── малювання ───────────── */
const col = (h, a) => new Color(h, a == null ? 1 : a);
const WHITE = '#ffffff', BLACK = '#000000';
function mix(a, b, t) {
  const p = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const x = p(a), y = p(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
function tx(p, s, f, c, o) {
  o = o || {};
  const t = p.addText(String(s));
  t.font = f; t.textColor = typeof c == 'string' ? col(c) : c;
  t.lineLimit = o.l || 1; t.minimumScaleFactor = o.m || 0.8;
  if (o.o != null) t.textOpacity = o.o;
  if (o.al == 'r') t.rightAlignText(); else if (o.al == 'c') t.centerAlignText(); else t.leftAlignText();
  return t;
}
function hs(p, sp) { const s = p.addStack(); s.layoutHorizontally(); s.centerAlignContent(); if (sp) s.spacing = sp; return s; }
function vs(p, sp) { const s = p.addStack(); s.layoutVertically(); s.topAlignContent(); if (sp) s.spacing = sp; return s; }
function box(p, bg, r, py, px) { const s = hs(p); s.backgroundColor = typeof bg == 'string' ? col(bg) : bg; s.cornerRadius = r; s.setPadding(py, px, py, px); return s; }
function pill(p, s, f, fg, bg, py, px, r) { const b = box(p, bg, r, py, px); tx(b, s, f, fg); return b; }
function pic(p, im, w, h) { const i = p.addImage(im); i.imageSize = new Size(w, h); return i; }
function dc(w, h) { const c = new DrawContext(); c.size = new Size(w, h); c.opaque = false; c.respectScreenScale = true; return c; }
function rr(c, x, y, w, h, r, color) { const p = new Path(); p.addRoundedRect(new Rect(x, y, w, h), r, r); c.addPath(p); c.setFillColor(typeof color == 'string' ? col(color) : color); c.fillPath(); }
function barImg(w, h, pct, fg, bg, r) {
  const c = dc(w, h); if (r == null) r = h / 2;
  rr(c, 0, 0, w, h, r, bg);
  if (pct > 0) rr(c, 0, 0, Math.max(r * 2, w * pct), h, r, fg);
  return c.getImage();
}
function ringImg(s, lw, pct, fg, bg) {
  const c = dc(s, s), cx = s / 2, R = (s - lw) / 2;
  c.setStrokeColor(col(bg)); c.setLineWidth(lw); c.strokeEllipse(new Rect(lw / 2, lw / 2, s - lw, s - lw));
  if (pct > 0) {
    // дуга з крапок-кружечків: у Path немає addArc, тож малюємо щільний ряд кіл
    const n = Math.max(2, Math.round(160 * pct));
    c.setFillColor(col(fg));
    for (let i = 0; i <= n; i++) {
      const a = -Math.PI / 2 + 2 * Math.PI * pct * i / n;
      c.fillEllipse(new Rect(cx + R * Math.cos(a) - lw / 2, cx + R * Math.sin(a) - lw / 2, lw, lw));
    }
  }
  return c.getImage();
}
function dotImg(d, color) { const c = dc(d, d); c.setFillColor(col(color)); c.fillEllipse(new Rect(0, 0, d, d)); return c.getImage(); }
function center(p, w, h, lines, bgImg) {
  const s = p.addStack(); s.size = new Size(w, h); s.layoutVertically(); s.centerAlignContent();
  if (bgImg) s.backgroundImage = bgImg;
  s.addSpacer();
  lines.forEach(l => { const r = hs(s); r.addSpacer(); tx(r, l[0], l[1], l[2]); r.addSpacer(); });
  s.addSpacer();
  return s;
}
const room = M => !M.r ? '' : M.r == 'онлайн' ? 'онлайн' : 'каб. ' + M.r;
const info = M => [room(M), M.till].filter(Boolean).join(' · ');
const nxt = x => x.a + (x.r ? ' · ' + x.r : '');
const big = M => M.left != null ? [String(M.left), M.lu] : M.st == 'none' ? ['—', ''] : [M.a, ''];
// тривога займає місце рядка статусу
function alertOr(p, M, S, fn) {
  if (!M.al) return fn();
  const y = M.al.k == 'y';
  return pill(p, S ? (y ? 'Тривога в обл.' : 'Тривога!') : M.al.p, Font.boldSystemFont(S ? 10 : 11), y ? '#151612' : WHITE, y ? '#f2b51b' : '#d92d20', 3, 7, 7);
}
// SF Symbols для іконки предмета (у Material); якщо символу немає — перша літера
const SYM = { sig: ['function'], land: ['building.columns'], glb: ['globe'], book: ['book.closed', 'book'], atom: ['atom'], leaf: ['leaf'], flask: ['flask', 'testtube.2'], map: ['map'], mon: ['desktopcomputer'], gym: ['figure.run', 'sportscourt'], mus: ['music.note'], wr: ['wrench.and.screwdriver', 'wrench'], star: ['star'], heart: ['heart'], code: ['chevron.left.forwardslash.chevron.right'], msg: ['bubble.left'] };
function icon(p, M, s, bg, fg, r) {
  const b = p.addStack(); b.size = new Size(s, s); b.backgroundColor = col(bg); b.cornerRadius = r;
  b.layoutHorizontally(); b.centerAlignContent(); b.addSpacer();
  let sy = null;
  (SYM[M.ic] || []).some(n => (sy = SFSymbol.named(n)));
  if (sy) { sy.applyFont(Font.mediumSystemFont(s * .5)); const i = pic(b, sy.image, s * .52, s * .52); i.tintColor = col(fg); }
  else tx(b, (M.s || '?').trim()[0], Font.boldSystemFont(s * .5), fg);
  b.addSpacer();
  return b;
}
// піксельні цифри 5×7 для «Точкового дисплея»
const PX = { 0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100010001000100011111', 3: '11111000100010000010000011000101110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110', 9: '01110100011000101111000010001001100', ':': '00000011000110000000011000110000000', '—': '00000000000000011111000000000000000' };
function pixImg(t, c, fg) {
  t = String(t).split('').filter(ch => PX[ch]);
  const cols = t.map(ch => ch == ':' ? 5 : 5), w = cols.reduce((a, v) => a + v + 1, -1) * c, h = 7 * c;
  const x = dc(Math.max(c, w), h); x.setFillColor(col(fg));
  let ox = 0;
  t.forEach(ch => {
    const g = PX[ch];
    for (let i = 0; i < 35; i++) if (g[i] == '1') x.fillEllipse(new Rect(ox + (i % 5) * c + c * .06, Math.floor(i / 5) * c + c * .06, c * .88, c * .88));
    ox += 6 * c;
  });
  return x.getImage();
}
function dotsImg(w, d, n, k, fg, bg) {
  const c = dc(w, d), g = (w - n * d) / Math.max(1, n - 1);
  for (let i = 0; i < n; i++) { c.setFillColor(col(i < k ? fg : bg)); c.fillEllipse(new Rect(i * (d + g), 0, d, d)); }
  return c.getImage();
}
// «скляний» фон: м’які плями кольору (DrawContext не вміє розмиття, тож шари напівпрозорих еліпсів)
function glassBg(w, h) {
  const c = dc(w, h);
  c.setFillColor(col('#5b2bd6')); c.fillRect(new Rect(0, 0, w, h));
  [['#ff8a3d', .08, .02, 1.05], ['#ff3d7f', .62, .3, .85], ['#2f6bff', .98, 1, 1], ['#8b3dff', .18, 1.05, .8], ['#ffb03d', .9, -.05, .55]].forEach(([cl, fx, fy, fr]) => {
    const R = h * fr, N = 22;
    for (let i = 0; i < N; i++) {
      const r = R * (1 - i / N);
      c.setFillColor(col(cl, .085));
      c.fillEllipse(new Rect(w * fx - r, h * fy - r, r * 2, r * 2));
    }
  });
  return c.getImage();
}
function paperImg(w, h, mx) {
  const c = dc(w, h);
  c.setFillColor(col('#fbf8ef')); c.fillRect(new Rect(0, 0, w, h));
  c.setFillColor(col('#bcd2ea'));
  for (let y = 22; y < h; y += 17) c.fillRect(new Rect(0, y, w, 0.8));
  c.setFillColor(col('#e58f8f'));
  c.fillRect(new Rect(mx, 0, 1.2, h)); c.fillRect(new Rect(mx + 3, 0, 0.8, h));
  return c.getImage();
}
function stripesImg(w, h, ac) {
  const c = dc(w, h);
  c.setFillColor(col(mix(ac, WHITE, .9))); c.fillRect(new Rect(0, 0, w, h));
  c.setStrokeColor(col(ac, .55)); c.setLineWidth(5);
  for (let x = -h; x < w + h; x += 15) { const p = new Path(); p.move(new Point(x, h)); p.addLine(new Point(x + h, 0)); c.addPath(p); c.strokePath(); }
  return c.getImage();
}
function blocksImg(w, h, pct, fg) {
  const c = dc(w, h), bw = Math.round(h * .62), g = 2, n = Math.floor((w + g) / (bw + g)), k = Math.round(n * (pct || 0));
  c.setFillColor(col(fg));
  for (let i = 0; i < k; i++) c.fillRect(new Rect(i * (bw + g), 0, bw, h));
  return c.getImage();
}
// «об’ємна» рамка в стилі старих вікон: світлий верх/ліво, темний низ/право
function bevel(p, up, bg) {
  const o = p.addStack(); o.backgroundColor = col(up ? '#ffffff' : '#808080'); o.setPadding(1, 1, 0, 0);
  const m = o.addStack(); m.backgroundColor = col(up ? '#808080' : '#ffffff'); m.setPadding(0, 0, 1, 1);
  const i = m.addStack(); i.backgroundColor = col(bg || '#c0c0c0'); i.layoutHorizontally(); i.centerAlignContent();
  return [o, i];
}

const STYLES = {
  glass: { n: 'Скло', r(w, M, F) {
    const S = F.S, pd = S ? 9 : 11, iw = F.W - pd * 2 - 26;
    w.backgroundImage = glassBg(F.W, F.H); w.setPadding(pd, pd, pd, pd);
    const c = vs(w); c.size = new Size(F.W - pd * 2, F.H - pd * 2);
    c.backgroundColor = col(WHITE, .16); c.borderColor = col(WHITE, .38); c.borderWidth = 1; c.cornerRadius = S ? 17 : 19; c.setPadding(10, 13, 10, 13);
    const t = hs(c);
    alertOr(t, M, S, () => pill(t, S ? M.ts : M.tag, Font.semiboldSystemFont(S ? 10 : 11), WHITE, col(WHITE, .24), 3, 7, 8));
    t.addSpacer();
    if (M.lt) tx(t, S ? M.left + ' ' + M.lu : M.lt, Font.semiboldSystemFont(S ? 10 : 11), WHITE, { o: .9, al: 'r' });
    c.addSpacer();
    tx(c, M.s, Font.boldSystemFont(S ? 19 : 25), WHITE, { l: 2, m: .55 });
    c.addSpacer(2);
    tx(c, info(M), Font.mediumSystemFont(S ? 11 : 13), WHITE, { o: .82 });
    c.addSpacer(S ? 7 : 9);
    pic(c, barImg(iw, 3, M.pct || 0, col(WHITE), col(WHITE, .28)), iw, 3);
    if (F.nx) {
      c.addSpacer(S ? 6 : 8);
      const b = hs(c);
      if (M.nx) {
        if (S) tx(b, 'Далі ' + M.nx.a + ' · ' + M.nx.s, Font.semiboldSystemFont(10), WHITE, { o: .92 });
        else { tx(b, 'Далі · ' + M.nx.s, Font.semiboldSystemFont(12), WHITE, { o: .92 }); b.addSpacer(); tx(b, nxt(M.nx), Font.mediumMonospacedSystemFont(12), WHITE, { o: .8, al: 'r' }); }
      } else { tx(b, M.foot, Font.mediumSystemFont(S ? 10 : 12), WHITE, { o: .8 }); b.addSpacer(); }
    }
  } },

  mini: { n: 'Мінімалізм', r(w, M, F) {
    const S = F.S, ink = '#141414', mu = '#8c867b', px = S ? 13 : 16, iw = F.W - 16 - px * 2;
    w.backgroundColor = col('#eee7db'); w.setPadding(8, 8, 8, 8);
    const c = vs(w); c.size = new Size(F.W - 16, F.H - 16); c.backgroundColor = col(WHITE); c.cornerRadius = S ? 15 : 17; c.setPadding(S ? 12 : 14, px, S ? 12 : 14, px);
    const t = hs(c);
    alertOr(t, M, S, () => tx(t, M.a ? M.a + ' — ' + M.b : M.k, Font.mediumMonospacedSystemFont(S ? 10 : 11), mu));
    t.addSpacer();
    tx(t, M.n ? String(M.n).padStart(2, '0') : '', Font.semiboldMonospacedSystemFont(S ? 12 : 13), ink);
    c.addSpacer();
    tx(c, M.s, Font.boldSystemFont(S ? 20 : 26), ink, { l: 2, m: .55 });
    const i2 = [M.st == 'cur' ? '' : M.k, room(M), M.note].filter(Boolean).join(' · ');
    if (i2) { c.addSpacer(2); tx(c, i2, Font.mediumSystemFont(S ? 11 : 12), mu); }
    c.addSpacer(S ? 8 : 10);
    const b = hs(c);
    pic(b, barImg(iw - 44, 2, M.pct || 0, col(ink), col('#e9e5dd'), 1), iw - 44, 2);
    b.addSpacer();
    tx(b, M.left != null ? M.left + ' ' + M.lu : '', Font.semiboldSystemFont(S ? 11 : 12), ink, { al: 'r' });
    if (F.nx) {
      c.addSpacer(S ? 6 : 8);
      tx(c, M.nx ? (S ? 'Далі о ' + M.nx.a + ' — ' + M.nx.s : 'Далі — ' + M.nx.s + ', ' + M.nx.a) : M.foot, Font.systemFont(S ? 11 : 12), mu);
    }
  } },

  oled: { n: 'Темний OLED', ac: '#0a84ff', r(w, M, F) {
    const S = F.S, ac = F.ac, mu = '#8e8e93', [v, u] = big(M), long = v.length > 2;
    w.backgroundColor = col(BLACK); w.setPadding(S ? 14 : 16, S ? 14 : 16, S ? 13 : 15, S ? 14 : 16);
    const R = S ? 50 : 92, lw = S ? 5 : 8;
    const ring = ringImg(R, lw, M.pct || 0, ac, '#1f1f22');
    const rl = [[v, S ? Font.boldRoundedSystemFont(long ? 13 : 18) : Font.boldRoundedSystemFont(long ? 22 : 32), WHITE]];
    if (u) rl.push([u, Font.semiboldSystemFont(S ? 8 : 11), mu]);
    const top = hs(w); top.topAlignContent();
    center(top, R, R, rl, ring);
    top.addSpacer(S ? 10 : 14);
    const r = vs(top);
    alertOr(r, M, S, () => tx(r, (S ? M.ts : M.tag).toUpperCase(), Font.semiboldSystemFont(S ? 9 : 11), ac));
    if (S) { r.addSpacer(3); tx(r, M.till, Font.mediumMonospacedSystemFont(11), mu); }
    else {
      r.addSpacer(4);
      tx(r, M.s, Font.boldSystemFont(24), WHITE, { m: .5 });
      r.addSpacer(3);
      tx(r, info(M), Font.mediumSystemFont(13), mu);
    }
    if (S) {
      w.addSpacer(8);
      tx(w, M.s, Font.boldSystemFont(18), WHITE, { m: .55 });
      w.addSpacer(1);
      tx(w, room(M) || M.note || ' ', Font.mediumSystemFont(12), mu);
    }
    w.addSpacer();
    if (F.nx) {
      const b = hs(w, 6);
      pic(b, dotImg(6, M.nx ? ac : '#3a3a3c'), 6, 6);
      tx(b, M.nx ? (S ? M.nx.s : 'Далі: ' + M.nx.s) : M.foot, Font.mediumSystemFont(S ? 11 : 13), '#d1d1d6');
      b.addSpacer();
      if (M.nx) tx(b, S ? M.nx.a : nxt(M.nx), Font.mediumMonospacedSystemFont(S ? 11 : 13), mu, { al: 'r' });
    }
  } },

  term: { n: 'Термінал', ac: '#3cf07a', r(w, M, F) {
    const S = F.S, ac = F.ac, mu = '#7d8590', fg = '#e6edf3', fs = S ? 10 : 12, mono = n => Font.regularMonospacedSystemFont(n), bold = n => Font.boldMonospacedSystemFont(n);
    w.backgroundColor = col('#0b0c0b'); w.setPadding(S ? 12 : 14, S ? 12 : 16, S ? 12 : 14, S ? 12 : 16);
    const cmd = { cur: 'now', brk: 'next', pre: 'next', end: 'tomorrow', wk: 'monday', none: 'ls' }[M.st] || 'now';
    const p = hs(w);
    tx(p, '~/' + M.cls.toLowerCase() + ' $ ', mono(fs), mu); tx(p, cmd, mono(fs), fg); p.addSpacer();
    if (M.al) { w.addSpacer(2); tx(w, '! ' + M.al.t.toUpperCase() + (M.al.s ? ' · ' + M.al.s.replace(/^.* · /, '') : ''), bold(fs), M.al.k == 'y' ? '#f2b51b' : '#ff5f56'); }
    w.addSpacer(S ? 5 : 6);
    tx(w, '▸ ' + M.s, bold(S ? 15 : 19), ac, { m: .5 });
    w.addSpacer(2);
    tx(w, [room(M), M.a ? M.a + '–' + M.b : ''].filter(Boolean).join(' · '), mono(fs), mu);
    w.addSpacer();
    if (M.pct != null) {
      const n = S ? 10 : 20, k = Math.round(M.pct * n);
      const b = hs(w);
      tx(b, '█'.repeat(k), mono(fs + 1), ac); tx(b, '░'.repeat(n - k), mono(fs + 1), '#2f3a33');
      tx(b, ' ' + Math.round(M.pct * 100) + '%' + (S ? '' : '  # ' + M.lt), mono(fs), S ? fg : mu);
      b.addSpacer();
      if (S) { w.addSpacer(1); tx(w, '# ' + M.lt, mono(fs), mu); }
    } else tx(w, '# ' + M.foot, mono(fs), mu);
    if (F.nx) {
      w.addSpacer(S ? 3 : 4);
      const b = hs(w);
      if (M.nx) { tx(b, 'next → ', mono(fs), mu); tx(b, M.nx.a + ' ' + M.nx.s + (M.nx.r && !S ? ' ' + M.nx.r : ''), mono(fs), fg, { m: .5 }); }
      else tx(b, M.st == 'cur' || M.st == 'brk' || M.st == 'pre' ? 'next → —' : 'exit 0', mono(fs), mu);
      tx(b, ' ▌', mono(fs), ac);
      b.addSpacer();
    }
  } },

  mat: { n: 'Material', ac: '#6750a4', r(w, M, F) {
    const S = F.S, pr = F.ac, bg = mix(pr, WHITE, .85), cd = mix(pr, WHITE, .94), on = mix(pr, BLACK, .66), tr = mix(pr, WHITE, .72);
    const pd = S ? 12 : 14, iw = F.W - pd * 2;
    w.backgroundColor = col(bg); w.setPadding(pd, pd, pd, pd);
    const t = hs(w);
    icon(t, M, S ? 32 : 40, pr, WHITE, S ? 11 : 13);
    if (!S) {
      t.addSpacer(10);
      const v = vs(t);
      alertOr(v, M, S, () => tx(v, M.tag, Font.semiboldSystemFont(12), pr));
      v.addSpacer(2);
      tx(v, M.s, Font.boldSystemFont(22), on, { m: .55 });
    }
    t.addSpacer();
    if (M.r) pill(t, room(M), Font.semiboldSystemFont(S ? 10 : 12), on, cd, S ? 4 : 5, S ? 8 : 10, S ? 9 : 11);
    w.addSpacer();
    if (S) {
      alertOr(w, M, S, () => tx(w, M.tag, Font.semiboldSystemFont(10), pr));
      w.addSpacer(2);
      tx(w, M.s, Font.boldSystemFont(18), on, { l: 2, m: .55 });
      w.addSpacer(6);
    }
    const b = hs(w);
    const bw = iw - (S ? 42 : 52);
    pic(b, barImg(bw, S ? 8 : 10, M.pct || 0, col(pr), col(tr)), bw, S ? 8 : 10);
    b.addSpacer();
    tx(b, M.left != null ? M.left + ' ' + M.lu : M.till, Font.boldSystemFont(S ? 11 : 13), on, { al: 'r' });
    if (F.nx) {
      w.addSpacer(S ? 7 : 9);
      const q = box(w, cd, S ? 10 : 12, S ? 5 : 7, S ? 9 : 11);
      if (M.nx) {
        tx(q, M.nx.a + ' · ' + M.nx.s, Font.semiboldSystemFont(S ? 10 : 12), on);
        q.addSpacer();
        if (M.nx.r && !S) tx(q, M.nx.r, Font.semiboldMonospacedSystemFont(S ? 10 : 12), pr, { al: 'r' });
      } else { tx(q, M.foot, Font.mediumSystemFont(S ? 10 : 12), on); q.addSpacer(); }
    }
  } },

  note: { n: 'Зошит', r(w, M, F) {
    const S = F.S, ink = '#1f2c5e', red = '#c0392b', mx = S ? 26 : 32, iw = F.W - mx - 10 - 14;
    const ser = (n, k) => new Font(k == 'b' ? 'Georgia-Bold' : k == 'i' ? 'Georgia-Italic' : 'Georgia', n);
    w.backgroundImage = paperImg(F.W, F.H, mx); w.setPadding(S ? 11 : 13, mx + 10, S ? 11 : 13, 14);
    const t = hs(w);
    alertOr(t, M, S, () => tx(t, (M.k + ' · ' + M.till).toUpperCase(), ser(S ? 9 : 10), red));
    t.addSpacer();
    tx(t, M.n ? '№ ' + M.n : '', ser(S ? 14 : 16, 'i'), ink, { al: 'r' });
    w.addSpacer();
    tx(w, M.s, ser(S ? 20 : 26, 'b'), ink, { l: 2, m: .55 });
    w.addSpacer(2);
    tx(w, [room(M), M.lt, M.note].filter(Boolean).join(', '), ser(S ? 12 : 13, 'i'), ink, { o: .8 });
    w.addSpacer(S ? 6 : 8);
    pic(w, barImg(iw, 2, M.pct || 0, col(ink, .85), col(ink, .1), 1), iw, 2);
    if (F.nx) {
      w.addSpacer(S ? 5 : 7);
      tx(w, M.nx ? (S ? 'далі о ' + M.nx.a + ' — ' + M.nx.s : 'далі — ' + M.nx.s + ', ' + M.nx.a) : M.foot.toLowerCase(), ser(S ? 12 : 13, 'i'), ink, { o: .75 });
    }
  } },

  dot: { n: 'Точковий дисплей', ac: '#e8261f', r(w, M, F) {
    const S = F.S, ink = '#111111', mu = '#8d8d8a', px = S ? 12 : 15, iw = F.W - 16 - px * 2, mono = n => Font.semiboldMonospacedSystemFont(n);
    w.backgroundColor = col('#e2e2df'); w.setPadding(8, 8, 8, 8);
    const c = vs(w); c.size = new Size(F.W - 16, F.H - 16); c.backgroundColor = col(WHITE); c.cornerRadius = S ? 16 : 18; c.setPadding(S ? 11 : 13, px, S ? 11 : 13, px);
    const t = hs(c, 5);
    if (M.al) alertOr(t, M, S, () => 0);
    else { pic(t, dotImg(7, F.ac), 7, 7); tx(t, M.k.toUpperCase(), mono(S ? 10 : 11), ink); }
    t.addSpacer();
    tx(t, M.n ? M.n + ' УРОК' : '', mono(S ? 10 : 11), mu, { al: 'r' });
    c.addSpacer();
    const [v, u] = big(M), cs = S ? (v.length > 3 ? 3 : 4.4) : (v.length > 3 ? 4.6 : 6.4), im = pixImg(v, cs, ink);
    const row = hs(c); row.bottomAlignContent();
    pic(row, im, im.size.width, im.size.height);
    row.addSpacer(5);
    tx(row, u.toUpperCase(), mono(S ? 10 : 12), mu);
    row.addSpacer();
    if (!S) {
      const r = vs(row);
      tx(r, M.s.toUpperCase(), Font.boldMonospacedSystemFont(14), ink, { al: 'r', m: .5 });
      r.addSpacer(3);
      tx(r, info(M).toUpperCase(), mono(10), mu, { al: 'r' });
    }
    if (S) { c.addSpacer(6); tx(c, M.s.toUpperCase(), Font.boldMonospacedSystemFont(12), ink, { m: .5 }); }
    c.addSpacer(S ? 7 : 10);
    const n = S ? 14 : 30, d = S ? 6 : 6.5;
    pic(c, dotsImg(iw, d, n, Math.round((M.pct || 0) * n), ink, '#dcdcd8'), iw, d);
    if (F.nx) {
      c.addSpacer(S ? 6 : 8);
      tx(c, M.nx ? 'ДАЛІ ' + M.nx.s.toUpperCase() + '  ' + (S ? M.nx.a : nxt(M.nx)) : M.foot.toUpperCase(), mono(S ? 9 : 10), mu, { m: .5 });
    }
  } },

  retro: { n: 'Ретро-вікно', r(w, M, F) {
    const S = F.S, pd = S ? 8 : 10, k = '#000000', sys = n => Font.systemFont(n), bold = n => Font.boldSystemFont(n);
    w.backgroundColor = col('#008080'); w.setPadding(pd, pd, pd, pd);
    const [o, win] = bevel(w, true);
    win.size = new Size(F.W - pd * 2 - 2, F.H - pd * 2 - 2); win.layoutVertically(); win.setPadding(2, 2, 2, 2);
    const ttl = { cur: 'Іде урок', brk: 'Перерва', pre: 'Скоро уроки', end: 'Уроки закінчились', wk: 'Вихідні', none: 'Розклад' }[M.st];
    const tb = hs(win); tb.setPadding(2, 4, 2, 2);
    const gr = new LinearGradient(); gr.colors = M.al ? [col('#7a0000'), col('#d92d20')] : [col('#000080'), col('#1084d0')]; gr.locations = [0, 1];
    gr.startPoint = new Point(0, 0); gr.endPoint = new Point(1, 0); tb.backgroundGradient = gr;
    tx(tb, M.al ? M.al.t + '!' : ttl + ' — ' + M.cls, bold(S ? 9 : 10), WHITE, { m: .5 });
    tb.addSpacer();
    ['_', '□', '×'].forEach((g, i) => {
      if (i) tb.addSpacer(i == 2 ? 2 : 0);
      const [, b] = bevel(tb, true); b.size = new Size(S ? 11 : 13, S ? 9 : 11); b.addSpacer(); tx(b, g, bold(S ? 7 : 8), k); b.addSpacer();
    });
    const mn = hs(win); mn.setPadding(1, 4, 1, 4);
    tx(mn, S ? 'Файл  Вид  Тиждень  ?' : 'Файл   Вид   Тиждень   Довідка', sys(S ? 9 : 10), k); mn.addSpacer();
    const bd = vs(win); bd.setPadding(S ? 3 : 4, 6, 2, 6);
    tx(bd, M.s + (M.r ? (S ? '' : ' · ' + room(M)) : ''), bold(S ? 12 : 14), k, { m: .5 });
    if (S && M.r) tx(bd, room(M) + ' · ' + M.till, sys(9), '#333333');
    bd.addSpacer(S ? 4 : 5);
    const iw = F.W - pd * 2 - 2 - 4 - 12 - 6;
    const [, fr] = bevel(bd, false, WHITE); fr.setPadding(2, 2, 2, 2);
    pic(fr, blocksImg(iw, S ? 8 : 10, M.pct, '#000080'), iw, S ? 8 : 10);
    bd.addSpacer(S ? 3 : 4);
    const msg = M.st == 'cur' ? 'Залишилось приблизно ' + M.left + ' ' + M.lu : M.left != null ? 'До уроку приблизно ' + M.left + ' ' + M.lu : M.st == 'none' ? 'Уроків немає' : 'Наступний урок: ' + M.k.toLowerCase() + ' ' + M.till;
    const mr = hs(bd);
    tx(mr, msg, sys(S ? 9 : 11), k, { m: .5 });
    mr.addSpacer();
    if (!S) { const [, bt] = bevel(mr, true); bt.setPadding(2, 10, 2, 10); tx(bt, 'Прогуляти', sys(10), k); }
    win.addSpacer();
    if (F.nx) {
      const [so, st] = bevel(win, false); st.setPadding(1, 4, 1, 4);
      tx(st, M.nx ? 'Далі: ' + M.nx.s + ' · ' + nxt(M.nx) : M.foot, sys(S ? 8 : 9), k, { m: .5 });
      st.addSpacer();
    }
  } },

  tablo: { n: 'Табло', ac: '#7d1d2f', r(w, M, F) {
    const S = F.S, ac = F.ac, ink = '#111111', yl = '#ffd23f', pd = 7, px = S ? 11 : 14, iw = F.W - pd * 2 - px * 2;
    w.backgroundImage = stripesImg(F.W, F.H, ac); w.setPadding(pd, pd, pd, pd);
    const c = vs(w); c.size = new Size(F.W - pd * 2, F.H - pd * 2); c.backgroundColor = col(WHITE); c.cornerRadius = S ? 13 : 15; c.setPadding(S ? 10 : 12, px, S ? 10 : 12, px);
    const t = hs(c);
    alertOr(t, M, S, () => pill(t, M.wk + (S ? ' НАВЧ. ТИЖДЕНЬ' : ' НАВЧАЛЬНИЙ ТИЖДЕНЬ'), Font.heavySystemFont(S ? 8 : 9), ink, yl, 2, 5, 3));
    t.addSpacer();
    tx(t, M.cls, Font.blackSystemFont(S ? 13 : 15), ink, { al: 'r' });
    c.addSpacer();
    const [v, u] = big(M), g0 = hs(c); g0.bottomAlignContent();
    const tag = (p, s, bg, fg) => pill(p, s, Font.heavySystemFont(S ? 8 : 9), fg, bg, 2, 5, 3);
    if (S) {
      tx(g0, M.s, Font.blackSystemFont(18), ink, { l: 2, m: .5 });
      g0.addSpacer();
      c.addSpacer(3);
      const g = hs(c, 4); g.bottomAlignContent();
      const tg = vs(g, 3);
      if (M.r) tag(tg, room(M).toUpperCase(), ink, WHITE);
      if (M.till) tag(tg, M.till.toUpperCase(), yl, ink);
      g.addSpacer();
      tx(g, v, Font.blackSystemFont(v.length > 3 ? 20 : 28), ac, { m: .6 });
      if (u) tx(g, u.toUpperCase(), Font.heavySystemFont(8), ink);
    } else {
      tx(g0, M.s, Font.blackSystemFont(24), ink, { l: 2, m: .5 });
      g0.addSpacer();
      const rv = hs(g0, 3); rv.bottomAlignContent();
      rv.size = new Size(v.length * (v.length > 3 ? 17 : 24) + (u ? 24 : 0), 0); rv.addSpacer();
      tx(rv, v, Font.blackSystemFont(v.length > 3 ? 26 : 38), ac);
      if (u) tx(rv, u.toUpperCase(), Font.heavySystemFont(9), ink);
      c.addSpacer(7);
      const g = hs(c, 4);
      tag(g, M.st == 'cur' ? M.n + ' УРОК' : M.k.toUpperCase(), ac, WHITE);
      if (M.r) tag(g, room(M).toUpperCase(), ink, WHITE);
      if (M.till) tag(g, M.till.toUpperCase(), yl, ink);
      g.addSpacer();
    }
    c.addSpacer(S ? 6 : 8);
    pic(c, barImg(iw, S ? 4 : 5, M.pct || 0, col(ac), col('#ececec'), 1), iw, S ? 4 : 5);
    if (F.nx) {
      c.addSpacer(S ? 5 : 7);
      tx(c, M.nx ? 'ДАЛІ · ' + M.nx.s.toUpperCase() + '  ' + M.nx.a + (M.nx.r && !S ? ' | ' + M.nx.r : '') : M.foot.toUpperCase(), Font.heavySystemFont(S ? 8 : 9), '#6b6b6b', { m: .5 });
    }
  } }
};

// Розмір віджета в пунктах залежно від ширини екрана iPhone
function wsize(sw) {
  const t = [[428, 170, 364, 382], [414, 169, 360, 379], [390, 158, 338, 354], [375, 155, 329, 345], [360, 148, 321, 324], [0, 141, 292, 311]];
  return (t.find(x => sw >= x[0]) || t[t.length - 1]).slice(1);
}

function lockScreen(w, M, fam) {
  const f = (n, b) => b ? Font.boldSystemFont(n) : Font.systemFont(n);
  if (fam == 'accessoryInline') { tx(w, M.al ? M.al.p : M.st == 'cur' ? M.n + ' урок · ' + M.s + ' · ' + M.lt : M.s + ' ' + M.till, f(12), WHITE); return w; }
  if (fam == 'accessoryCircular') {
    const [v, u] = big(M), l = [[v, Font.boldRoundedSystemFont(v.length > 2 ? 12 : 17), WHITE]];
    if (u) l.push([u, f(8), WHITE]);
    center(w, 56, 56, l, ringImg(56, 5, M.pct || 0, WHITE, '#555555'));
    return w;
  }
  tx(w, M.al ? M.al.p : M.tag, f(12, 1), WHITE);
  tx(w, M.s, f(14, 1), WHITE, { m: .6 });
  tx(w, [info(M), M.lt].filter(Boolean).join(' · '), f(12), WHITE, { o: .8 });
  return w;
}

function build(M, fam, cfg, sw) {
  const w = new ListWidget();
  w.url = SITE;
  w.refreshAfterDate = M.refresh;
  if (/^accessory/.test(fam || '')) return lockScreen(w, M, fam);
  const z = wsize(sw || 390), S = fam == 'small', L = fam == 'large' || fam == 'extraLarge';
  const st = STYLES[cfg.style] || STYLES.glass;
  st.r(w, M, { S, W: S ? z[0] : z[1], H: L ? z[2] : z[0], ac: cfg.ac || st.ac || '#0a84ff', nx: cfg.nx !== false });
  return w;
}

/* ───────────── запуск у Scriptable ───────────── */
async function loadData() {
  const fm = FileManager.local(), p = fm.joinPath(fm.documentsDirectory(), '8b-data.json');
  try {
    const r = new Request(SITE + 'data.json?t=' + Date.now()); r.timeoutInterval = 10;
    const j = await r.loadJSON();
    if (j && Array.isArray(j.schedule)) { fm.writeString(p, JSON.stringify(j)); return j; }
  } catch (e) { console.log('data.json: ' + e); }
  try { if (fm.fileExists(p)) return JSON.parse(fm.readString(p)); } catch (e) { console.log('cache: ' + e); }
  return null;
}
async function loadAlerts(u) {
  try {
    const r = new Request(String(u).trim().replace(/\/+$/, '') + '/'); r.timeoutInterval = 6;
    const j = await r.loadJSON();
    if (!j || !j.regions) return null;
    return { c: j.regions['м. Київ'], o: j.regions['Київська область'] };
  } catch (e) { console.log('alerts: ' + e); return null; }
}
async function main() {
  const cfg = Object.assign({}, CFG);
  String(args.widgetParameter || '').toLowerCase().split(/[\s,;]+/).filter(Boolean).forEach(p => {
    if (STYLES[p]) cfg.style = p; else if (p == '1' || p == '2') cfg.g = +p; else if (/^#?[0-9a-f]{6}$/.test(p)) cfg.ac = '#' + p.replace('#', '');
  });
  const fam = config.widgetFamily || cfg.size || 'medium';
  const scr = Device.screenSize(), sw = Math.min(scr.width, scr.height);
  const D = await loadData();
  let w;
  if (!D) {
    w = new ListWidget(); w.backgroundColor = col('#151612'); w.url = SITE;
    tx(w, 'Немає даних', Font.boldSystemFont(15), WHITE);
    tx(w, 'Відкрий віджет, коли буде інтернет', Font.systemFont(12), '#a5a69c', { l: 2 });
    w.refreshAfterDate = new Date(Date.now() + 10 * 6e4);
  } else {
    const A = cfg.al && D.al ? await loadAlerts(D.al) : null;
    w = build(model(D, new Date(), cfg, A), fam, cfg, sw);
  }
  if (config.runsInWidget || config.runsInAccessoryWidget) Script.setWidget(w);
  else if (fam == 'small') await w.presentSmall();
  else if (fam == 'large') await w.presentLarge();
  else await w.presentMedium();
  Script.complete();
}

if (typeof __WG_EMU__ === 'undefined') await main();
