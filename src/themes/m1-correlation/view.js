(() => {
const { C, num, prog, clamp } = MA, M = MA.math['m1-correlation'];
const q = m => s => s.m === m, GREY = '#5b6780', F = { fixed: true, bold: true }, Z = g => g.fs / 18;
const col = v => v > 1e-9 ? C.max : v < -1e-9 ? C.min : C.gray, KANA = ['ア', 'イ', 'ウ', 'エ'], AB = 'ABCDEF';
const SIX = M.stats(M.SIX), nine = M.stats(M.nine), ten = s => M.stats(M.withP(...M.PLACE[s.pos]));
/** 軸と目盛り（5と10だけ） */
const frame = (g, R, T) => { const z = Z(g); g.seg([0, 0], [R, 0], { color: C.gray, w: 1.8 }).seg([0, 0], [0, T], { color: C.gray, w: 1.8 }).text(R, 0, 'x', { fixed: true, dx: 12 * z }).text(0, T, 'y', { fixed: true, dy: -12 * z });
  [5, 10].forEach(v => { if (v <= R) g.seg([v, -.1], [v, .1], { color: C.gray, w: 1.8 }).text(v, 0, num(v), { fixed: true, dy: 15 * z, size: .8, color: GREY }); if (v <= T) g.seg([-.07, v], [.07, v], { color: C.gray, w: 1.8 }).text(0, v, num(v), { fixed: true, dx: -15 * z, size: .8, color: GREY }); }); };
const means = (g, mx, my, R, T, op = 1, o = {}) => { if (op <= 0) return; g.seg([mx, 0], [mx, T], { color: C.gold, w: 2.4, op, ...o }).seg([0, my], [R, my], { color: C.gold, w: 2.4, op, ...o }); if (op > .5) g.text(mx, T, '\\bar{x}', { ...F, dy: -12 * Z(g), color: C.gold }).text(R, my, '\\bar{y}', { ...F, dx: 13 * Z(g), color: C.gold }); };
/** 平均の点を角、データの点を反対の角とする長方形。turn：平均の点のまわりに回す角 */
const rect = (g, m, p, v, op, turn = 0, o = {}) => { if (op <= 0) return; const c = Math.cos(turn), s = Math.sin(turn), at = (x, y) => [m[0] + x * c - y * s, m[1] + x * s + y * c], [a, b] = [p[0] - m[0], p[1] - m[1]]; g.poly([at(0, 0), at(a, 0), at(a, b), at(0, b)], { fill: col(v), fop: .28 * op, color: col(v), w: 2.4, op, ...o }); };

/* ---------- 問い1：共分散と相関係数の式の意味 ---------- */
function drawMean(g, s) {
  const st = s.st, P = (i, a, b) => prog(st, i, a, b), R = 10.3, T = 9.4, m = [SIX.mx, SIX.my], z = Z(g), L = M.SIX;
  for (let v = 1; v <= 10; v++) { g.seg([v, 0], [v, 9.2], { color: '#e2e8f0', w: 1 }); if (v < 10) g.seg([0, v], [10.2, v], { color: '#e2e8f0', w: 1 }); } frame(g, R, T); means(g, m[0], m[1], R, T, P(1));
  const gone = P(5, 0, .3), turn = P(4, .1, .6) * Math.PI / 2, off = P(4, .7, 1);
  const show = i => i === 5 ? P(2, .6, 1) : P(3, i * .16, i * .16 + .3);
  // 打ち消しあう組：C を回すと B に、D を回すと E に重なる
  L.forEach((p, i) => { const neg = i === 2 || i === 3, pair = i > 0 && i < 5, op = show(i) * (1 - gone); if (!pair) rect(g, m, p, SIX.prod[i], op); else if (off < 1) rect(g, m, p, SIX.prod[i], op * (1 - off), neg ? turn : 0); if (pair && off > 0) rect(g, m, p, SIX.prod[i], op * off, 0, { fill: 'none', dash: true, w: 1.4, op: .5 * op * off }); });
  if (st > 1 && st < 3) { const [x, y] = L[5], a = P(2, 0, .3), b = P(2, .3, .6); g.seg(m, [m[0] + (x - m[0]) * a, m[1]], { color: C.main, w: 6 }); if (b > 0) g.seg([x, m[1]], [x, m[1] + (y - m[1]) * b], { color: C.sub, w: 6 });
    if (a === 1) g.side(m, [x, m[1]], num(x - m[0]), { from: [x, y], bold: true, color: C.main }); if (b === 1) g.side([x, m[1]], [x, y], num(y - m[1]), { from: m, bold: true, color: C.sub }); if (st === 2) g.text((m[0] + x) / 2, m[1] + (y - m[1]) * .75, `面積 ${num(SIX.prod[5])}`, { ...F, color: C.ink }); }
  if (st === 3) L.forEach((p, i) => { const w = Math.abs(p[0] - m[0]), h = Math.abs(p[1] - m[1]); if (w * h > 3) g.text((m[0] + p[0]) / 2 + Math.sign(p[0] - m[0]) * 1, (m[1] + p[1]) / 2 + Math.sign(p[1] - m[1]) * .7, '＋', { ...F, color: C.max, size: 1.2 }); else if (SIX.prod[i] < 0) g.text((m[0] + p[0]) / 2, (m[1] + p[1]) / 2, '−', { ...F, color: C.min, size: 1.2 }); });
  if (st === 4) for (const i of [0, 5]) g.text((m[0] + L[i][0]) / 2, m[1] + (L[i][1] - m[1]) * .75, num(SIX.prod[i]), { ...F, size: 1.2 });
  const e = P(5, .3, 1); if (e > 0) { g.rect(m[0], m[1], SIX.sx * SIX.r * e, SIX.sy, { fill: C.max, fop: .4, color: 'none' }).rect(m[0], m[1], SIX.sx, SIX.sy, { color: C.ink, w: 3 }); if (e === 1) g.text(m[0] + SIX.sx * SIX.r / 2, m[1] + SIX.sy / 2, 's_{xy}', { ...F, size: 1.2 }).text(m[0] + SIX.sx / 2, m[1], 's_{x}', { ...F, dy: 14 * z }).text(m[0], m[1] + SIX.sy / 2, 's_{y}', { ...F, anchor: 'r', dx: -7 * z }); }
  L.forEach((p, i) => { const c = st >= 5 ? '#94a3b8' : show(i) > .5 ? col(SIX.prod[i]) : C.main; g.pt(...p, { r: 7, color: c }).text(...p, AB[i], { ...F, dx: (p[0] < m[0] ? -15 : 15) * z, dy: (p[1] < m[1] ? 12 : -12) * z, color: c }); });
}
const pr = i => { const p = M.SIX[i]; return [p[0] - SIX.mx, p[1] - SIX.my, SIX.prod[i]]; }, pt = i => `$\\mathrm{${AB[i]}}$`;
const MEAN = ['6人の $x$ と $y$ の散布図。右上がりの強さを、1つの数で表したい。',
  '$x$ の平均 $\\bar{x}$ と $y$ の平均 $\\bar{y}$ の線を引く。平均からの差が偏差。',
  `${pt(5)} の偏差は $${pr(5)[0]}$ と $${pr(5)[1]}$。偏差の積 $${pr(5)[0]}\\times${pr(5)[1]}=${pr(5)[2]}$ は、この長方形の面積。`,
  `左下の ${pt(0)}, ${pt(1)} は負×負で、積は正（赤）。左上の ${pt(2)} と右下の ${pt(3)} は、片方だけ負なので積も負（緑）。`,
  `緑を回すと、同じ面積の赤に重なって打ち消しあう。残った赤の合計 $${num(SIX.pos + SIX.neg)}$ を6でわった平均が共分散 $s_{xy}$`,
  '共分散が、横 $s_x$、縦 $s_y$（標準偏差）の長方形の何倍か。これが相関係数 ${r=\\dfrac{s_{xy}}{s_xs_y}}$'];

/* ---------- 問い2：散布図と相関係数の対応 ---------- */
const CX = [0, 11.6], CY = [12.3, 0];
function drawRead(g, s) {
  const p1 = prog(s.st, 1), p2 = prog(s.st, 2), z = Z(g);
  M.plots(s.set).forEach(({ r, pts }, i) => { const ox = CX[i % 2], oy = CY[i >> 1], S = M.stats(pts), A = (x, y) => [ox + x, oy + y];
    g.rect(ox, oy, 10, 10, { color: '#94a3b8', w: 1.8, fill: '#fff', fop: 1 });
    if (p1 > 0) { [[5, 5, C.max], [0, 0, C.max], [0, 5, C.min], [5, 0, C.min]].forEach(([x, y, c]) => g.rect(ox + x, oy + y, 5, 5, { fill: c, fop: .09 * p1, color: 'none' })); g.seg(A(5, 0), A(5, 10), { color: C.gold, w: 2, op: p1 }).seg(A(0, 5), A(10, 5), { color: C.gold, w: 2, op: p1 }); }
    if (p2 > 0 && r) { const k = Math.sign(r) * S.sy / S.sx, l = Math.min(4.6, 4.6 / Math.abs(k)); g.seg(A(5 - l * p2, 5 - k * l * p2), A(5 + l * p2, 5 + k * l * p2), { color: C.ink, w: 2.6, dash: true }); }
    pts.forEach(([x, y], j) => g.pt(ox + x, oy + y, { r: 4.6, color: p1 > .5 ? col(S.prod[j]) : C.main }));
    g.text(ox, oy + 10, KANA[i], { ...F, anchor: 'l', dy: -11 * z, size: 1.1 }); });
}
const list = k => M.SETS[k].map(x => x[0]).sort((a, b) => a - b).map(v => `$${num(v)}$`).join(', ');
const READ = k => ['まず図だけを見て、右上がりか右下がりか、直線にどれだけ近いかを考える。',
  '平均の線で分ける。偏差の積が正（赤）の側が強ければ $r>0$、負（緑）の側が強ければ $r<0$、つり合えば $r$ は $0$ に近い。',
  +k === 2 ? '直線に近いほど、$r$ は $1$ か $-1$ に近い。イは曲線の上に並ぶが、赤と緑がつり合うので $r=0$' : '同じ符号なら、直線に近いほうが $1$ か $-1$ に近い。傾きがゆるいアでも、直線に近ければ $r$ は大きい。'];

/* ---------- 問い3：y を k 倍 ---------- */
function drawTimes(g, s) {
  const st = s.st, k = s.k, O = M.stats(M.TEN), N = M.stats(M.times(k)), R = 10.3, T = 12.3, z = Z(g), p = prog(st, 1), p2 = prog(st, 2), a = [9, 8], b = [9, 8 * k], one = p * (1 - .75 * p2);
  frame(g, R, T); if (p > 0) { g.seg([5, 0], [5, T], { color: C.gold, w: 2.2, op: p }).seg([0, O.my], [R, O.my], { color: '#94a3b8', w: 2.2, dash: true, op: p }).seg([0, N.my], [R, N.my], { color: C.gold, w: 2.2, op: p }); g.text(5, T, '\\bar{x}', { ...F, dy: -12 * z, color: C.gold }); }
  if (p2 > 0) M.times(k).forEach((q, i) => { if (i < 9) rect(g, [N.mx, N.my], q, N.prod[i], .5 * p2); });
  if (p > 0) { rect(g, [O.mx, O.my], a, 1, p, 0, { fill: '#64748b', fop: .12 * p, color: '#64748b', dash: true, op: one > .5 ? 1 : .4 }); rect(g, [N.mx, N.my], b, 1, p); if (st >= 1 && st < 2) { g.text(9, (O.my + a[1]) / 2, '3', { ...F, dx: -9 * z, anchor: 'r', color: '#475569' }).text(9, (N.my + b[1]) / 2, '3k', { ...F, dx: 9 * z, anchor: 'l', color: C.max }).text(7, Math.min(O.my, N.my), '4', { ...F, dy: 14 * z, color: C.main }); } }
  M.TEN.forEach(q => g.pt(...q, { open: true, r: 6, color: '#64748b' })); M.times(k).forEach(q => g.pt(...q, { r: 6.5, color: C.main }));
}
const TIMES = ['白い点がもとのデータ、青い点が $y$ を $k$ 倍したデータ。',
  '右上の点で比べる。$x$ の偏差は $4$ のまま、$y$ の偏差は $3$ から $3k$ へ。偏差の積は $k$ 倍になる。',
  'どの点でも積が $k$ 倍なので、共分散 $s_{xy}$ も $k$ 倍。$y$ の偏差がすべて $k$ 倍なので、標準偏差 $s_y$ も $k$ 倍。',
  '$r=\\dfrac{k\\,s_{xy}}{s_x\\cdot k\\,s_y}$ となり、$k$ は約分される。相関係数は変わらない。'];

/* ---------- 問い4：1点を除く ---------- */
function drawOne(g, s) {
  const p = M.PLACE[s.pos], t = ten(s), R = 10.6, T = 10.6, z = Z(g), a = prog(s.st, 1), out = prog(s.st, 2, 0, .35), mv = prog(s.st, 2, .35, 1), m = [t.mx + (nine.mx - t.mx) * mv, t.my + (nine.my - t.my) * mv];
  frame(g, R, T); if (mv > 0) means(g, t.mx, t.my, R, T, .45, { dash: true, w: 1.6 }); means(g, m[0], m[1], R, T, a);
  if (Math.abs(t.prod[9]) > .5) rect(g, [t.mx, t.my], p, t.prod[9], a * (1 - out));
  M.nine.forEach(q => g.pt(...q, { r: 7, color: C.main })); g.pt(...p, { open: out > .5, r: 9, color: out > .5 ? '#94a3b8' : C.accent }).text(...p, 'P', { ...F, dx: 17 * z, dy: (p[1] > 9.5 ? 15 : -15) * z, color: out > .5 ? '#94a3b8' : C.accent });
}
const ONE = { a: ['右下に外れた $\\mathrm{P}$ がある。', '$\\mathrm{P}$ の偏差の積は、負で大きい。1点だけで積の合計を大きく減らし、$r$ を小さくしている。', '$\\mathrm{P}$ を除くと、残りの9点は直線に近い。相関係数は大きくなる。'],
  b: ['$\\mathrm{P}$ は、ほかの点と同じ右上がりの並びの、いちばん先にある。', '$\\mathrm{P}$ の偏差の積は、正で大きい。$r$ を大きくしている点。', '$\\mathrm{P}$ を除くと、相関係数は少し小さくなる。'],
  c: ['$\\mathrm{P}$ は、平均の点のすぐ近くにある。', '$\\mathrm{P}$ の偏差は両方とも $0$ に近い。積もほとんど $0$ で、$r$ への影響は小さい。', '$\\mathrm{P}$ を除いても、相関係数はほとんど変わらない。'] };

const rt = v => `$${num(v)}$`, fall = (v, e = 9) => `${Math.abs(MA.round(v, 2) - v) < 1e-9 ? '' : '約 '}$${num(v)}$`;
const STEP = s => ({ mean: () => MEAN, read: () => READ(s.set), times: () => TIMES, one: () => ONE[s.pos] })[s.m]();
MA.define({
  id: 'm1-correlation', subject: '1', unit: 'データの分析',
  title: '散布図と相関係数',
  lead: '偏差の積を長方形の面積で見て、共分散と相関係数の式の意味をつかみ、散布図から相関係数を読み取る。',
  problem: s => s.m === 'mean' ? '6人の $x$ と $y$ の値を散布図に表した。共分散 $s_{xy}$ と相関係数 $r$ を求めよ。'
    : s.m === 'read' ? `散布図ア〜エの相関係数は、${list(s.set)} のどれかである。それぞれどれか。`
    : s.m === 'times' ? '10組のデータ $(x,\\ y)$ がある。$y$ の値をすべて $k$ 倍（$k>0$）すると、共分散 $s_{xy}$ と相関係数 $r$ はそれぞれどうなるか。'
    : '散布図の10個の点から、点 $\\mathrm{P}$ を除く。相関係数は大きくなるか、小さくなるか、ほとんど変わらないか。',
  vary: s => ({ mean: 'なし（データはこの6人）', read: '図の組 1、2', times: '$k$ を $0.2$ から $1.5$ まで', one: '除く点 $\\mathrm{P}$ の場所' })[s.m],
  params: [
    { key: 'm', type: 'choice', pick: true, label: '問い', init: 'mean', options: [['mean', '式の意味'], ['read', '読み取り'], ['times', '$y$ を $k$ 倍'], ['one', '1点を除く']], onset: () => ({ st: 0 }) },
    { key: 'set', type: 'choice', label: '図の組', init: 1, options: [[1, '1'], [2, '2']], onset: () => ({ st: 0 }), when: q('read') },
    { key: 'pos', type: 'choice', label: '$\\mathrm{P}$ の場所', init: 'a', options: [['a', '右下'], ['b', '右上の先'], ['c', '平均の近く']], onset: () => ({ st: 0 }), when: q('one') },
    { key: 'k', label: '$k$', name: 'k', min: .2, max: 1.5, step: .1, init: 1.5, marks: [.5, 1, 1.5], when: q('times') },
    { key: 'st', type: 'step', init: 0, ms: 2000, steps: STEP }
  ],
  plots: [
    { ratio: .9, when: q('mean'), view: { x: [0, 10.3], y: [0, 9.4], equal: true, pad: [26, 34, 28, 30] }, draw: drawMean },
    { ratio: 1, when: q('read'), view: { x: [-.3, 21.9], y: [-.3, 23.8], equal: true, pad: [4, 4, 4, 4] }, draw: drawRead },
    { ratio: .9, when: q('times'), view: { x: [0, 10.3], y: [0, 12.3], pad: [26, 34, 28, 34] }, draw: drawTimes },
    { ratio: .9, when: q('one'), view: { x: [0, 10.6], y: [0, 10.6], pad: [26, 34, 28, 34] }, draw: drawOne }
  ],
  table: s => {
    const c = (k, label, value, ask) => ({ calc: k, label, value, ...(ask ? { ask } : {}) }), st = s.st;
    if (s.m === 'read') return { head: ['散布図', '相関係数'], rows: M.plots(s.set).map((p, i) => [KANA[i], c(`a${s.set}${i}`, '$r$', rt(p.r), 'を見る')]) };
    if (s.m === 'one') return st < 2 ? null : { head: ['データ', '相関係数'], rows: [['$\\mathrm{P}$ を入れた10点', c('r10', '$r$', fall(ten(s).r))], ['$\\mathrm{P}$ を除いた9点', c('r9', '$r$', fall(nine.r))]] };
    if (s.m === 'times') { if (st < 2) return null; const O = M.stats(M.TEN), N = M.stats(M.times(s.k)), row = (n, k, l, f) => [n, c(k + 0, l, fall(f(O))), c(k + 1, l, fall(f(N)))]; return { head: ['', 'もと', '$k$ 倍'], rows: [row('共分散', 'v', '$s_{xy}$', x => x.sxy), row('標準偏差', 'y', '$s_y$', x => x.sy), ...(st >= 3 ? [row('相関係数', 'r', '$r$', x => x.r)] : [])] }; }
    if (st < 2) return { head: ['', '$x$', '$y$'], rows: M.SIX.map((p, i) => [pt(i), rt(p[0]), rt(p[1])]) }; const rows = M.SIX.map((_, i) => [pt(i), ...pr(i).map((v, j) => j < 2 ? rt(v) : `<b style="color:${col(v)}">${rt(v)}</b>`)]);
    return { head: ['', '$x-\\bar{x}$', '$y-\\bar{y}$', '積'], rows: [...(st < 3 ? [rows[5]] : rows), ...(st >= 4 ? [['$s_{xy}$', '', '', c('sxy', `$\\dfrac{${num(SIX.pos + SIX.neg)}}{6}$`, rt(SIX.sxy))]] : []), ...(st >= 5 ? [['$r$', `$s_x\\fallingdotseq${num(SIX.sx)}$`, `$s_y\\fallingdotseq${num(SIX.sy)}$`, c('r', '$\\dfrac{s_{xy}}{s_xs_y}$', fall(SIX.r))]] : [])] };
  },
  points: [
    '共分散 $s_{xy}$ は、偏差の積 $(x-\\bar{x})(y-\\bar{y})$ の平均。',
    '相関係数 $r=\\dfrac{s_{xy}}{s_x s_y}$（$-1\\leqq r\\leqq 1$）。$r=\\pm1$ は、点が一直線に並ぶとき。',
    '$r$ が表すのは、点の並びがどれだけ<b>直線</b>に近いか。傾きの大きさではない。',
    '$r$ は外れた1点で大きく変わる。相関があっても、因果があるとは限らない。'
  ],
  exercises: [
    { level: '基本', q: '次の5組のデータの共分散 $s_{xy}$ と相関係数 $r$ を求めよ。<table style="margin:.4em 0;border-collapse:collapse"><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">$x$</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">2</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">4</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">6</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">8</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">10</td></tr><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">$y$</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">3</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">1</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">5</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">7</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">9</td></tr></table>', hint: '平均は $6$ と $5$。偏差の表を作る。',
      a: `偏差は $x$：$-4,-2,0,2,4$、$y$：$-2,-4,0,2,4$。<br>積の合計は $8+8+0+4+16=36$ なので $s_{xy}=\\dfrac{36}{5}=7.2$。<br>分散はどちらも $\\dfrac{40}{5}=8$ だから $r=\\dfrac{7.2}{\\sqrt8\\times\\sqrt8}=0.9$。` },
    { level: '基本', q: '$x$ の分散が $16$、$y$ の分散が $9$、共分散が $-6$ のとき、相関係数を求めよ。また、分散が同じままのとき、共分散がとりうる値の範囲を求めよ。', hint: '分散の正の平方根が標準偏差。',
      a: '$s_x=4,\\ s_y=3$ より $r=\\dfrac{-6}{4\\times3}=-0.5$。<br>$-1\\leqq r\\leqq1$ だから $-12\\leqq s_{xy}\\leqq12$。' },
    { level: '標準', q: '$x$ と $y$ の標準偏差は $2$ と $5$、共分散は $4$ である。$u=-2x+5,\\ v=3y-1$ とするとき、$u$ と $v$ の共分散と相関係数を求めよ。', hint: '偏差はそれぞれ何倍になるか。標準偏差は負にならない。',
      a: '$u$ の偏差は $x$ の偏差の $-2$ 倍、$v$ の偏差は $y$ の偏差の $3$ 倍。共分散は $-2\\times3\\times4=-24$。<br>標準偏差は $s_u=4,\\ s_v=15$ なので $r=\\dfrac{-24}{4\\times15}=-0.4$。もとの $r=\\dfrac{4}{2\\times5}=0.4$ と符号だけが変わる。' },
    { level: '標準', q: '次の5組のデータの相関係数を求めよ。また、$x$ と $y$ には関係がないといえるか。<table style="margin:.4em 0;border-collapse:collapse"><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">$x$</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">1</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">2</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">3</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">4</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">5</td></tr><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">$y$</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">5</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">2</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">1</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">2</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">5</td></tr></table>', hint: '平均はどちらも $3$。',
      a: '偏差は $x$：$-2,-1,0,1,2$、$y$：$2,-1,-2,-1,2$。積の合計は $-4+1+0-1+4=0$ なので、相関係数は $0$。<br>しかし $y=(x-3)^2+1$ という関係がある。相関係数が表すのは、<b>直線</b>の並びに近いかどうかだけである。' },
    { level: '発展', q: '4つの町で、自動販売機の台数 $x$（百台）と1年間の落とし物の件数 $y$（百件）を調べると、相関係数は約 $0.90$ だった。<table style="margin:.4em 0;border-collapse:collapse"><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">人口（万人）</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">1</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">2</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">4</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">5</td></tr><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">$x$</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">2</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">6</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">12</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">10</td></tr><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">$y$</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">4</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">8</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">20</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">25</td></tr></table>「自動販売機を減らせば、落とし物が減る」と言えるか。人口1万人あたりの値になおし、その相関係数を求めて考えよ。', hint: '$x,\\ y$ をそれぞれ人口で割る。',
      a: '1万人あたりは $x$：$2,3,3,2$、$y$：$4,4,5,5$。平均は $2.5$ と $4.5$ で、偏差の積は $0.25,-0.25,0.25,-0.25$。合計が $0$ なので相関係数は $0$。<br>人口が多い町ほど両方とも多い、というだけでも大きな $r$ は出る。この結果から、自動販売機が落とし物の原因だとは言えない。' }
  ],
  thumb: { m: 'mean', st: 3 }, thumbPlot: 0
});
})();
