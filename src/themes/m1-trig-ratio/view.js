(() => {
const { C, num } = MA, M = MA.math['m1-trig-ratio'];
const SQ = ['0', '\\dfrac{1}{2}', '\\dfrac{1}{\\sqrt{2}}', '\\dfrac{\\sqrt{3}}{2}', '1'], TQ = { 0: '0', 1: '\\dfrac{1}{\\sqrt{3}}', 3: '1', 9: '\\sqrt{3}' };
const KF = ['0', '\\frac{1}{2}', '\\frac{1}{\\sqrt{2}}', '\\frac{\\sqrt{3}}{2}', '1'];
const sg = (n, T) => (n < 0 ? '-' : '') + T[Math.abs(n)];
/* 正確な値があれば √ の形、なければ小数第4位まで */
const val = (c, T) => c.v === null ? null : c.sq === undefined ? num(c.v, 4) : (c.sg < 0 ? '-' : '') + T[c.sq];
const eq = s => s.mode === 'sin' || s.mode === 'cos', kn = s => s.mode === 'sin' ? s.ks : s.kc, sols = s => s.mode === 'sin' ? M.solveSin(s.ks) : M.solveCos(s.kc);
/* 座標の値：r=1, 2 で √ の形に書けるときは正確な値、それ以外は小数（丸めたら ≒） */
const ROOT = ['0', '1', '\\sqrt{2}', '\\sqrt{3}', '2'];
const coord = (c, r) => { const v = r * c.v, m = c.sg < 0 ? '-' : ''; if (c.sq !== undefined && (r === 2 || r === 1 && c.sq % 4 === 0)) return { t: r === 2 ? m + ROOT[c.sq] : num(v), ex: true }; const u = num(v, 4); return { t: u, ex: Math.abs(+num(v, 6).replace('−', '-') - +u.replace('−', '-')) < 1e-9 }; };
/* 方程式を見るときは半径1の半円にして、線の位置がそのまま k になるようにする */
const rad = s => eq(s) ? 1 : s.r, PX = '#8a3ffc';
const RING = 21; // つまみの点線の輪（px）
/* 半円が枠いっぱいに入り、上下左右に文字の場所が残る範囲。r を変えると半円の大きさも変わって見える */
const view = (s, w, h) => {
  const f = 1.05 * MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), k = Math.min(1, w / 340), pw = w - 16, ph = h - 16;
  const bot = k * (RING + f * 1.15), top = k * (RING + f * 1.3), side = k * (eq(s) ? f * 2.3 + 14 : RING + f * .9);
  const R = Math.min(pw / 2 - side, ph - bot - top) * Math.sqrt(rad(s) / (eq(s) ? 1 : 2.4)), u = R / rad(s);
  return { x: [-pw / 2 / u, pw / 2 / u], y: [-bot / u, (ph - bot) / u], equal: true, pad: [8, 8, 8, 8] };
};
/* 文字の置き場所を決める道具。線・輪・ほかの文字を点の列で覚えておき、候補のうち空いていていちばん近い所に置く。空きがなければ置かない */
const placer = g => {
  const pts = [], dist = (c, w, h, q) => Math.hypot(Math.max(0, Math.abs(q[0] - c[0]) - w / 2), Math.max(0, Math.abs(q[1] - c[1]) - h / 2)), hw = t => ({ θ: .55, x: .52, y: .5, r: .4, 1: .5, O: .72, P: .7 })[t] * g.fs || [...t].reduce((a, c) => a + (/[A-ZＰ−=]/.test(c) ? .7 : c === '′' ? .25 : .52), 0) * g.fs;
  const o = {
    seg: (p, q, r = 2) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5) || 1; for (let i = 0; i <= n; i++) pts.push([p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, r]); return o; },
    arc: (c, R, a, b, r = 2) => { const n = Math.ceil(R * Math.abs(b - a) / 5) || 1; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; pts.push([c[0] + R * Math.cos(t), c[1] - R * Math.sin(t), r]); } return o; },
    disc: (c, r) => { pts.push([c[0], c[1], r]); return o; },
    /** cands: [[x, y, 費用], ...]（px）。m は線との間 */
    put: (t, cands, op = {}, m = 3) => {
      const f = g.fs * (op.size || 1), w = hw(t) * (op.size || 1), h = f * (/^[xr]$/.test(t) ? .6 : .84);
      const c = [...cands].sort((a, b) => a[2] - b[2]).find(c => c[0] - w / 2 > 2 && c[0] + w / 2 < g.w - 2 && c[1] - h / 2 > 1 && c[1] + h / 2 < g.h - 1 && pts.every(q => dist(c, w, h, q) >= q[2] + m)); o.ok = !!c; if (!c) return o;
      g.text(g.ux(c[0]), g.uy(c[1]), t, { fixed: true, anchor: 'm', ...op }); for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) pts.push([c[0] + i * w / 2, c[1] + j * h / 2, 2]); return o;
    } };
  return o;
};
MA.define({
  id: 'm1-trig-ratio', subject: '1', unit: '図形と計量',
  title: '三角比の拡張（0°から180°）',
  lead: '点Pを半円の上で動かして、三角比が<b>90°をこえるとどうなるか</b>を見る。',
  problem: s => ({
    def: '半径 $r$ の半円（中心 $\\mathrm{O}$、$y\\geqq0$）の点 $\\mathrm{P}(x,\\ y)$ に対し、$x$ 軸の正の向きから $\\mathrm{OP}$ までの角を $\\theta$ とし、$\\sin\\theta,\\,\\cos\\theta,\\,\\tan\\theta$ を求めよ。',
    sym: '$180^\\circ-\\theta$ の三角比を、$\\theta$ の三角比で表せ。ただし $0^\\circ\\leqq\\theta\\leqq180^\\circ$ とし、$\\tan$ では $\\theta\\neq90^\\circ$ とする。',
    sin: '$0^\\circ\\leqq\\theta\\leqq180^\\circ$ のとき、$\\sin\\theta=k$ を満たす $\\theta$ を求めよ。ただし、$k$ は定数で $0\\leqq k\\leqq1$ とする。',
    cos: '$0^\\circ\\leqq\\theta\\leqq180^\\circ$ のとき、$\\cos\\theta=k$ を満たす $\\theta$ を求めよ。ただし、$k$ は定数で $-1\\leqq k\\leqq1$ とする。' })[s.mode],
  vary: s => ({ def: '$\\theta$ を $0^\\circ$ から $180^\\circ$、$r$ を $1$ から $2.4$ まで', sym: '$\\theta$（点 $\\mathrm{P}$ の角）。$\\mathrm{P}\'$ は $180^\\circ-\\theta$ の点', sin: '$k$（横の線 $y=k$ の高さ）と、$\\theta$（点 $\\mathrm{P}$ の角）', cos: '$k$（縦の線 $x=k$ の位置）と、$\\theta$（点 $\\mathrm{P}$ の角）' })[s.mode],
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '問い', init: 'def', options: [['def', '値'], ['sym', '180°−θ'], ['sin', 'sinθ=k'], ['cos', 'cosθ=k']] },
    { key: 'th', label: '$\\theta$', name: 'θ（度）', min: 0, max: 180, step: 5, init: 60, marks: [0, 30, 45, 60, 90, 120, 135, 150, 180], show: v => `${v}^\\circ` },
    { key: 'r', label: '$r$', name: '半径 r', min: 1, max: 2.4, step: .1, init: 2, marks: [1, 2], when: s => s.mode === 'def' },
    { key: 'ks', label: '$k$', name: 'k', min: 0, max: 4, step: 1, init: 1, marks: [[0, '0'], [2, '1/√2'], [4, '1']], show: v => sg(v, KF), when: s => s.mode === 'sin' },
    { key: 'kc', label: '$k$', name: 'k', min: -4, max: 4, step: 1, init: -1, marks: [[-4, '−1'], [-2, '−1/√2'], [0, '0'], [2, '1/√2'], [4, '1']], show: v => sg(v, KF), when: s => s.mode === 'cos' }
  ],
  plots: [{ ratio: .66, view,
    handles: s => { const P = M.point(s.th, rad(s)); return [{ x: P[0], y: P[1], name: '点P', move: (x, y) => ({ th: MA.clamp(Math.round((y <= 0 ? (x < 0 ? 180 : 0) : Math.atan2(y, x) * 180 / Math.PI) / 5) * 5, 0, 180) }) }]; },
    draw(g, s) {
      const { th } = s, r = rad(s), [x, y] = M.point(th, r), P = [x, y], E = eq(s), H = [x, 0], O = [0, 0], S = s.mode === 'sym' && th !== 90, t = th * Math.PI / 180, dir = x < 0 ? -1 : 1, { fs, u } = g;
      const px = p => [g.X(p[0]), g.Y(p[1])], o = px(O), p = px(P), h = px(H), R = r * g.kx, L = placer(g), hit = E && sols(s).includes(th), k = E ? M.kOf(kn(s)) : 0;
      g.axes({ x: 'x', y: 'y', xticks: false, yticks: false, origin: false }).arc(O, r, 0, Math.PI, { color: C.ink, w: 2.6 });
      L.seg([8, o[1]], [g.w - 8, o[1]]).seg([o[0], 8], [o[0], g.h - 8]).arc(o, R, 0, Math.PI).disc(p, RING);
      // 三角形（P′ の三角形は y 軸で折り返したもの）
      if (S) g.poly([O, [-x, 0], [-x, y]], { fill: PX, fop: .12, color: 'none' }).seg([-x, y], P, { color: C.gray, dash: true, w: 2 }).seg(O, [-x, y], { color: PX, w: 3 }).seg([-x, 0], [-x, y], { color: C.max, w: 4 }).seg(O, [-x, 0], { color: C.min, w: 4 });
      g.poly([O, H, P], { fill: C.main, fop: .14, color: 'none' });
      if (E) { // 線 y=k, x=k と、半円との共有点
        const o1 = { color: C.gold, w: 3.5 }, top = 8 + fs * 1.1, q = g.Y(k), v = g.X(k);
        if (s.mode === 'sin') { g.seg([g.x0, k], [g.x1, k], o1); L.seg([8, q], [g.w - 8, q]); }
        else { g.seg([k, 0], [k, g.uy(10)], o1); L.seg([v, o[1]], [v, 10]).put('x=k', [[v + (k > 0 ? 1 : -1) * fs * 1.3, top - fs * .5, 0]], { color: C.gold, bold: true }); }
        for (const d of sols(s)) if (d !== th) { const q = M.point(d, r); if (hit) g.secret(() => g.seg(O, q, { color: C.gold, w: 3, dash: true })); g.pt(...q, { color: C.gold, r: 8, open: true }); L.disc(px(q), 10 * u); }
      }
      if (y > 0 && x) { g.angle(H, O, P, { right: true, color: C.gray, r: 18 }); if (S) g.angle([-x, 0], O, [-x, y], { right: true, color: C.gray, r: 18 }); }
      g.seg(O, P, { color: C.main, w: 4 }).seg(O, H, { color: C.min, w: 6 }).seg(H, P, { color: C.max, w: 6 });
      // 文字。どの角度でも、三角形の外側の決まった側に置く。入らないときだけ半円のすぐ外へ出す
      const run = (n, f) => Array.from({ length: n }, (_, i) => f(i)), slide = f => run(21, i => .5 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .03).flatMap(f);
      L.put('O', [[o[0] - fs * .68, o[1] + fs * .72, 0]], { color: C.ink }, 1).disc([o[0] - fs * .68, o[1] + fs * .72], fs * .55);
      if (E) for (const q of [1, -1]) L.put(q > 0 ? '1' : '−1', run(40, i => [g.X(q) - (q < 0 ? fs * .2 : 0), o[1] + fs * .72 + i, i]), { color: C.gray, size: .85 });
      const yLab = (X, Y, d, op) => { const len = o[1] - Y; if (len > fs * 1.1) L.put('y', slide(a => run(40, i => [X + d * (fs * .25 + 5 * u + 3 + i * 2), o[1] - len * a, i * 2 + 1.2 * len * Math.abs(a - .5)])), { color: C.max, bold: true, ...op }); };
      const xLab = (X, T) => { if (Math.abs(X - o[0]) > fs * .9) L.put(T, slide(a => [[o[0] + (X - o[0]) * a, o[1] + fs * .72 + 2 * u, Math.abs(a - .5)]]), { color: C.min, bold: true }, 2); };
      if (S) L.seg(o, [2 * o[0] - p[0], p[1]]).seg([2 * o[0] - p[0], o[1]], [2 * o[0] - p[0], p[1]]).seg(p, [2 * o[0] - p[0], p[1]]);
      L.seg(o, p).seg(h, p, 3);
      if (th > 0) { // 角 θ の文字は弧のすぐ外。小さい角では、文字が2辺の間に入る所まで弧を大きくする
        const A = Math.min(40 * u, R * .32), base = A + fs * .62, d = Math.max(base, (fs * .46 + 4 * u) / Math.sin(t / 2)), q = A + fs * 1.7, z = 180 - th;
        const a = ((S || hit && s.mode === 'sin') && th > 90 ? th < 130 ? Math.min(50, z - 20) : Math.max(50, z + 22) : Math.min(th / 2, 50)) * Math.PI / 180; // 左右対称の半径をかくときは、それをよける
        if (S) { g.arc(O, q / g.kx, 0, Math.PI - t, { color: PX, w: 2.4 }); L.arc(o, q, 0, Math.PI - t, 1); }
        L.ok = false; if (d < R - RING - fs * .4) L.put('θ', run(60, i => i - (d > base ? 30 : 0)).map(e => [o[0] + (d + e) * Math.cos(a), o[1] - (d + e) * Math.sin(a), Math.abs(e)]), { color: C.accent, bold: true }, 1);
        const low = !L.ok; if (low) L.put('θ', run(9, i => [o[0] + R * (.7 + i * .02), o[1] + fs * .77, i]), { color: C.accent, bold: true }, 1); // 2辺の間に入らないほど細いときは軸の下
        g.arc(O, (low ? R * .7 - fs * .62 : d > base ? d - fs * .62 : A) / g.kx, 0, t, { color: C.accent, w: 3.5 });
      }
      yLab(p[0], p[1], dir); xLab(p[0], 'x');
      if (S) { yLab(2 * o[0] - p[0], p[1], -dir); xLab(2 * o[0] - p[0], '−x'); }
      { const n = [-dir * Math.sin(t), -Math.abs(Math.cos(t))]; L.put(E ? '1' : 'r', slide(a => Math.abs(a - .5) > .19 ? [] : run(10, i => { const e = fs * (.2 * Math.abs(n[0]) + .3 * Math.abs(n[1])) + 7 * u + i * 2; return [o[0] + (p[0] - o[0]) * a + n[0] * e, o[1] + (p[1] - o[1]) * a + n[1] * e, i * 2 + R * Math.abs(a - .5)]; })), { color: C.main, bold: true }); }
      // P の文字は、いつも点の斜め上（右半分では右上、左半分では左上）
      const nm = (q, d, T, gap, color) => { const w = fs * (T.length > 1 ? .95 : .7); L.put(T, run(24, i => [0, 1].map(j => [q[0] + d * (gap * .72 + w / 2 + (j ? i * 2 : 0)), q[1] - gap * .72 - fs * .42 - (j ? 0 : i * 2), i * 2 + j])).flat(), { color, bold: true }, 1); };
      if (S) { g.pt(-x, y, { color: PX, r: 7 }); nm([2 * o[0] - p[0], p[1]], -dir, 'P′', 12 * u, PX); }
      g.pt(x, y, { color: C.accent, r: 9 }); nm(p, dir, 'P', RING + 4, C.accent);
      if (s.mode === 'sin') { const q = g.Y(k), e = fs * .45 + 4 * u; L.put('y=k', [[10 + fs * .9, q - e, 0], [g.w - 10 - fs * .9, q - e, 1], [10 + fs * .9, q + e, 2]], { color: C.gold, bold: true }, 0); }
    } }],
  table: (s, on) => {
    if (eq(s)) return null;
    const q = M.ratio(s.th), p = M.ratio(180 - s.th), X = coord(q.cos, rad(s)), Y = coord(q.sin, rad(s)), no = 'なし', near = c => (c.sq === undefined ? '約 ' : ''), all = ['sin', 'cos', 'tan'].every(on);
    const cell = (f, T, label, c) => { const v = val(c, T); return { calc: f, label: `$${label}$`, value: v === null ? no : `${near(c)}$${v}$` }; };
    if (s.mode === 'def') return { title: `$x${X.ex ? '=' : '\\fallingdotseq '}${X.t},\\quad y${Y.ex ? '=' : '\\fallingdotseq '}${Y.t},\\quad r=${num(s.r)}$`,
      rows: [['sin', SQ, '\\dfrac{y}{r}'], ['cos', SQ, '\\dfrac{x}{r}'], ['tan', TQ, '\\dfrac{y}{x}']].map(([f, T, l]) => [`$\\${f}\\theta$`, cell(f, T, l, q[f])]) };
    const old = (f, T, l) => { const v = val(q[f], T); return v === null ? no : `$${l}${q[f].sq === undefined ? '\\fallingdotseq ' : '='}${v}$`; };
    return { head: ['', `$\\theta=${s.th}^\\circ$（$\\mathrm{P}$）`, `$180^\\circ-\\theta=${180 - s.th}^\\circ$（$\\mathrm{P}'$）`],
      rows: [['sin', SQ, '\\dfrac{y}{r}', '\\dfrac{y}{r}'], ['cos', SQ, '\\dfrac{x}{r}', '\\dfrac{-x}{r}'], ['tan', TQ, '\\dfrac{y}{x}', '\\dfrac{y}{-x}']].map(([f, T, l, m]) => [`$\\${f}$`, old(f, T, l), cell(f, T, m, p[f])]),
      note: all ? s.th === 90 ? '$90^\\circ$ では2つの点が重なる。$\\tan$ は値がない。' : '$\\sin$ は<b>同じ値</b>、$\\cos$ と $\\tan$ は<b>符号だけが逆</b>。' : '' };
  },
  readout: s => {
    if (!eq(s)) return [];
    const q = M.ratio(s.th), n = sols(s).includes(s.th), d = q[s.mode].v - M.kOf(kn(s)), z = s.mode === 'sin' ? 'y' : 'x'; return [
      [`$\\${s.mode}\\theta=${z}$`, `$${val(q[s.mode], SQ)}$（${n ? '<b>$k$ と等しい</b>' : d > 0 ? '$k$ より大きい' : '$k$ より小さい'}）`, s.mode === 'sin' ? C.max : C.min],
      [`$\\${s.mode}\\theta=k$ の解`, `<b>$\\theta=${sols(s).map(d => `${d}^\\circ`).join(',\\ ')}$</b>`, C.gold]];
  },
  cases: s => {
    const k = M.kind(s.th);
    if (s.mode === 'sin') return { groups: [{ title: '線 $y=k$ と半円の共有点', items: [{ when: '$0\\leqq k<1$', then: '左右に2つ', on: s.ks < 4 }, { when: '$k=1$', then: '頂上の1つ（$90^\\circ$）', on: s.ks === 4 }] }] };
    if (s.mode !== 'def') return { groups: [] };
    return { groups: [{ title: '角の大きさと $x$ の符号', items: [
      { when: '$0^\\circ\\leqq\\theta<90^\\circ$', then: '$x>0$', on: k < 2 }, { when: '$\\theta=90^\\circ$', then: '$x=0$', on: k === 2 }, { when: '$90^\\circ<\\theta\\leqq180^\\circ$', then: '$x<0$', on: k > 2 }] }] };
  },
  points: [
    '$\\sin\\theta=\\dfrac{y}{r},\\ \\cos\\theta=\\dfrac{x}{r},\\ \\tan\\theta=\\dfrac{y}{x}$。鈍角では $x<0$ なので、$\\cos$ と $\\tan$ は<b>負</b>。',
    '$\\sin(180^\\circ-\\theta)=\\sin\\theta$、$\\cos(180^\\circ-\\theta)=-\\cos\\theta$、$\\tan(180^\\circ-\\theta)=-\\tan\\theta$',
    '$\\sin\\theta=k$ は横の線 $y=k$、$\\cos\\theta=k$ は縦の線 $x=k$ と、半径 $1$ の半円の共有点。',
    '$\\tan90^\\circ$ は $0$ ではなく「値がない」。'
  ],
  exercises: [
    { level: '基本', q: '原点Oを中心とする半円の上に点 $\\mathrm{P}(-3,\\ 4)$ がある。$x$ 軸の正の向きから $\\mathrm{OP}$ まで測った角を $\\theta$ とするとき、$\\sin\\theta,\\ \\cos\\theta,\\ \\tan\\theta$ を求めよ。', hint: 'まず半径 $r=\\mathrm{OP}$ を三平方の定理で求める。',
      a: '$r=\\sqrt{(-3)^2+4^2}=5$。よって $\\sin\\theta=\\dfrac45,\\ \\cos\\theta=-\\dfrac35,\\ \\tan\\theta=-\\dfrac43$。' },
    { level: '基本', q: '$\\sin20^\\circ=0.3420,\\ \\cos20^\\circ=0.9397$ とする。$\\sin160^\\circ,\\ \\cos160^\\circ$ の値と、$\\tan160^\\circ$ の値（小数第3位まで）を求めよ。', hint: '$160^\\circ=180^\\circ-20^\\circ$。', show: { mode: 'sym', th: 160, r: 2 },
      a: '$y$ 軸について対称な点を考えて、$\\sin160^\\circ=\\sin20^\\circ=0.3420$、$\\cos160^\\circ=-\\cos20^\\circ=-0.9397$。<br>$\\tan160^\\circ=\\dfrac{0.3420}{-0.9397}\\fallingdotseq-0.364$。' },
    { level: '標準', q: '$0^\\circ\\leqq\\theta\\leqq180^\\circ$ のとき、次の等式を満たす $\\theta$ を求めよ。<br>(1) $2\\sin\\theta-\\sqrt3=0$<br>(2) $\\sqrt2\\cos\\theta+1=0$<br>(3) $\\sqrt3\\tan\\theta+1=0$', hint: '(3) は $\\dfrac{y}{x}=-\\dfrac{1}{\\sqrt3}$。$y\\geqq0$ なので $x<0$。',
      a: '(1) $\\sin\\theta=\\dfrac{\\sqrt3}{2}$ より $\\theta=60^\\circ,\\ 120^\\circ$<br>(2) $\\cos\\theta=-\\dfrac{1}{\\sqrt2}$ より $\\theta=135^\\circ$<br>(3) Pを $(-\\sqrt3,\\ 1)$ にとれるので $\\theta=150^\\circ$' },
    { level: '標準', q: '$\\theta$ は鈍角で $\\sin\\theta=\\dfrac{5}{13}$ である。$\\cos\\theta$ と $\\tan\\theta$ を求めよ。', hint: '$r=13,\\ y=5$ の点Pをかく。鈍角なので $x$ の符号は？',
      a: '$r=13,\\ y=5$ とすると $x^2=13^2-5^2=144$。鈍角だから $x<0$ で $x=-12$。<br>よって $\\cos\\theta=-\\dfrac{12}{13},\\ \\tan\\theta=-\\dfrac{5}{12}$。' },
    { level: '発展', q: '$0^\\circ\\leqq\\theta\\leqq180^\\circ$ で $\\sin\\theta=k$ を満たす $\\theta$ が2つあり、小さいほうを $\\alpha$、大きいほうを $\\beta$ とすると $\\beta=4\\alpha$ であった。$\\alpha$ を求めよ。また、$\\cos\\alpha+\\cos\\beta$ の値を求めよ。', hint: '2つの点は $y$ 軸について対称。$\\alpha$ と $\\beta$ の和はいくつか。',
      a: '同じ高さの2点は $y$ 軸について対称なので $\\alpha+\\beta=180^\\circ$。$5\\alpha=180^\\circ$ から $\\alpha=36^\\circ$（$\\beta=144^\\circ$）。<br>2点の $x$ 座標は符号だけが逆なので $\\cos\\alpha+\\cos\\beta=0$。' }
  ],
  thumb: { mode: 'def', th: 120, r: 2.4 }
});
})();
