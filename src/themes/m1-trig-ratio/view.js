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
const coord = (c, r, n = 4, fr) => { const v = r * c.v, m = c.sg < 0 ? '-' : ''; if (fr && c.sq !== undefined) return { t: m + KF[c.sq], ex: true }; if (c.sq !== undefined && (r === 2 || r === 1 && c.sq % 4 === 0)) return { t: r === 2 ? m + ROOT[c.sq] : num(v), ex: true }; const u = num(v, n); return { t: u, ex: Math.abs(+num(v, 6).replace('−', '-') - +u.replace('−', '-')) < 1e-9 }; };
/* 方程式を見るときは半径1の半円にして、線の位置がそのまま k になるようにする。Z は図の縮尺。
   座標の見方では、小さい半円も見やすいよう r が小さいほど少し拡大する（半円の大きさは r と一緒に変わって見える） */
const Z = s => eq(s) ? .45 : Math.sqrt(s.r / 2.4), rad = s => eq(s) ? 1 : s.r;
const deg = d => `${d}°`;
const PX = '#8a3ffc';
MA.define({
  id: 'm1-trig-ratio', subject: '1', unit: '図形と計量',
  title: '三角比の拡張（0°から180°）',
  lead: '点Pを半円の上で動かして、三角比が<b>90°をこえるとどうなるか</b>を見つけよう。',
  params: [
    { key: 'mode', type: 'choice', label: '見方', init: 'def', options: [['def', '座標'], ['sym', '180°−θ'], ['sin', 'sinθ=k'], ['cos', 'cosθ=k']] },
    { key: 'th', label: '$\\theta$', name: 'θ（度）', min: 0, max: 180, step: 5, init: 60, marks: [0, 30, 45, 60, 90, 120, 135, 150, 180], show: v => `${v}^\\circ` },
    { key: 'r', label: '$r$', name: '半径 r', min: 1, max: 2.4, step: .1, init: 2, marks: [1, 2], when: s => !eq(s) },
    { key: 'ks', label: '$k$', name: 'k', min: 0, max: 4, step: 1, init: 1, marks: [[0, '0'], [2, '1/√2'], [4, '1']], show: v => sg(v, KF), when: s => s.mode === 'sin' },
    { key: 'kc', label: '$k$', name: 'k', min: -4, max: 4, step: 1, init: -1, marks: [[-4, '−1'], [-2, '−1/√2'], [0, '0'], [2, '1/√2'], [4, '1']], show: v => sg(v, KF), when: s => s.mode === 'cos' },
    { key: 'ans', type: 'toggle', label: '解の角を図に表示', init: false, when: eq }
  ],
  plots: [{ ratio: .66, view: s => { const z = Z(s); return { x: [-2.75 * z, 2.75 * z], y: [-.56 * z, 2.75 * z], equal: true, pad: [8, 8, 8, 8] }; },
    handles: s => { const P = M.point(s.th, rad(s)); return [{ x: P[0], y: P[1], name: '点P', move: (x, y) => ({ th: MA.clamp(Math.round((y <= 0 ? (x < 0 ? 180 : 0) : Math.atan2(y, x) * 180 / Math.PI) / 5) * 5, 0, 180) }) }]; },
    draw(g, s) {
      const { th } = s, r = rad(s), z = Z(s), P = M.point(th, r), [x, y] = P, E = eq(s), cx = coord(M.ratio(th).cos, r, 2, E), cy = coord(M.ratio(th).sin, r, 2, E), H = [x, 0], O = [0, 0], hit = E && sols(s).includes(th);
      const L = Math.min(g.ux(0), g.ux(g.w)), R = Math.max(g.ux(0), g.ux(g.w));
      if (th > 90) g.vband(L, 0, { fill: C.min, fop: .08 }); else if (th < 90) g.vband(0, R, { fill: C.main, fop: .07 });
      g.axes({ x: 'x', y: 'y', xticks: false, yticks: false, origin: false });
      g.arc(O, r, 0, Math.PI, { color: C.ink, w: 2.6 });
      g.text(-2.7 * z, 2.52 * z, 'x は負', { fixed: true, anchor: 'l', color: th > 90 ? C.min : C.gray, bold: th > 90 }).text(2.7 * z, 2.52 * z, 'x は正', { fixed: true, anchor: 'r', color: th < 90 ? C.main : C.gray, bold: th < 90 });
      g.text(0, 0, 'O', { dir: 'sw', color: C.ink });
      g.text(r, 0, num(r), { dir: 'se', color: C.gray, size: .85 }).text(-r, 0, num(-r), { dir: 'sw', color: C.gray, size: .85 });
      if (s.mode === 'sym' && th !== 90) {
        const Q = [-x, y];
        g.poly([O, [-x, 0], Q], { fill: PX, fop: .12, color: 'none' }).seg(Q, P, { color: C.gray, dash: true, w: 2 });
        g.seg([-x, 0], Q, { color: C.max, w: 3, dash: true }).seg(O, [-x, 0], { color: PX, w: 3.5 }).seg(O, Q, { color: PX, w: 3 });
        if (th > 0 && th < 180) g.angle(O, [1, 0], Q, { color: PX, r: 62, w: 2 });
        g.pt(-x, y, { color: PX, r: 7, label: `P′（${180 - th}°）`, bold: true, dir: -x > 0 ? 'ne' : 'nw' });
      }
      if (E) {
        const k = M.kOf(kn(s)), o = { color: C.gold, w: 3.5 }, name = `${s.mode === 'sin' ? 'y' : 'x'}=${sg(kn(s), KF)}`;
        if (s.mode === 'sin') g.seg([L, k * r], [R, k * r], o).text(-2.68 * z, k * r, name, { color: C.gold, bold: true, dir: 'ne' });
        else g.seg([k * r, 0], [k * r, 2.45 * z], o).text(k * r, 2.45 * z, name, { color: C.gold, bold: true, dir: Math.abs(k) > .9 ? (k > 0 ? 'w' : 'e') : k > 0 ? 'e' : 'w' });
        for (const d of sols(s)) { const q = M.point(d, r); if (s.ans) g.seg(O, q, { color: C.gold, w: 3 }); if (d !== th) g.pt(q[0], q[1], { color: C.gold, r: 8, open: true, label: s.ans ? deg(d) : '', bold: true, dir: q[0] >= 0 ? 'ne' : 'nw' }); }
      }
      g.poly([O, H, P], { fill: C.main, fop: .16, color: 'none' });
      if (y > 0 && x) g.angle(H, O, P, { right: true, color: C.gray, r: 18 });
      g.seg(O, P, { color: C.main, w: 4 }).seg(O, H, { color: C.min, w: 6 }).seg(H, P, { color: C.max, w: 6 });
      if (th > 0) { const u = th < 45 ? -.45 : Math.min(th / 2, 55) * Math.PI / 180, l = 40 * g.u + g.fs * .85; // θ の文字は弧のすぐ外。角が小さいときは軸の下
        g.angle(O, [1, 0], P, { color: C.accent, w: 3.5, r: 40 }).text(0, 0, 'θ', { fixed: true, anchor: 'm', color: C.accent, dx: l * Math.cos(u) - (th < 45 ? 12 * g.u : 0), dy: th < 45 ? g.fs * .85 : -l * Math.sin(u) }); }
      if (s.mode !== 'sym') g.text(x / 2, y / 2, `r=${num(r)}`, { color: C.main, dir: x >= 0 ? 'nw' : 'ne', gap: 7 });
      if (x) g.text(th > 0 && th < 45 ? x * .68 : x / 2, 0, `x${cx.ex ? '=' : '≒'}${cx.t}`, { color: C.min, bold: true, dir: 's', gap: 7 });
      if (y > 0) g.text(x, y / 2, `y${cy.ex ? '=' : '≒'}${cy.t}`, { color: C.max, bold: true, dir: x >= 0 ? 'e' : 'w', gap: 12 });
      g.pt(x, y, { color: C.accent, r: 9, label: hit ? `P（${th}°）一致` : s.mode === 'sym' ? `P（${th}°）` : 'P', bold: true, dir: th === 90 ? 'ne' : x > 0 ? 'ne' : 'nw' });
    } }],
  formula: s => eq(s) ? `$\\${s.mode}\\theta=${sg(kn(s), SQ)}\\quad(0^\\circ\\leqq\\theta\\leqq180^\\circ)$` : '$\\sin\\theta=\\dfrac{y}{r},\\quad\\cos\\theta=\\dfrac{x}{r},\\quad\\tan\\theta=\\dfrac{y}{x}$',
  readout: s => {
    const q = M.ratio(s.th), p = M.ratio(180 - s.th), a = `${s.th}^\\circ`, b = `${180 - s.th}^\\circ`, two = s.mode === 'sym';
    if (eq(s)) { const c = q[s.mode], n = sols(s).includes(s.th), d = c.v - M.kOf(kn(s)); return [
      [`$\\${s.mode}${a}$`, `$${val(c, SQ)}$`, s.mode === 'sin' ? C.max : C.min],
      ['$k$ と比べると', n ? '<b>等しい</b>（この $\\theta$ は解）' : d > 0 ? '$k$ より大きい' : '$k$ より小さい', C.gold]]; }
    const row = (f, T, c, top, bot) => { const v = val(q[f], T), w = val(p[f], T); return [`$\\${f}\\theta$`, two ? (v === null ? '$90^\\circ$ では値なし' : `$\\${f}${a}=${v}$、$\\${f}${b}=${w}$`) : v === null ? '値なし（$x=0$ で割れない）' : f !== 'tan' && s.r === 2 && top.ex && q[f].sq % 2 ? `$${v}$` : `$\\dfrac{${top.t}}{${bot.t}}${top.ex && bot.ex && q[f].sq !== undefined ? '=' : '\\fallingdotseq '}${v}$`, c]; };
    const X = coord(q.cos, s.r), Y = coord(q.sin, s.r), R = { t: num(s.r), ex: true };
    return [['点P', `$(${X.t},\\ ${Y.t})$、$r=${R.t}$`, C.accent], row('sin', SQ, C.max, Y, R), row('cos', SQ, C.min, X, R), row('tan', TQ, C.main, Y, X)];
  },
  cases: s => {
    const k = M.kind(s.th), A = { title: '角の大きさと $x$ の符号', items: [
      { when: '$0^\\circ\\leqq\\theta<90^\\circ$', then: '鋭角（と $0^\\circ$）：$x>0$', on: k < 2 }, { when: '$\\theta=90^\\circ$', then: '直角：$x=0$', on: k === 2 }, { when: '$90^\\circ<\\theta\\leqq180^\\circ$', then: '鈍角（と $180^\\circ$）：$x<0$', on: k > 2 }] };
    if (s.mode === 'sin') return { groups: [{ title: '横の線と半円が出あう点', items: [{ when: '$0\\leqq k<1$', then: '左右に2つ', on: s.ks < 4 }, { when: '$k=1$', then: '頂上の1つ（$90^\\circ$）', on: s.ks === 4 }] }] };
    if (s.mode === 'cos') return { groups: [{ title: '縦の線と半円が出あう点', items: [{ when: '$0<k\\leqq1$', then: '右側に1つ', on: s.kc > 0 }, { when: '$k=0$', then: '頂上の1つ（$90^\\circ$）', on: s.kc === 0 }, { when: '$-1\\leqq k<0$', then: '左側に1つ', on: s.kc < 0 }] }] };
    return { groups: [A] };
  },
  questions: [
    { q: '三角比を「直角三角形の辺の比」とだけ決めておくと、$\\theta=120^\\circ$ のとき何に困るだろう。点Pの座標で決め直すと、どう解決するだろう。', set: { mode: 'def', th: 120, r: 2 },
      a: '直角三角形には $90^\\circ$ より大きい角がないので、$120^\\circ$ を含む直角三角形がかけない。座標なら、Pが左へ移っても $x,\\ y,\\ r$ が読めるので、同じ式 $\\dfrac{y}{r},\\ \\dfrac{x}{r},\\ \\dfrac{y}{x}$ がそのまま使える。鋭角のときは今までの辺の比と同じ値になる。', show: { mode: 'def', th: 60, r: 2 } },
    { q: '$\\theta$ をとめたまま半径 $r$ を大きくする。$x$ と $y$ は変わるのに、三角比はどうなるだろう。その理由も図の三角形で説明しよう。', set: { mode: 'def', th: 150, r: 1 },
      a: '変わらない。$\\theta$ が同じなら、どの大きさの半円でも三角形は<b>相似</b>で、$x,\\ y$ は $r$ と同じ割合で大きくなる。だから計算しやすい $r$（$150^\\circ$ なら $r=2$）を選んでよい。', show: { mode: 'def', th: 150, r: 2 } },
    { q: '$\\theta$ を $85^\\circ,\\ 90^\\circ,\\ 95^\\circ$ と動かす。$\\sin,\\ \\cos,\\ \\tan$ のうち、変化がいちばん激しいのはどれだろう。なぜそうなるのだろう。', set: { mode: 'def', th: 85, r: 2 },
      a: '$\\tan\\theta$。分母の $x$ が $0$ に近いので、$85^\\circ$ では約 $11.4$、$95^\\circ$ では約 $-11.4$ になる。$90^\\circ$ では $x=0$ で割れないため値がない。$\\sin$ は $1$ のすぐ近くのままで、$\\cos$ は $0$ を通って符号が変わる。', show: { mode: 'def', th: 95, r: 2 } },
    { q: '$\\sin\\theta=k$ は解が2つになることが多いのに、$\\cos\\theta=k$ の解はいつも1つ。違いの理由を半円の形から説明しよう。また、$k$ が $1$ より大きかったら、どうなるだろう。', set: { mode: 'sin', ks: 2, th: 20, ans: false },
      a: '$\\sin$ は高さ。半円は左右対称なので、同じ高さの点が左右に2つある（いちばん上の $k=1$ だけは1つ）。$\\cos$ は横の位置。横の位置を決めると、半円の上の点は1つに決まる。$k>1$ では線が半円に届かず、$\\sin$ でも $\\cos$ でも解はない。', show: { mode: 'sin', ks: 2, th: 45, ans: true } }
  ],
  explain: `<h3>「辺の長さ」から「点の座標」へ</h3><p>鋭角のとき、直角三角形の高さは $y$、底辺は $x$、斜辺は $r$。これを座標の言葉にかえて、$0^\\circ\\leqq\\theta\\leqq180^\\circ$ のすべてで $\\sin\\theta=\\dfrac{y}{r},\\ \\cos\\theta=\\dfrac{x}{r},\\ \\tan\\theta=\\dfrac{y}{x}$ と決める。鈍角ではPが $y$ 軸の左に来るので、$x$ が負になる。</p>
<table><tr><th></th><th>$0^\\circ$</th><th>鋭角</th><th>$90^\\circ$</th><th>鈍角</th><th>$180^\\circ$</th></tr><tr><td>$\\sin$</td><td>$0$</td><td>正</td><td>$1$</td><td>正</td><td>$0$</td></tr><tr><td>$\\cos$</td><td>$1$</td><td>正</td><td>$0$</td><td><b>負</b></td><td>$-1$</td></tr><tr><td>$\\tan$</td><td>$0$</td><td>正</td><td>なし</td><td><b>負</b></td><td>$0$</td></tr></table>
<h3>$180^\\circ-\\theta$ は左右対称の点</h3><p>$\\theta$ の点Pと $180^\\circ-\\theta$ の点P′は $y$ 軸について対称。高さ $y$ は同じで、$x$ は符号だけが逆になる。</p>
<p>$\\sin(180^\\circ-\\theta)=\\sin\\theta$<br>$\\cos(180^\\circ-\\theta)=-\\cos\\theta$<br>$\\tan(180^\\circ-\\theta)=-\\tan\\theta$</p>
<h3>$\\sin\\theta=k,\\ \\cos\\theta=k$ の解き方</h3><ul><li>$\\sin\\theta=k$：半径 $1$ の半円では高さ $y$ がそのまま $\\sin\\theta$。高さ $k$ の<b>横の線</b>を引き、半円と出あう点の角を読む。</li><li>$\\cos\\theta=k$：半径 $1$ の半円では $x$ がそのまま $\\cos\\theta$。横の位置 $k$ の<b>縦の線</b>を引き、半円と出あう点の角を読む。</li></ul>
<h3>つまずきやすい所</h3><ul><li>$120^\\circ$ の三角比は、図の三角形の辺の長さ（正の数）に、$x$ の<b>符号</b>をつけて読む。角は $x$ 軸の<b>正の向き</b>から測る。</li><li>$\\sin\\theta=k$ では、鋭角だけ答えて鈍角を忘れやすい。$0^\\circ$ と $180^\\circ$ も範囲に入ることに注意する。</li><li>$\\tan90^\\circ$ は $0$ ではなく「値がない」。値が $0$ になるのは $\\cos90^\\circ$ のほう。</li></ul>`,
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
