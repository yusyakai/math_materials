(() => {
const { C, num } = MA, M = MA.math['m1-boxplot'], P = MA.prog;
const INK = '#22304d', GREY = '#5b6780', PALE = '#b8c2d3', QC = [C.main, C.max, C.min];   // QC：Q1・中央値・Q3 の色
const q = m => s => s.m === m, fade = p => p <= 0 ? null : MA.round(p, 3);
const F = { fixed: true }, Z = g => g.fs / 18;

/** 箱ひげ図。cols：4つの部分の色（なければ1色） op：全体の濃さ */
function box(g, e, y, h, { cols, op = 1, w = 3 } = {}) {
  const line = i => cols && cols[i] ? { color: cols[i], w: 7, op } : { color: INK, w, op };
  [[0, 0], [3, 3]].forEach(([i]) => g.seg([e[i], y], [e[i + 1], y], line(i)));
  [e[0], e[4]].forEach(v => g.seg([v, y - h * .5], [v, y + h * .5], { color: INK, w, op }));
  [1, 2].forEach(i => g.rect(e[i], y - h, e[i + 1] - e[i], 2 * h, { fill: cols && cols[i] || C.main, fop: cols && cols[i] ? .55 : .12, color: INK, w, op }));
  g.seg([e[2], y - h], [e[2], y + h], { color: INK, w: w + 2, op });
}
/** 両端に印のついた長さの線 */
const span = (g, a, b, y, color, t, o = {}) => { const k = 5 * Z(g) / g.ky; g.seg([a, y], [b, y], { color, w: 3, op: o.op }); [a, b].forEach(v => g.seg([v, y - k], [v, y + k], { color, w: 3, op: o.op })); if (t) g.text((a + b) / 2, y, t, { ...F, dy: -13 * Z(g), color, bold: true, size: o.size || 1 }); };

/* ---------- 問い1：文の正誤 ---------- */
const ROW = { A: 13.6, B: 4.1 }, BH = 1.15, UP = 1.6, TOP = 6.65;        // 各組の箱の中心、箱の半分の高さ、ドットの台、見出しの高さ（中心から）
const FOCUS = { 1: 'AB', 2: 'AB', 3: 'A', 4: 'B', 5: 'B', 6: 'AB' };
/** 4つの区間の色分け：y 条件に必ず合う、m 合うかもしれない、n 合わない */
const PART = { 1: { A: 'nnmy', B: 'myyy' }, 4: { B: 'mnnn' }, 5: { B: 'nynn' } };
const PCOL = { y: C.max, m: '#f5b48c', n: PALE };
const RNG = { 1: [55, 100], 4: [5, 50], 5: [60, 65] };
const HEAD = { 1: { A: '55点以上は20人以下', B: '55点以上は30人以上' }, 4: { B: '50点以下は10人以下' }, 5: { B: '60〜65点は10人以上' } };
const SHORT = { 1: '55点以上', 4: '50点以下', 5: '60〜65点' };
/** ドットを下から積む。[段] の列。値の位置は動かさない */
const levels = (a, kx, d) => { const last = []; return a.map(v => { const x = v * kx; let k = 0; while (last[k] !== undefined && x - last[k] < d - .01) k++; last[k] = x; return k; }); };
function drawRead(g, s) {
  const z = Z(g), st = s.st, two = s.q === 2, p1 = P(st, 1), pd = two ? 0 : P(st, 2), t = two ? 0 : P(st, 3), top = 21;
  for (let v = 10; v <= 100; v += 10) g.seg([v, 1], [v, top], { color: '#dde4ee', w: 1.4 });
  if (RNG[s.q] && p1 > 0) { const [a, b] = RNG[s.q], y0 = s.q === 1 ? 1 : ROW.B - BH - .4, y1 = s.q === 1 ? top : ROW.B + TOP + (s.q === 4 ? .75 : -.75); g.rect(a, y0, b - a, y1 - y0, { fill: C.band, fop: .5 * p1, color: 'none' }); [a, b].filter(v => v > 5 && v < 100).forEach(v => g.seg([v, y0], [v, y1], { color: C.gold, w: 2.4, dash: true, op: fade(p1) })); }
  g.seg([5, 1], [100, 1], { color: C.gray, w: 2 }); for (let v = 10; v <= 100; v += 5) g.seg([v, 1], [v, v % 10 ? 1.22 : 1.36], { color: C.gray, w: 2 });
  for (let v = 10; v <= 100; v += 10) g.text(v, 1, num(v), { ...F, dy: 12 * z, size: .82, color: GREY });
  let d = 15 * g.u; const high = () => Math.max(...['A', 'B'].flatMap(k => M.EX.map(e => 1 + Math.max(...levels(e[k], g.kx, d))))); while (d > 3 && high() * d > (TOP - UP - .75) * g.ky) d -= .2;
  const lv = k => M.EX.map(e => levels(e[k], g.kx, d));
  ['A', 'B'].forEach(k => {
    const e = M.FIVE[k], y = ROW[k], on = FOCUS[s.q].includes(k), op = on ? 1 : 1 - .72 * p1, part = PART[s.q] && PART[s.q][k], base = y + UP, head = y + TOP;
    box(g, e, y, BH, { op, cols: part && p1 > .5 ? [...part].map(c => PCOL[c]) : null });
    g.text(g.x0, y, k + '組', { ...F, anchor: 'r', dx: -5, bold: true, size: 1.1, color: on || p1 < .5 ? INK : PALE });
    if (!on || p1 <= 0) return;
    if (two) { const p2 = P(st, 2); span(g, e[0], e[4], base + 3.1, C.gold, p1 > .5 && `範囲 ${e[4] - e[0]}`, { op: fade(p1) }); if (p2 > 0) span(g, e[1], e[3], base + .55, C.sub, p2 > .5 && `四分位範囲 ${e[3] - e[1]}`, { op: fade(p2) }); return; }
    const hi = h => ({ color: h, w: 2, dash: true, op: fade(p1) }), a = M.blend(k, t);
    if (part) [1, 2, 3].forEach(i => g.seg([e[i], y + BH], [e[i], base + .3 + 3.3 * pd], hi(C.gray)));
    // 四分位数の名前：判断に使うものだけ
    const nm = { 1: { A: [2], B: [1] }, 3: { A: [2] }, 4: { B: [1] }, 5: { B: [1, 2] }, 6: { A: [], B: [] } }[s.q][k];
    if (p1 > .5) nm.forEach(i => g.text(e[i], y - BH, ['', 'Q_{1}', '中央値'][i], { ...F, dy: 11 * z, bold: true, size: .92, color: INK, ...(nm.length > 1 ? i === 1 ? { anchor: 'r', dx: 4 * z } : { anchor: 'l', dx: -4 * z } : s.q === 1 && i === 2 ? { dx: -11 * z } : {}) }));
    if (s.q === 6) { if (st < 1.5) e.forEach((v, i) => g.seg([v, y - (i % 4 ? BH : BH * .5)], [v, y + (i % 4 ? BH : BH * .5)], { color: C.max, w: 6, op: fade(p1) })); }
    if (s.q === 3) g.seg([50, y - BH], [50, head - .9], { color: C.accent, w: 3, dash: true, op: fade(p1) });
    // 10人ずつ
    if (part && pd < .3) [0, 1, 2, 3].forEach(i => { const c = { y: C.max, m: '#c2610c', n: GREY }[part[i]], gap = 2.5 / g.kx; g.seg([e[i] + gap, base + .5], [e[i + 1] - gap, base + .5], { color: c, w: 5, op: fade(p1) }); if (p1 > .5) g.text((e[i] + e[i + 1]) / 2, base + .5, '10人', { ...F, dy: -14 * z, dx: Math.min(0, ((e[i + 1] - e[i]) * g.kx - 1.95 * g.fs) / 2), bold: true, size: .92, color: c }); });
    if (part && p1 > .5 && pd < .5) label(g, s.q, head, HEAD[s.q][k]);
    if (s.q === 3 && pd < .5 && p1 > .5) g.text(50, head, '20番目と21番目の平均', { ...F, bold: true, color: C.accent });
    if (pd <= 0) return;
    // データの例
    const L = lv(k), r = d / 2 - .4, f = M.COND[s.q]; g.seg([e[0] - 2, base], [e[4] + 2, base], { color: INK, w: 1.6 });
    a.forEach((v, i) => { const l = L[0][i] + (L[1][i] - L[0][i]) * t, c = s.q === 3 ? (i === 19 || i === 20 ? C.accent : '#8fa3c4') : s.q === 6 ? C.main : f(v) ? C.max : '#8fa3c4'; g.pt(v, g.uy(g.Y(base) - r - 1 - l * d), { color: c, r: Math.max(.01, r * pd / g.u) }); });
    if (pd < .5) return;
    if (part) label(g, s.q, head, `${SHORT[s.q]} ${M.count(a, f)}人`);
    if (s.q === 3) g.text(50, head, a[19] === 50 ? '20番目も21番目も50点' : `20番目 ${num(a[19], 0)}点、21番目 ${num(a[20], 0)}点`, { ...F, bold: true, color: C.accent });
    if (s.q === 6) { const m = M.mean(a); g.seg([m, y - BH], [m, head - .75], { color: C.max, w: 4 }).text(m, head, `平均 ${num(m, 1)}点`, { ...F, bold: true, color: C.max }); }
  });
}
const label = (g, k, y, t) => g.text(...{ 1: [56, y], 4: [49, y], 5: [62.5, y] }[k], t, { ...F, anchor: { 1: 'l', 4: 'r', 5: 'm' }[k], bold: true, color: C.max });

/* ---------- 問い2：ヒストグラムとの対応 ---------- */
const HB = 9.3, CELL = .76, CY = { ア: 6.75, イ: 4.35, ウ: 1.95 }, QN = ['Q_{1}', '中央値', 'Q_{3}'], RK = [[10, 11], [20, 21], [30, 31]];
function drawHist(g, s) {
  const z = Z(g), f = M.HIST[s.h], qc = M.quartClass(f), cls = M.CLS, pr = [1, 2, 3].map(i => P(s.st, i, 0, .55)), pb = [1, 2, 3].map(i => P(s.st, i, .5, .7)), pk = [1, 2, 3].map(i => P(s.st, i, .75, 1));
  qc.forEach((c, i) => { if (pb[i] > 0) { g.rect(cls[c], .95, 10, HB - .95, { fill: QC[i], fop: .2 * pb[i], color: 'none' }); if (pb[i] > .5) g.text(cls[c] + 5, .4, QN[i], { ...F, bold: true, color: QC[i], size: .95 }); } });
  cls.forEach(v => g.seg([v, .95], [v, HB], { color: '#cfd8e6', w: 1.4 }).text(v, HB, num(v), { ...F, dy: 12 * z, size: .82, color: GREY }));
  // 1ます＝1人。左の下から順に数える
  const now = Math.max(0, ...pr.map((p, i) => p > 0 ? (i ? RK[i - 1][1] : 0) + (RK[i][1] - (i ? RK[i - 1][1] : 0)) * p : 0)); let n = 0;
  f.forEach((m, i) => { for (let j = 0; j < m; j++) { n++; const k = RK.findIndex(r => r.includes(n)), done = n <= now + 1e-6; g.rect(cls[i], HB + j * CELL, 10, CELL, { fill: done ? k >= 0 ? QC[k] : '#8fa3c4' : '#dbe4f3', fop: 1, color: '#fff', w: 1.4 }); }
    g.rect(cls[i], HB, 10, m * CELL, { color: INK, w: 2.4 }).text(cls[i] + 5, HB + m * CELL, String(m), { ...F, dy: -11 * z, bold: true, color: INK }); });
  g.seg([18, HB], [92, HB], { color: INK, w: 2.4 });
  Object.entries(M.CAND).forEach(([nm, e]) => {
    const out = Math.max(0, ...pk.map((p, i) => M.fits(e, f, i + 1) ? 0 : p)), y = CY[nm], win = pk[2] > .5 && !out;
    box(g, e, y, .75, { op: 1 - .75 * out });
    pb.forEach((p, i) => { if (p > 0) g.seg([e[i + 1], y - .75], [e[i + 1], y + .75], { color: QC[i], w: 7, op: MA.round(p * (1 - .6 * out), 3) }); });
    g.text(g.x0, y, nm, { ...F, anchor: 'r', dx: -8, bold: true, size: 1.25, color: win ? C.max : out > .5 ? PALE : INK });
    if (out > .5) g.text(g.x1, y, '×', { ...F, anchor: 'm', dx: 2, bold: true, size: 1.7, color: GREY }); if (win) g.text(g.x1, y, '○', { ...F, anchor: 'm', dx: 2, bold: true, size: 1.7, color: C.max });
  });
}

/* ---------- 問い3：四分位数の求め方 ---------- */
const data = s => M.LIST.slice(0, s.n);
function drawList(g, s) {
  const a = data(s), r = M.summary(a), z = Z(g), n = s.n, h = r.seats.h, Y = 6.5, br = 8.3, by = 2.9, bh = .95, dot = 10 * z, AX = .9;
  const p = [1, 2, 3, 4].map(i => P(s.st, i)), ord = [['q2', 0, C.max, '中央値'], ['q1', 1, C.main, 'Q_{1}'], ['q3', 2, C.min, 'Q_{3}']], e = r.five;
  g.seg([1, Y], [36, Y], { color: INK, w: 2 }).seg([1, AX], [36, AX], { color: C.gray, w: 2 }); [10, 20, 30].forEach(v => g.seg([v, AX - .1], [v, AX + .1], { color: C.gray, w: 2 }).text(v, AX, num(v), { ...F, dy: 13 * z, size: .85, color: GREY }));
  // 箱（段階4でひげがのびて完成）
  if (p[2] > 0) g.rect(e[1], by - bh, e[3] - e[1], 2 * bh, { fill: C.main, fop: .12 * p[2], color: INK, w: 3, op: fade(p[2]) });
  if (p[3] > 0) [[1, 0], [3, 4]].forEach(([i, j]) => { const x = e[i] + (e[j] - e[i]) * p[3]; g.seg([e[i], by], [x, by], { color: INK, w: 3 }); if (p[3] > .95) g.seg([x, by - bh * .5], [x, by + bh * .5], { color: INK, w: 3 }); });
  if (p[3] > 0) [0, 4].forEach(i => g.seg([e[i], Y], [e[i], Y + (by + bh * .5 - Y) * p[3]], { color: C.gray, w: 1.8, dash: true }));
  ord.forEach(([k, i, c, nm]) => { if (p[i] <= 0) return; const v = r[k], m = r.seats[k].map(j => a[j - 1]), u = P(s.st, i + 1, .3, 1); if (m.length > 1) g.seg([m[0], Y], [m[1], Y], { color: c, w: 8, op: fade(p[i]) });
    g.seg([v, Y], [v, Y + (by + bh - Y) * u], { color: c, w: 3, dash: true }); if (u > .9) { g.seg([v, by - bh], [v, by + bh], { color: c, w: 7 }).text(v, by - bh, nm, { ...F, dy: 14 * z, color: c, bold: true }); } });
  if (p[1] > 0) { const side = (i, j, t, c, q) => { if (q <= 0) return; const l = a[i] - .7, u = a[j] + .7, k = .35; g.seg([l, br], [u, br], { color: c, w: 3, op: fade(q) }).seg([l, br], [l, br - k], { color: c, w: 3, op: fade(q) }).seg([u, br], [u, br - k], { color: c, w: 3, op: fade(q) }); if (q > .5) g.text((l + u) / 2, br, `${t} ${h}個`, { ...F, dy: -14 * z, color: c, bold: true }); };
    side(0, h - 1, '下位', C.main, p[1]); side(n - h, n - 1, '上位', C.min, p[2]); if (n % 2 && p[1] > .5) g.text(a[h], br, '除く', { ...F, dy: -14 * z, color: C.max, bold: true }); }
  const used = ord.filter(([, i]) => p[i] > .5).flatMap(([k, , c]) => r.seats[k].map(i => [i, c]));
  a.forEach((v, i) => { const u = used.find(x => x[0] === i + 1), c = u ? u[1] : '#8fa3c4'; g.pt(v, Y, { color: c, r: dot / g.u }).text(v, Y, num(v), { ...F, dy: -22 * z, color: u ? c : INK, bold: true }); });
}

/* ---------- 文章 ---------- */
const TXT = {
  1: '$55$ 点以上の人は、A組よりB組のほうが多い。', 2: 'B組は、範囲も四分位範囲もA組より大きい。', 3: 'A組には、$50$ 点の人がいる。',
  4: 'B組で、$50$ 点以下の人は15人以上いる。', 5: 'B組で、$60$ 点以上 $65$ 点以下の人は10人以上いる。', 6: '平均点は、A組よりB組のほうが高い。'
};
const VER = { T: '正しい', F: '正しくない', U: '分からない' }, NO = ['', '①', '②', '③', '④', '⑤', '⑥'];
const WHY = {
  1: 'A組の20番目は $50$ 点以下だから、$55$ 点以上は20人以下。B組の11番目は $60$ 点以上だから、30人以上。',
  2: '範囲は $80\\gt70$ でB組、四分位範囲は $40\\gt15$ でA組が大きい。',
  3: '中央値 $50$ 点は20番目と21番目の平均。$50$ 点の人がいるかどうかは決まらない。',
  4: 'B組の11番目は $60$ 点以上だから、$50$ 点以下は多くても10人。ひげの長さは人数ではない。',
  5: '11番目から20番目までの10人は $60$ 点以上 $65$ 点以下。区間が短くても10人いる。',
  6: '平均値は、箱ひげ図の5つの値だけでは決まらない。'
};
const cnt = (e, k, i) => M.count(M.EX[e][k], M.COND[i]), av = (e, k) => num(M.mean(M.EX[e][k]), 1), ST0 = 'まず、箱ひげ図だけを見て判断する。', NEXT = '例2（箱ひげ図は同じ）：';
const READ = {
  1: [ST0, 'A組は中央値が $50$ 点だから、下の20人は $50$ 点以下。B組は $Q_1$ が $60$ 点だから、上の30人は $60$ 点以上。うすい色の10人は決まらない。', `データの例1：$55$ 点以上は、A組${cnt(0, 'A', 1)}人、B組${cnt(0, 'B', 1)}人。`, `${NEXT}A組${cnt(1, 'A', 1)}人、B組${cnt(1, 'B', 1)}人。やはりB組のほうが多い。`],
  2: [ST0, '範囲は、最大値から最小値を引いた値。ひげの端から端までの長さ。', '四分位範囲は $Q_3-Q_1$。箱の長さ。'],
  3: [ST0, 'A組の中央値は $50$ 点。40人の中央値は、下から20番目と21番目の平均。', 'データの例1：20番目も21番目も $50$ 点。$50$ 点の人がいる。', `${NEXT}20番目は $${M.EX[1].A[19]}$ 点、21番目は $${M.EX[1].A[20]}$ 点。$50$ 点の人はいない。`],
  4: [ST0, '4つの区間に10人ずつ。$Q_1$ が $60$ 点なので、上の30人は $60$ 点以上。$50$ 点以下になれるのは、下の10人だけ。', `データの例1：$50$ 点以下は${cnt(0, 'B', 4)}人。`, `${NEXT}$50$ 点以下は${cnt(1, 'B', 4)}人。10人をこえることはない。`],
  5: [ST0, '4つの区間に10人ずつ。$Q_1$ の $60$ 点から中央値の $65$ 点までに、下から11〜20番目の10人がいる。', `データの例1：$60$ 点以上 $65$ 点以下は${cnt(0, 'B', 5)}人。`, `${NEXT}ちょうど $60$ 点、$65$ 点の人が増えて${cnt(1, 'B', 5)}人。10人より少なくはならない。`],
  6: [ST0, '箱ひげ図から読めるのは、最小値、$Q_1$、中央値、$Q_3$、最大値の5つ。', `データの例1：平均は、A組 $${av(0, 'A')}$ 点、B組 $${av(0, 'B')}$ 点。B組のほうが高い。`, `${NEXT}A組 $${av(1, 'A')}$ 点、B組 $${av(1, 'B')}$ 点。A組のほうが高い。`]
};
const cl = (h, i) => { const c = M.quartClass(M.HIST[h])[i]; return `$${M.CLS[c]}$〜$${M.CLS[c + 1]}$`; }, KIN = ['$Q_1$', '中央値', '$Q_3$'];
const histSteps = h => ['ヒストグラムの1ますを1人とみる。', ...[0, 1, 2].map(i => { const gone = k => Object.keys(M.CAND).filter(n => !M.fits(M.CAND[n], M.HIST[h], k)), old = [...Array(i)].flatMap((_, j) => gone(j + 1)), now = gone(i + 1).filter(n => !old.includes(n)); return `${KIN[i]}は${RK[i].join('・')}番目の平均。左から数えると、色のついた2ますで、${cl(h, i)} 点の階級。${now.length ? `${now.join('と')}は合わない。` : i === 2 ? `残った${M.answer(M.HIST[h])[0]}は、これも合う。` : ''}`; })];
const ord = r => r.join('番目と') + '番目', half = (r, off) => ord(r.map(i => i - off));
const listSteps = n => { const x = M.seats(n), two = r => r.length > 1 ? 'の平均' : ''; return [`小さい順に並んだ $${n}$ 個のデータ。`, `真ん中は${ord(x.q2)}。${x.q2.length > 1 ? 'この2つの平均' : 'これ'}が中央値。`, `${n % 2 ? '真ん中の1個を除いた' : '半分に分けた'}下位 $${x.h}$ 個の真ん中${two(x.q1)}が $Q_1$。`, `上位 $${x.h}$ 個の真ん中${two(x.q3)}が $Q_3$。`, '最小値と最大値までひげをのばすと、箱ひげ図ができる。箱の長さが四分位範囲。']; };
const tbl = rows => '<table style="margin:.4em 0">' + rows.map(r => `<tr>${r.map((c, i) => `<t${i ? 'd' : 'h'}>${c}</t${i ? 'd' : 'h'}>`).join('')}</tr>`).join('') + '</table>';
const avg = v => v.length > 1 ? `\\dfrac{${v.join('+')}}{2}=` : '';

MA.define({
  id: 'm1-boxplot', subject: '1', unit: 'データの分析',
  title: '箱ひげ図の読み取り',
  lead: '箱ひげ図だけから、文が正しいか、正しくないか、分からないかを判断する。人数は「下から何番目」で考える。',
  problem: s => s.m === 'read' ? `40人ずつのA組とB組の、テストの得点（整数）の箱ひげ図である。次の文は「正しい」「正しくない」「この図からは分からない」のどれか。<br><b style="color:${C.main}">${NO[s.q]} ${TXT[s.q]}</b>`
    : s.m === 'hist' ? '40人の得点のヒストグラムである（各階級は左の値以上、右の値未満）。同じデータの箱ひげ図は、ア、イ、ウのどれか。'
    : `次の $${s.n}$ 個のデータの中央値、第1四分位数 $Q_1$、第3四分位数 $Q_3$、四分位範囲を求めよ。<br>${data(s).map(v => `$${v}$`).join(', ')}`,
  vary: s => s.m === 'read' ? '文 ①〜⑥ を1つずつ' : s.m === 'hist' ? 'ヒストグラム 1〜3（ア、イ、ウは同じ）' : 'データの個数 $n$ を $9$ から $12$ まで',
  params: [
    { key: 'm', type: 'choice', pick: true, label: '問い', init: 'read', options: [['read', '文の正誤'], ['hist', 'ヒストグラム'], ['calc', '四分位数']], onset: () => ({ st: 0, a: '' }) },
    { key: 'q', type: 'choice', label: '文', init: 1, options: ['55点以上の人数', '範囲と四分位範囲', '50点の人', '50点以下の人数', '60〜65点の人数', '平均点'].map((t, i) => [i + 1, `${NO[i + 1]} ${t}`]), onset: () => ({ st: 0, a: '' }), when: q('read') },
    { key: 'a', type: 'choice', label: '判断', init: '', options: Object.entries(VER), when: q('read') },
    { key: 'h', type: 'choice', label: 'ヒストグラム', init: 1, options: [[1, '1'], [2, '2'], [3, '3']], onset: () => ({ st: 0 }), when: q('hist') },
    { key: 'n', label: '$n$', name: '個数n', min: 9, max: 12, step: 1, init: 11, marks: [9, 10, 11, 12], when: q('calc') },
    { key: 'st', type: 'step', init: 0, ms: 1600, steps: s => s.m === 'read' ? READ[s.q] : s.m === 'hist' ? histSteps(s.h) : listSteps(s.n) }
  ],
  plots: [
    { ratio: .9, when: q('read'), view: { x: [5, 100], y: [0, 21.4], pad: [4, 12, 4, 46] }, draw: drawRead },
    { ratio: .9, when: q('hist'), view: { x: [18, 92], y: [0, 20.2], pad: [4, 26, 4, 40] }, draw: drawHist },
    { ratio: .8, when: q('calc'), view: { x: [0, 37], y: [0, 10], pad: [6, 12, 6, 12] }, draw: drawList }
  ],
  thumb: { q: 1, st: 1 }, thumbPlot: 0,
  table: (s, on) => {
    if (s.m === 'read') { const v = VER[M.CLAIMS[s.q].verdict], o = on('j' + s.q); return { rows: [[`文 ${NO[s.q]}`, { calc: 'j' + s.q, label: '判定', ask: 'を見る', value: v }]], note: o ? (s.a ? `<b>${s.a === M.CLAIMS[s.q].verdict ? '○ 判断と同じ。' : '× 判断とちがう。'}</b>` : '') + WHY[s.q] : '' }; }
    if (s.m === 'hist') return { head: ['', '下から', '入る階級'], rows: [0, 1, 2].map(i => [`<span style="color:${QC[i]}">${KIN[i]}</span>`, `${RK[i].join('・')}番目`, { calc: `h${s.h}${i}`, label: '階級', ask: 'を見る', value: cl(s.h, i) + ' 点' }]), note: [0, 1, 2].every(i => on(`h${s.h}${i}`)) ? `3つとも合うのは <b>${M.answer(M.HIST[s.h])[0]}</b>。` : '' };
    const a = data(s), r = M.summary(a), f = k => `$${avg(r.seats[k].map(i => a[i - 1]))}${num(r[k])}$`, h = r.seats.h;
    return { head: ['使うデータ', '求める値'], rows: [[`全体 $${s.n}$ 個`, { calc: 'q2', label: '中央値', value: f('q2') }], [`下位 $${h}$ 個`, { calc: 'q1', label: '$Q_1$', value: f('q1') }], [`上位 $${h}$ 個`, { calc: 'q3', label: '$Q_3$', value: f('q3') }], ['四分位範囲', { calc: 'iqr', label: '$Q_3-Q_1$', value: `$${num(r.iqr)}$` }]] };
  },
  points: [
    '40人なら、$Q_1$ は10・11番目、中央値は20・21番目、$Q_3$ は30・31番目の平均。',
    '4つの区間には、長くても短くても、約 $25\\,\\%$ ずつ入る。',
    '平均値や、ある得点の人がいるかどうかは、箱ひげ図からは分からない。',
    '個数が奇数のときは、真ん中の1個を除いて、下位と上位に分ける。'
  ],
  exercises: [
    { level: '基本', q: '次の9個のデータの最小値、$Q_1$、中央値、$Q_3$、最大値を求め、四分位範囲を答えよ。<br>$7,\\ 3,\\ 12,\\ 5,\\ 9,\\ 15,\\ 4,\\ 8,\\ 10$', hint: 'まず小さい順に並べる。真ん中の1個は下位にも上位にも入れない。',
      a: '小さい順に $3,\\ 4,\\ 5,\\ 7,\\ 8,\\ 9,\\ 10,\\ 12,\\ 15$。中央値は5番目の $8$。<br>下位 $3,4,5,7$ から $Q_1=\\dfrac{4+5}{2}=4.5$、上位 $9,10,12,15$ から $Q_3=\\dfrac{10+12}{2}=11$。<br>最小値 $3$、最大値 $15$、四分位範囲は $11-4.5=6.5$。' },
    { level: '標準', q: `次の表は、20人ずつのP班とQ班の、テストの得点（整数）をまとめたものである。${tbl([['', '最小値', '$Q_1$', '中央値', '$Q_3$', '最大値'], ['P班', '$12$', '$30$', '$44$', '$58$', '$80$'], ['Q班', '$18$', '$40$', '$52$', '$56$', '$74$']])}次の文は「正しい」「正しくない」「この表からは分からない」のどれか。<br>① 範囲も四分位範囲も、P班のほうが大きい。<br>② Q班で、$40$ 点以上の人は10人以下である。<br>③ Q班の平均点は $52$ 点である。<br>④ P班で、$44$ 点以上 $58$ 点以下の人は5人以上いる。`, hint: '20人の $Q_1$ は5・6番目、中央値は10・11番目、$Q_3$ は15・16番目の平均。',
      a: '① <b>正しい</b>。範囲は $68$ と $56$、四分位範囲は $28$ と $16$。<br>② <b>正しくない</b>。6番目は $40$ 点以上だから、6番目から20番目までの15人が $40$ 点以上。<br>③ <b>分からない</b>。$52$ 点は中央値。平均値は表の5つの値だけでは決まらない。<br>④ <b>正しい</b>。11番目は $44$ 点以上、15番目は $58$ 点以下だから、この5人が入る。' },
    { level: '標準', q: `次の表は、40人の1日の読書時間（分）をまとめたものである。${tbl([['時間', '$0$〜$10$', '$10$〜$20$', '$20$〜$30$', '$30$〜$40$', '$40$〜$50$', '$50$〜$60$'], ['人数', '$3$', '$9$', '$12$', '$8$', '$5$', '$3$']])}（各階級は左の値以上、右の値未満）<br>このデータの箱ひげ図の $Q_1$、中央値、$Q_3$ の組として考えられるものを、ア〜エから選べ。<br>ア　$16,\\ 26,\\ 37$　　イ　$22,\\ 27,\\ 36$<br>ウ　$14,\\ 24,\\ 43$　　エ　$17,\\ 33,\\ 38$`, hint: '人数を左から足して、10・11番目、20・21番目、30・31番目の人がどの階級にいるかを調べる。',
      a: '左から足した人数は $3,\\ 12,\\ 24,\\ 32,\\ 37,\\ 40$。<br>10・11番目は $10$〜$20$、20・21番目は $20$〜$30$、30・31番目は $30$〜$40$ の階級にいる。<br>$Q_1$、中央値、$Q_3$ がこの順にこの階級に入るのは<b>ア</b>だけ。' },
    { level: '標準', q: '次の10個のデータについて、$Q_1-1.5\\times$（四分位範囲）より小さい値と、$Q_3+1.5\\times$（四分位範囲）より大きい値を外れ値とする。外れ値をすべて求めよ。<br>$6,\\ 18,\\ 20,\\ 21,\\ 23,\\ 24,\\ 25,\\ 26,\\ 28,\\ 38$', hint: '下位5個、上位5個の中央値を求める。',
      a: '下位5個の3番目から $Q_1=20$、上位5個の3番目から $Q_3=26$。四分位範囲は $6$。<br>境目は $20-9=11$ と $26+9=35$ だから、外れ値は $6$ と $38$。' },
    { level: '発展', q: '8個のデータ $3,\\ 6,\\ 8,\\ 11,\\ 13,\\ 16,\\ 20,\\ a$ の四分位範囲が $9$ になるような整数 $a$ をすべて求めよ。', hint: '$a\\leqq 11$ なら $a$ は下位、$a\\geqq 11$ なら上位に入る。',
      a: '<p>$a\\leqq11$ のとき、上位は $11,13,16,20$ で $Q_3=14.5$。よって $Q_1=5.5$。<br>下位は $3,6,8,a$ で、真ん中の2つの和が $11$ になるのは $6$ と $a$ が並ぶときだから $a=5$。</p><p>$a\\geqq11$ のとき、下位は $3,6,8,11$ で $Q_1=7$。よって $Q_3=16$。<br>上位は $13,16,20,a$ で、真ん中の2つの和が $32$ になるのは $16$ と $a$ が並ぶときだから $a=16$。</p><p>どちらも条件に合うので $a=5,\\ 16$。</p>' }
  ]
});
})();
