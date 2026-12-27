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
/* 方程式を見るときは半径1の半円にして、線の位置がそのまま k になるようにする。Z は図の縮尺。
   座標の見方では、小さい半円も見やすいよう r が小さいほど少し拡大する（半円の大きさは r と一緒に変わって見える） */
const Z = s => eq(s) ? .45 : Math.sqrt(s.r / 2.4), rad = s => eq(s) ? 1 : s.r;
const PX = '#8a3ffc';
MA.define({
  id: 'm1-trig-ratio', subject: '1', unit: '図形と計量',
  title: '三角比の拡張（0°から180°）',
  lead: '点Pを半円の上で動かして、三角比が<b>90°をこえるとどうなるか</b>を見つけよう。',
  problem: s => ({
    def: '半径 $r$ の半円上の点 $\\mathrm{P}(x,\\ y)$ について、$x$ 軸の正の向きから $\\mathrm{OP}$ まで測った角を $\\theta$ とする。$\\sin\\theta,\\ \\cos\\theta,\\ \\tan\\theta$ の値を求めよ。',
    sym: '$180^\\circ-\\theta$ の三角比を、$\\theta$ の三角比で表せ。ただし $0^\\circ\\leqq\\theta\\leqq180^\\circ$ とし、$\\tan$ では $\\theta\\neq90^\\circ$ とする。',
    sin: '$0^\\circ\\leqq\\theta\\leqq180^\\circ$ のとき、$\\sin\\theta=k$ を満たす $\\theta$ を求めよ。ただし、$k$ は定数で $0\\leqq k\\leqq1$ とする。',
    cos: '$0^\\circ\\leqq\\theta\\leqq180^\\circ$ のとき、$\\cos\\theta=k$ を満たす $\\theta$ を求めよ。ただし、$k$ は定数で $-1\\leqq k\\leqq1$ とする。' })[s.mode],
  vary: s => ({ def: '$\\theta$ を $0^\\circ$ から $180^\\circ$、$r$ を $1$ から $2.4$ まで', sym: '$\\theta$（点 $\\mathrm{P}$ の角）を $0^\\circ$ から $180^\\circ$ まで', sin: '$k$（横の線 $y=k$ の高さ）と、$\\theta$（点 $\\mathrm{P}$ の角）', cos: '$k$（縦の線 $x=k$ の位置）と、$\\theta$（点 $\\mathrm{P}$ の角）' })[s.mode],
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '問い', init: 'def', options: [['def', '値'], ['sym', '180°−θ'], ['sin', 'sinθ=k'], ['cos', 'cosθ=k']] },
    { key: 'th', label: '$\\theta$', name: 'θ（度）', min: 0, max: 180, step: 5, init: 60, marks: [0, 30, 45, 60, 90, 120, 135, 150, 180], show: v => `${v}^\\circ` },
    { key: 'r', label: '$r$', name: '半径 r', min: 1, max: 2.4, step: .1, init: 2, marks: [1, 2], when: s => s.mode === 'def' },
    { key: 'ks', label: '$k$', name: 'k', min: 0, max: 4, step: 1, init: 1, marks: [[0, '0'], [2, '1/√2'], [4, '1']], show: v => sg(v, KF), when: s => s.mode === 'sin' },
    { key: 'kc', label: '$k$', name: 'k', min: -4, max: 4, step: 1, init: -1, marks: [[-4, '−1'], [-2, '−1/√2'], [0, '0'], [2, '1/√2'], [4, '1']], show: v => sg(v, KF), when: s => s.mode === 'cos' }
  ],
  plots: [{ ratio: .66, view: s => { const z = Z(s); return { x: [-2.75 * z, 2.75 * z], y: [-.56 * z, 2.75 * z], equal: true, pad: [8, 8, 8, 8] }; },
    handles: s => { const P = M.point(s.th, rad(s)); return [{ x: P[0], y: P[1], name: '点P', move: (x, y) => ({ th: MA.clamp(Math.round((y <= 0 ? (x < 0 ? 180 : 0) : Math.atan2(y, x) * 180 / Math.PI) / 5) * 5, 0, 180) }) }]; },
    draw(g, s) {
      const { th } = s, r = rad(s), z = Z(s), P = M.point(th, r), [x, y] = P, E = eq(s), H = [x, 0], O = [0, 0], hit = E && sols(s).includes(th);
      const L = Math.min(g.ux(0), g.ux(g.w)), R = Math.max(g.ux(0), g.ux(g.w));
      if (th > 90) g.vband(L, 0, { fill: C.min, fop: .08 }); else if (th < 90) g.vband(0, R, { fill: C.main, fop: .07 });
      g.axes({ x: 'x', y: 'y', xticks: false, yticks: false, origin: false });
      g.arc(O, r, 0, Math.PI, { color: C.ink, w: 2.6 });
      g.text(-2.7 * z, 2.52 * z, 'x は負', { fixed: true, anchor: 'l', color: th > 90 ? C.min : C.gray, bold: th > 90 }).text(2.7 * z, 2.52 * z, 'x は正', { fixed: true, anchor: 'r', color: th < 90 ? C.main : C.gray, bold: th < 90 });
      g.text(0, 0, 'O', { dir: 'sw', color: C.ink });
      if (E) g.text(r, 0, '1', { dir: 'se', color: C.gray, size: .85 }).text(-r, 0, num(-1), { dir: 'sw', color: C.gray, size: .85 });
      if (s.mode === 'sym' && th !== 90) {
        const Q = [-x, y];
        g.poly([O, [-x, 0], Q], { fill: PX, fop: .12, color: 'none' }).seg(Q, P, { color: C.gray, dash: true, w: 2 });
        g.seg([-x, 0], Q, { color: C.max, w: 3, dash: true }).seg(O, [-x, 0], { color: PX, w: 3.5 }).seg(O, Q, { color: PX, w: 3 });
        if (th > 0 && th < 180) g.angle(O, [1, 0], Q, { color: PX, r: 62, w: 2 });
        g.pt(-x, y, { color: PX, r: 7, label: 'P′（180°−θ）', bold: true, dir: -x > 0 ? 'ne' : 'nw' });
      }
      if (E) {
        const k = M.kOf(kn(s)), o = { color: C.gold, w: 3.5 }, name = `${s.mode === 'sin' ? 'y' : 'x'}=k`;
        if (s.mode === 'sin') g.seg([L, k * r], [R, k * r], o).text(-2.68 * z, k * r, name, { color: C.gold, bold: true, dir: 'ne' });
        else g.seg([k * r, 0], [k * r, 2.45 * z], o).text(k * r, 2.45 * z, name, { color: C.gold, bold: true, dir: Math.abs(k) > .9 ? (k > 0 ? 'w' : 'e') : k > 0 ? 'e' : 'w' });
        for (const d of sols(s)) { const q = M.point(d, r); g.secret(() => g.seg(O, q, { color: C.gold, w: 3, dash: true })); if (d !== th) g.pt(q[0], q[1], { color: C.gold, r: 8, open: true }); }
      }
      g.poly([O, H, P], { fill: C.main, fop: .16, color: 'none' });
      if (y > 0 && x) g.angle(H, O, P, { right: true, color: C.gray, r: 18 });
      g.seg(O, P, { color: C.main, w: 4 }).seg(O, H, { color: C.min, w: 6 }).seg(H, P, { color: C.max, w: 6 });
      if (th > 0) { const u = th < 45 ? -.45 : Math.min(th / 2, 55) * Math.PI / 180, l = 40 * g.u + g.fs * .85; // θ の文字は弧のすぐ外。角が小さいときは軸の下
        g.angle(O, [1, 0], P, { color: C.accent, w: 3.5, r: 40 }).text(0, 0, 'θ', { fixed: true, anchor: 'm', color: C.accent, dx: l * Math.cos(u) - (th < 45 ? 12 * g.u : 0), dy: th < 45 ? g.fs * .85 : -l * Math.sin(u) }); }
      if (s.mode !== 'sym') g.text(x / 2, y / 2, E ? '1' : 'r', { color: C.main, dir: x >= 0 ? 'nw' : 'ne', gap: 7 });
      if (x) g.text(th > 0 && th < 45 ? x * .68 : x / 2, 0, 'x', { color: C.min, bold: true, dir: 's', gap: 7 });
      if (y > 0) g.text(x, y / 2, 'y', { color: C.max, bold: true, dir: x >= 0 ? 'e' : 'w', gap: 12 });
      g.pt(x, y, { color: C.accent, r: 9, label: hit ? 'P（解）' : s.mode === 'sym' ? 'P（θ）' : 'P', bold: true, dir: th === 90 ? 'ne' : x > 0 ? 'ne' : 'nw' });
    } }],
  formula: s => eq(s) ? `半径 $1$ の半円では $\\${s.mode}\\theta=${s.mode === 'sin' ? 'y' : 'x'}$` : '$\\sin\\theta=\\dfrac{y}{r},\\quad\\cos\\theta=\\dfrac{x}{r},\\quad\\tan\\theta=\\dfrac{y}{x}$',
  readout: s => {
    const q = M.ratio(s.th), p = M.ratio(180 - s.th);
    if (eq(s)) { const n = sols(s).includes(s.th), d = q[s.mode].v - M.kOf(kn(s)); return [
      [`いまの $\\${s.mode}\\theta$`, `$${val(q[s.mode], SQ)}$`, s.mode === 'sin' ? C.max : C.min],
      ['$k$ と比べると', n ? '<b>等しい</b>' : d > 0 ? '$k$ より大きい' : '$k$ より小さい', C.accent],
      [`$\\${s.mode}\\theta=k$ の解`, `<b>$\\theta=${sols(s).map(d => `${d}^\\circ`).join(',\\ ')}$</b>`, C.gold]]; }
    if (s.mode === 'sym') return [['sin', SQ, C.max, ''], ['cos', SQ, C.min, '-'], ['tan', TQ, C.main, '-']].map(([f, T, c, m]) => { const v = val(p[f], T); return [`$\\${f}(180^\\circ-\\theta)$`, v === null ? '値なし（$\\theta=90^\\circ$）' : `<b>$=${m}\\${f}\\theta$</b>（いま $${v}$）`, c]; });
    const row = (f, T, c, top, bot) => { const v = val(q[f], T); return [`$\\${f}\\theta$`, v === null ? '値なし（$x=0$ で割れない）' : f !== 'tan' && s.r === 2 && top.ex && q[f].sq % 2 ? `$${v}$` : `$\\dfrac{${top.t}}{${bot.t}}${top.ex && bot.ex && q[f].sq !== undefined ? '=' : '\\fallingdotseq '}${v}$`, c]; };
    const X = coord(q.cos, s.r), Y = coord(q.sin, s.r), R = { t: num(s.r), ex: true };
    return [row('sin', SQ, C.max, Y, R), row('cos', SQ, C.min, X, R), row('tan', TQ, C.main, Y, X)];
  },
  cases: s => {
    const k = M.kind(s.th), A = { title: '角の大きさと $x$ の符号', items: [
      { when: '$0^\\circ\\leqq\\theta<90^\\circ$', then: '鋭角（と $0^\\circ$）：$x>0$', on: k < 2 }, { when: '$\\theta=90^\\circ$', then: '直角：$x=0$', on: k === 2 }, { when: '$90^\\circ<\\theta\\leqq180^\\circ$', then: '鈍角（と $180^\\circ$）：$x<0$', on: k > 2 }] };
    if (s.mode === 'sin') return { groups: [{ title: '線 $y=k$ と半円の共有点', items: [{ when: '$0\\leqq k<1$', then: '左右に2つ', on: s.ks < 4 }, { when: '$k=1$', then: '頂上の1つ（$90^\\circ$）', on: s.ks === 4 }] }] };
    if (s.mode === 'cos') return { groups: [{ title: '線 $x=k$ と半円の共有点', items: [{ when: '$0<k\\leqq1$', then: '右側に1つ', on: s.kc > 0 }, { when: '$k=0$', then: '頂上の1つ（$90^\\circ$）', on: s.kc === 0 }, { when: '$-1\\leqq k<0$', then: '左側に1つ', on: s.kc < 0 }] }] };
    return { groups: [A] };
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
