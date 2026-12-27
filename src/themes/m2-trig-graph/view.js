(() => {
const { C, num } = MA, M = MA.math['m2-trig-graph'], { U } = M, PI = Math.PI;
const COL = { sin: C.max, cos: C.min, tan: C.sub }, LO = -6, HI = 30;
/** r×(π/12) を π の分数で。p は π の書き方 */
const ang = (r, p = '\\pi') => { if (Math.abs(r) < 1e-9) return '0'; const s = r < 0 ? '-' : '', x = Math.abs(r) / 12; for (let q = 1; q < 100; q++) { const k = Math.round(x * q); if (Math.abs(x * q - k) < 1e-9) return s + (q === 1 ? (k === 1 ? '' : k) + p : `\\frac{${k === 1 ? '' : k}${p}}{${q}}`); } return num(x, 3) + p; };
const val = v => v ? `$${v.tex}$${/sqrt|frac/.test(v.tex) ? `（約 $${num(v.v, 3)}$）` : ''}` : 'なし（$\\mathrm{OP}$ が直線 $x=1$ と平行）';
const lab = v => v.plain ? v.tex : num(v.v);
const basic = s => s.view === 'basic', W = s => M.wave(s.fn, s.a, s.b, s.c);

/* 「基本」の配置：左に単位円、右にグラフ。1つの座標にのせ、高さをそろえる */
const place = (s, w, h) => {
  const H = s.fn === 'tan' ? 2.25 : 1.32, L = 2.62, pw = w - 28, u = Math.min((h - 24) / 2 / H, pw * (w < 520 ? .45 : .5) / L), wide = pw / u, k = (wide - L - .1) / (3 * PI + .9);
  return { ox: 1.24, x0: L + .1 + (PI / 2 + .25) * k, k, wide, H: (h - 24) / 2 / u };
};
const boxOf = (s, w, h) => { const q = place(s, w, h); return { x: [0, q.wide], y: [-q.H, q.H], equal: true }; };
function drawBasic(g, s) {
  const { ox, x0, k } = place(s, g.w, g.h), n = s.n, th = n * U, col = COL[s.fn], sn = M.sin(n).v, cs = M.cos(n).v, tn = M.tan(n), v = M.value(s.fn, n), f = M.F[s.fn];
  const X = t => x0 + k * t, P = [ox + cs, sn], O = [ox, 0], gx = X(th), top = Math.min(g.y1, s.fn === 'tan' ? 9 : 1.32), thin = { color: C.ink, w: 1.6, head: 8 }, faint = '#cbd5e1', px = 1 / g.kx;
  const left = X(-PI / 2 - .2), right = X(5 * PI / 2 + .6);
  // 高さの目安
  if (s.fn !== 'tan') for (const y of [1, -1]) g.seg([ox, y], [right, y], { color: faint, w: 1.4 }); else for (const y of [-2, -1, 1, 2]) g.seg([left, y], [right, y], { color: '#e2e8f0', w: 1.2 });
  // 座標軸
  g.arrow([ox - 1.22, 0], [ox + 1.27, 0], thin).arrow([ox, -Math.min(top, 1.3)], [ox, Math.min(top, 1.3)], thin).arrow([left, 0], [right, 0], thin).arrow([X(0), -top], [X(0), top], thin);
  g.text(ox + 1.27, 0, 'x', { fixed: true, dx: -g.fs * .1, dy: -g.fs * .75 }).text(ox, Math.min(top, 1.3), 'y', { fixed: true, dx: -g.fs * .95, dy: g.fs * .3 }).text(right, 0, 'θ', { fixed: true, dx: -g.fs * .1, dy: -g.fs * .85 }).text(X(0), top, 'y', { fixed: true, dx: g.fs * .7, dy: g.fs * .3 });
  g.text(X(0), 1, '1', { fixed: true, anchor: 'r', dx: -5, dy: -g.fs * .55, size: .85, color: '#334155' }).text(X(0), -1, '-1', { fixed: true, anchor: 'r', dx: -5, dy: g.fs * .6, size: .85, color: '#334155' });
  // θ の目盛り。曲線と棒のない側に文字を置く
  const cv = ['sin', 'cos'].filter(q => s.over || q === s.fn);
  for (let m = -1; m <= 5; m++) {
    const x = X(m * PI / 2), y = s.fn === 'tan' ? 0 : M.value(s.fn, 6 * m).v, up = y < -.5; let d = s.fn === 'tan' || !m ? 1 : 0;
    if (m) for (const q of cv) if (Math.abs(M.value(q, 6 * m).v) < .5) d = Math.sign(M.value(q, 6 * m + 1).v) * (up ? -1 : 1);
    if (m) g.seg([x, -4 * g.u * px], [x, 4 * g.u * px], { color: C.ink, w: 1.6 });
    if (g.w < 520 && (m === 5 ? d < 0 : !m && cv.includes('cos'))) continue; // せまい画面で文字が重なる所は省く
    g.text(x, 0, m ? ang(6 * m, 'π') : 'O', { fixed: true, anchor: d > 0 ? 'l' : d < 0 ? 'r' : 'm', dx: d * 4, dy: (up ? -1 : 1) * g.fs * (m % 2 ? 1.25 : .95), size: m ? .82 : .95, color: '#334155' });
  }
  if (s.fn === 'tan') for (let m = -1; m <= 5; m += 2) { const x = X(m * PI / 2), on = 6 * m === n; g.seg([x, g.y0], [x, g.y1], { color: on ? C.accent : C.gray, w: on ? 3 : 1.6, dash: true }); }
  // 単位円と動径
  g.circle(O, 1, { color: C.main, w: 3 });
  if (s.fn === 'tan') { g.seg([ox + 1, g.y0], [ox + 1, g.y1], { color: C.gray, w: 2.2 }); g.line(O, P, { color: C.gray, w: 1.6, dash: true }); }
  // 弧の長さ θ と、グラフの横の長さ θ
  g.arc(O, 1, 0, th, { color: C.gold, w: 6 }).seg([X(0), 0], [gx, 0], { color: C.gold, w: 6 });
  if (n) g.param(t => { const r = .22 + .012 * Math.abs(t); return [ox + r * Math.cos(t), r * Math.sin(t)]; }, { from: 0, to: th, color: C.accent, w: 2.2 });
  g.seg(O, P, { color: C.ink, w: 3 });
  // グラフ
  const curve = (q, o) => g.fn(x => M.F[q]((x - x0) / k), { from: X(LO * U), to: X(HI * U), n: 720, ...o });
  if (s.over && s.fn !== 'tan') { const q = s.fn === 'sin' ? 'cos' : 'sin'; curve(q, { color: COL[q], w: 2.6, dash: true }); g.text(X(q === 'cos' ? 2 * PI : PI / 2), 1, `y=${q}θ`, { color: COL[q], dir: 'n', bold: true }); }
  if (!s.trace) curve(s.fn, { color: col, w: 3, op: .42 });
  if (n) curve(s.fn, { from: Math.min(X(0), gx), to: Math.max(X(0), gx), color: col, w: 5 });
  // 値の長さを移す
  const mv = { color: col, w: 2.2, dash: true };
  if (s.fn === 'sin') { g.seg(P, [gx, sn], mv).seg([P[0], 0], P, { color: col, w: 6 }); }
  if (s.fn === 'cos') { g.seg(P, [P[0], 0], { color: C.gray, w: 1.8, dash: true }).seg(O, [P[0], 0], { color: col, w: 6 }); if (Math.abs(cs) > 1e-9) { const a = cs > 0 ? 0 : PI; g.arc(O, Math.abs(cs), a, a + PI / 2, mv).seg(O, [ox, cs], { color: col, w: 6, op: .4 }); } g.seg([ox, cs], [gx, cs], mv); }
  if (s.fn === 'tan' && tn) g.seg([ox + 1, 0], [ox + 1, tn.v], { color: col, w: 6 }).seg([ox + 1, tn.v], [gx, tn.v], mv);
  if (v) g.seg([gx, 0], [gx, v.v], { color: col, w: 6 });
  // 点
  g.pt(ox + 1, 0, { r: 4 }); g.text(ox + 1, 0, '1', { fixed: true, anchor: 'l', dx: 6, dy: g.fs * .75, size: .85, color: '#334155' });
  g.pt(...P, { color: C.main, r: 9, label: 'P', bold: true, dir: (sn < -1e-9 ? 's' : 'n') + (cs < -1e-9 ? 'w' : 'e') });
  if (n) g.text(ox + .34 * Math.cos(th / 2), .34 * Math.sin(th / 2), 'θ', { fixed: true, color: C.accent, dx: 4 * Math.cos(th / 2), dy: -4 * Math.sin(th / 2) });
  g.pt(gx, 0, { color: C.gold, r: 5 });
  if (v && Math.abs(v.v) <= g.y1) { if (s.fn === 'tan') g.pt(ox + 1, v.v, { color: col, r: 7, label: 'T', bold: true }); g.pt(gx, v.v, { color: col, r: 9, label: lab(v), bold: true, dir: s.fn === 'tan' ? 'e' : v.v < 0 ? 's' : 'n' }); }
  if (s.fn === 'tan') {
    if (!v) g.text(gx, -g.y1 * .55, '値なし', { color: C.accent, bold: true }).text(ox, -1.45, 'OP と直線 x=1 が平行', { color: C.accent, size: .85, bold: true, dir: 's' });
    else if (Math.abs(v.v) > g.y1) g.text(ox + 1, v.v > 0 ? g.y1 * .9 : -g.y1 * .9, `T は枠の外（高さ 約${num(v.v)}）`, { color: col, size: .85, bold: true, dir: 'w' });
    else g.text(ox + 1, -g.y1 * .93, '直線 x=1', { color: C.gray, size: .85, dir: 'w' });
  }
}

function drawWave(g, s) {
  const w = W(s), col = COL[s.fn], p = w.shift * U, T = w.period * U, tick = [], narrow = g.kx * PI < 110;
  for (let m = -2; m <= 6; m++) if (m && !(narrow && m % 2)) tick.push([m * PI / 2, ang(6 * m, 'π')]);
  const Yb = -3.95, half = s.b === .5 && s.fn !== 'tan', e = p + (half ? T / 2 : T), h0 = w.g(0);
  g.vband(p, e, { fop: .3 }).grid({ step: [PI / 2, 1] }).axes({ x: 'θ', y: '', xticks: tick, yticks: [-3, -2, -1, 1, 2, 3].map(v => [v, v]) });
  g.fn(w.g, { color: '#64748b', w: 2.4, dash: true, n: 900 }).fn(w.f, { color: col, w: 5, n: 900 });
  // 周期
  for (const x of [p, e]) g.seg([x, Yb], [x, s.fn === 'cos' ? w.amp : 0], { color: C.gold, w: 1.8, dash: true });
  // 文字の下に白い地をしき、急な曲線と重ならないようにする
  const under = (x, y, wide) => g.rect(x, y - .47, wide, .94, { fill: '#fff', fop: .94, color: 'none' }), em = g.fs / g.kx;
  if (s.fn === 'tan' && e - p <= 3) under(e + .08, Yb + .02, 4 * em); if (s.fn === 'tan' && s.c > 0) under(p + .08, 3.7, 4 * em); if (s.fn === 'tan' && s.c < 0) { if (p < -2) under(1.3 * em, 3.7, 5.2 * em); else under(p - .08 - 5.2 * em, 3.7, 5.2 * em); }
  g.arrow([(p + e) / 2, Yb], [e, Yb], { color: C.gold, w: 3 }).arrow([(p + e) / 2, Yb], [p, Yb], { color: C.gold, w: 3 });
  const pt = (half ? '周期の半分 ' : '周期 ') + ang(half ? w.period / 2 : w.period, 'π'), po = { color: C.gold, bold: true, fixed: true };
  if (e - p > 3) g.text((p + e) / 2, Yb, pt, { ...po, dy: -g.fs * .8 }); else g.text(e, Yb, pt, { ...po, anchor: 'l', dx: 8 });
  // 振幅
  if (w.amp) { const x = p + (s.fn === 'sin' ? T / 4 : T / 2), y = s.fn === 'sin' ? w.amp : -w.amp; g.arrow([x, 0], [x, y], { color: C.main, w: 4 }).text(x, y / 2, `振幅 ${num(w.amp)}`, { color: C.main, bold: true, dir: 'e', gap: 7 }); }
  // 平行移動：もとの点と動いた点を上へのばし、矢印で結ぶ
  if (s.c) { const Yt = 3.7; g.seg([p, h0], [p, Yt], { color: C.accent, w: 1.8, dash: true }).arrow([0, Yt], [p, Yt], { color: C.accent, w: 4, head: 3.6 }).pt(0, h0, { open: true, color: C.accent, r: 6 });
    const far = p < -2; g.text(far ? 0 : p, Yt, `ずれ ${ang(w.shift, 'π')}`, { fixed: true, anchor: p > 0 || far ? 'l' : 'r', dx: far ? g.fs * 1.5 : p > 0 ? 9 : -9, color: C.accent, bold: true }); }
  g.text(0, 4.2, 'y', { fixed: true, dx: (p > 0 ? -.75 : .75) * g.fs });
  g.pt(p, h0, { color: C.accent, r: 7 });
}
const coef = v => v === 1 ? '' : v === .5 ? '\\frac{1}{2}' : num(v), sg = (r, t) => (r > 0 ? '-' : '+') + t;
MA.define({
  id: 'm2-trig-graph', subject: '2', unit: '三角関数',
  title: '単位円と三角関数のグラフ',
  lead: '点 $\\mathrm{P}$ を回して、円の中の<b>長さ</b>がグラフの<b>高さ</b>へそのまま移るようすを見よう。',
  params: [
    { key: 'view', type: 'choice', label: '見るもの', init: 'basic', options: [['basic', '単位円とグラフ'], ['wave', 'グラフの変形']] },
    { key: 'fn', type: 'choice', label: '関数', init: 'sin', options: [['sin', '$\\sin$'], ['cos', '$\\cos$'], ['tan', '$\\tan$']] },
    { key: 'n', label: '$\\theta$', name: 'θ', min: LO, max: HI, step: 1, init: 8, marks: [[-6, '−π/2'], [0, '0'], [6, 'π/2'], [12, 'π'], [18, '3π/2'], [24, '2π'], [30, '5π/2']], show: v => ang(v), when: basic },
    { key: 'trace', type: 'toggle', label: 'まだ通っていない所をかくす', init: false, when: basic },
    { key: 'over', type: 'toggle', label: '$\\sin$ と $\\cos$ を重ねる', init: false, when: s => basic(s) && s.fn !== 'tan' },
    { key: 'a', label: '$a$', name: 'a', min: .5, max: 3, step: .5, init: 2, marks: [1, 2, 3], when: s => !basic(s) },
    { key: 'b', type: 'choice', label: '$b$', init: 2, options: [[.5, '$\\frac{1}{2}$'], [1, '$1$'], [2, '$2$'], [3, '$3$']], when: s => !basic(s) },
    { key: 'c', label: '$c$', name: 'c', min: -6, max: 6, step: 1, init: 4, marks: [[-6, '−π/2'], [0, '0'], [4, 'π/3'], [6, 'π/2']], show: v => ang(v), when: s => !basic(s) }
  ],
  plots: [
    { ratio: .56, when: s => basic(s) && s.fn !== 'tan', view: boxOf, draw: drawBasic, handles: circleHandles },
    { ratio: .84, when: s => basic(s) && s.fn === 'tan', view: boxOf, draw: drawBasic, handles: circleHandles },
    { ratio: .84, when: s => !basic(s), view: { x: [-PI, 3 * PI + .35], y: [-4.35, 4.35] }, draw: drawWave }
  ],
  formula: s => { if (basic(s)) return `$y=\\${s.fn}\\theta$`; const w = W(s), a = coef(s.a), b = coef(s.b), one = s.b === 1; if (!s.c) return `$y=${a}\\${s.fn}${b ? ` ${b}` : ''}\\theta$`;
    const l = `y=${a}\\${s.fn}\\left(${b}\\theta${sg(s.c, ang(Math.abs(s.c)))}\\right)`; return `$${l}${one ? '' : `=${a}\\${s.fn} ${b}\\left(\\theta${sg(w.shift, ang(Math.abs(w.shift)))}\\right)`}$`; },
  readout: s => {
    if (basic(s)) { const n = s.n, r = [[`角 $\\theta$`, `$${ang(n)}$（$${15 * n}^\\circ$）`, C.gold], ['$\\sin\\theta$：P の高さ', val(M.sin(n)), C.max], ['$\\cos\\theta$：P の横', val(M.cos(n)), C.min], ['$\\tan\\theta$：T の高さ', val(M.tan(n)), C.sub]]; return r; }
    const w = W(s); return [['振幅', w.amp ? `$${num(w.amp)}$` : 'なし（高さに限りがない）', C.main], ['周期', `$${ang(w.period)}$`, C.gold], ['平行移動', s.c ? `破線を $\\theta$ 軸方向に $${ang(w.shift)}$` : 'なし', C.accent], ['値の範囲', w.amp ? `$-${num(w.amp)}\\leqq y\\leqq ${num(w.amp)}$` : '実数全体', C.gray]];
  },
  questions: [
    { q: '点 $\\mathrm{P}$ を一定の速さで $\\theta=0$ から回す。高さが<b>速く</b>変わるのはどのあたりで、<b>ほとんど変わらない</b>のはどのあたりだろう。続きのグラフの形を、ノートにかいて予想しよう。', set: { n: 0, trace: true },
      a: '$\\theta=0$ や $\\pi$ の近くで速く、$\\dfrac{\\pi}{2}$ や $\\dfrac{3\\pi}{2}$ の近くでゆっくり変わる。$\\mathrm{P}$ は円の接線の向きに進む。円の右端・左端では真上・真下に動くので高さがよく変わり、いちばん上・下では真横に動くので高さがほぼ変わらない。だからグラフは軸を横切る所で急、山と谷で平らになる。', show: { n: 7, trace: true } },
    { q: '$y=\\cos\\theta$ のグラフは、$y=\\sin\\theta$ のグラフをどちらへどれだけずらしたものだろう。その理由を、<b>単位円の中</b>で説明できるだろうか。', set: { n: 2, fn: 'cos' },
      a: '左へ $\\dfrac{\\pi}{2}$ ずらしたもの。図で、横の長さ $\\cos\\theta$ を $90^\\circ$ 回して縦にした。これは $\\mathrm{P}$ を $90^\\circ$ 先へ回した点の高さと同じなので、$\\cos\\theta=\\sin\\left(\\theta+\\dfrac{\\pi}{2}\\right)$。$\\cos$ は $\\sin$ より $\\dfrac{\\pi}{2}$ だけ先に同じ値になる。', show: { n: 2, fn: 'cos', over: true } },
    { q: '$\\theta$ を $\\dfrac{\\pi}{3}$ から少しずつ増やして $\\dfrac{\\pi}{2}$ を通りこすと、直線 $x=1$ 上の点 $\\mathrm{T}$ はどこへ行き、次にどこから現れるだろう。', set: { n: 4, fn: 'tan' },
      a: '上へ限りなく遠ざかり、$\\dfrac{\\pi}{2}$ を過ぎると<b>はるか下</b>から上がってくる。ちょうど $\\dfrac{\\pi}{2}$ では $\\mathrm{OP}$ が直線 $x=1$ と平行で交点がなく、$\\tan\\dfrac{\\pi}{2}$ は値をもたない。グラフでは $\\theta=\\dfrac{\\pi}{2}$ が漸近線になる。', show: { n: 6, fn: 'tan' } },
    { q: '$y=\\sin 2\\theta$ の $2\\theta$ を $2\\theta-\\dfrac{\\pi}{3}$ に変える。グラフは右へどれだけ動くだろう。動かす前に数を決めてから確かめよう。', set: { view: 'wave', a: 1, b: 2, c: 0 },
      a: '$\\dfrac{\\pi}{3}$ ではなく $\\dfrac{\\pi}{6}$。原点にあった点（グラフが軸を下から上へ横切る所）は、 $2\\theta-\\dfrac{\\pi}{3}=0$、つまり $\\theta=\\dfrac{\\pi}{6}$ に来る。$2\\left(\\theta-\\dfrac{\\pi}{6}\\right)$ とくくると、動く量が式から読める。', show: { view: 'wave', a: 1, b: 2, c: 4 } }
  ],
  explain: `<h3>グラフの高さは、単位円の中の長さ</h3><p>単位円の周上を、点 $(1,0)$ から角 $\\theta$ だけ回った点を $\\mathrm{P}$ とする。回った弧の長さが $\\theta$ で、これがグラフの<b>横</b>の目盛りになる（図の黄土色の線）。</p>
<table><tr><th>値</th><th>単位円の中では</th><th>値の範囲</th><th>周期</th></tr><tr><td>$\\sin\\theta$</td><td>$\\mathrm{P}$ の $y$ 座標（高さ）</td><td>$-1$ から $1$</td><td>$2\\pi$</td></tr><tr><td>$\\cos\\theta$</td><td>$\\mathrm{P}$ の $x$ 座標（横）</td><td>$-1$ から $1$</td><td>$2\\pi$</td></tr><tr><td>$\\tan\\theta$</td><td>直線 $\\mathrm{OP}$ と直線 $x=1$ の交点 $\\mathrm{T}$ の $y$ 座標</td><td>実数全体</td><td>$\\pi$</td></tr></table>
<p>$\\mathrm{P}$ は1周 $2\\pi$ で元に戻るので、$\\sin,\\cos$ の周期は $2\\pi$。直線 $\\mathrm{OP}$ は<b>半周</b>で同じ直線に重なるので、$\\tan$ の周期は $\\pi$。</p>
<h3>$y=a\\sin(b\\theta-c)$ の読み方（$a>0,\\ b>0$）</h3><p>$y=a\\sin b\\left(\\theta-\\dfrac{c}{b}\\right)$ とくくってから読む。</p>
<ul><li><b>振幅</b>は $a$。高さが $a$ 倍になる。</li><li><b>周期</b>は $\\dfrac{2\\pi}{b}$。$b\\theta$ が $2\\pi$ 進むのに必要な $\\theta$ は $2\\pi$ の $\\dfrac1b$ 倍だから。$\\tan$ なら $\\dfrac{\\pi}{b}$。</li><li><b>平行移動</b>は $\\theta$ 軸方向に $\\dfrac{c}{b}$。</li></ul>
<h3>つまずきやすい所</h3><ul><li>$b$ が大きいほど、周期は<b>短く</b>なる。横に $b$ 倍ではなく $\\dfrac1b$ 倍。</li><li>ずれの量は $c$ ではなく $\\dfrac cb$。先に $b$ でくくる。</li><li>$\\tan\\dfrac{\\pi}{2}$ は「とても大きい数」ではなく、値がない。左から近づくと正の無限大へ、右から近づくと負の無限大へ向かう。</li></ul>`,
  exercises: [
    { level: '基本', q: '次の値を求めよ。<br>(1) $\\sin\\dfrac{7\\pi}{6}$　(2) $\\cos\\left(-\\dfrac{\\pi}{4}\\right)$　(3) $\\tan\\dfrac{4\\pi}{3}$', hint: '単位円に点をとり、高さ・横・直線 $x=1$ との交点を見る。',
      a: '(1) $\\mathrm{P}$ は $\\pi$ からさらに $\\frac{\\pi}{6}$ 進んだ左下の点で、高さは $-\\frac12$。<br>(2) 右下の点で、横は $\\frac{1}{\\sqrt2}$。<br>(3) 直線 $\\mathrm{OP}$ は $\\theta=\\frac{\\pi}{3}$ のときと同じ直線なので $\\sqrt3$。', show: { n: 14 } },
    { level: '基本', q: '$0\\leqq\\theta<2\\pi$ のとき、$\\cos\\theta=-\\dfrac{1}{\\sqrt2}$ を満たす $\\theta$ をすべて求めよ。', hint: '横が $-\\dfrac{1}{\\sqrt2}$ の点は、円の上に2つある。',
      a: '縦の直線 $x=-\\dfrac{1}{\\sqrt2}$ と単位円の交点は、$x$ 軸について対称な2点。よって $\\theta=\\dfrac{3\\pi}{4},\\ \\dfrac{5\\pi}{4}$。', show: { n: 9, fn: 'cos' } },
    { level: '標準', q: '次の関数の周期を求めよ。値の範囲も答えよ。<br>(1) $y=3\\cos\\dfrac{\\theta}{2}$　(2) $y=\\tan 3\\theta$', hint: '$\\dfrac{\\theta}{2}$ が $2\\pi$ 進むには、$\\theta$ はどれだけ進めばよいか。',
      a: '(1) 周期は $2\\pi\\div\\dfrac12=4\\pi$、値の範囲は $-3\\leqq y\\leqq 3$。<br>(2) $\\tan$ の周期は $\\pi$ なので $\\dfrac{\\pi}{3}$。値の範囲は実数全体。', show: { view: 'wave', fn: 'cos', a: 3, b: .5, c: 0 } },
    { level: '標準', q: '$y=2\\sin\\left(3\\theta-\\dfrac{\\pi}{2}\\right)$ のグラフは、$y=2\\sin 3\\theta$ のグラフを $\\theta$ 軸方向にどれだけ平行移動したものか。また、$0\\leqq\\theta\\leqq\\pi$ で $y=2$ となる $\\theta$ を求めよ。', hint: '$3$ でくくる。$y=2$ は $\\sin$ の中身が $\\dfrac{\\pi}{2}$ から $2\\pi$ ずつ進んだ値のとき。',
      a: '$2\\sin 3\\left(\\theta-\\dfrac{\\pi}{6}\\right)$ なので $\\dfrac{\\pi}{6}$。<br>$0\\leqq\\theta\\leqq\\pi$ のとき $-\\dfrac{\\pi}{2}\\leqq 3\\theta-\\dfrac{\\pi}{2}\\leqq\\dfrac{5\\pi}{2}$。この範囲で $\\sin$ が $1$ になるのは中身が $\\dfrac{\\pi}{2},\\ \\dfrac{5\\pi}{2}$ のとき。よって $\\theta=\\dfrac{\\pi}{3},\\ \\pi$。', show: { view: 'wave', a: 2, b: 3, c: 6 } },
    { level: '発展', q: '$y=a\\sin(b\\theta-c)$（$a>0,\\ b>0,\\ 0<c<\\pi$）は、$\\theta=\\dfrac{\\pi}{3}$ で最大値 $4$ をとり、$\\theta$ を増やしていくと次に $\\theta=\\dfrac{5\\pi}{6}$ で最小になる。$a,\\ b,\\ c$ の値を求めよ。', hint: '山から次の谷までは、周期の半分。',
      a: '最大値が $4$ なので $a=4$。<br>山から谷まで $\\dfrac{5\\pi}{6}-\\dfrac{\\pi}{3}=\\dfrac{\\pi}{2}$ が周期の半分だから、周期は $\\pi$、$b=\\dfrac{2\\pi}{\\pi}=2$。<br>$\\theta=\\dfrac{\\pi}{3}$ で $\\sin$ が $1$ になるので $\\dfrac{2\\pi}{3}-c=\\dfrac{\\pi}{2}+2m\\pi$（$m$ は整数）。$0<c<\\pi$ から $m=0$ で、$c=\\dfrac{\\pi}{6}$。' }
  ]
});
function circleHandles(s, g) {
  const { ox, x0, k } = place(s, g.w, g.h), t = s.n * U, lim = v => MA.clamp(Math.round(v), LO, HI);
  return [{ x: ox + Math.cos(t), y: Math.sin(t), name: '点Pを回す', move: (x, y, q) => ({ n: M.unwrap(Math.atan2(y, x - ox), q.n, LO, HI) }) }, { x: x0 + k * t, y: 0, name: 'θを動かす', move: x => ({ n: lim((x - x0) / k / U) }) }];
}
})();
