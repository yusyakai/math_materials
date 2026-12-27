(() => {
const { C, num } = MA, M = MA.math['mC-dot'], A = '\\vec{a}', B = '\\vec{b}', DOT = `${A}\\cdot${B}`, DEG = '^\\circ';
const D = s => s.dir || 'flat', S = s => s.mode === 'polar' ? M.polar(D(s), s.k, s.r, s.th) : M.at(D(s), s.k, s.p, s.t);
const par = v => MA.round(v, 2) < 0 ? `(${num(v)})` : num(v);
const eq = (...v) => v.every(x => Math.abs(x - MA.round(x, 2)) < 1e-9) ? '=' : '\\fallingdotseq ';
const half = v => Math.round(v * 2) / 2;
const COL = [C.max, C.gray, C.min, C.gray];
MA.define({
  id: 'mC-dot', subject: 'C', unit: '平面上のベクトル',
  title: '内積と正射影',
  lead: `$${B}$ の終点を動かして、直線に落とした影 $\\mathrm{OH}$ と<b>長方形</b>がどう変わるかを見よう。`,
  problem: s => s.mode === 'polar' ? `始点が $\\mathrm{O}$ で $\\vec{0}$ でない $${A},\\ ${B}$ のなす角を $\\theta$ とする。$${B}$ の終点から $${A}$ をふくむ直線に垂線を下ろし、足を $\\mathrm{H}$ とする。$${DOT}$ を $|${A}|$ と $\\mathrm{OH}$ の長さで表せ。`
    : `$${A}\\neq\\vec{0}$ とし、$${A}$ に垂直な直線を $\\ell$ とする。$${A}$ と $${B}$ の始点は $\\mathrm{O}$ で、$${B}$ の終点が $\\ell$ の上を動くとき、$${DOT}$ はどう変わるか。`,
  vary: s => s.mode === 'polar' ? `$\\theta$（なす角）を $0${DEG}$ から $180${DEG}$ まで、$|${B}|$ と $|${A}|$` : `$t$（$${B}$ の終点の位置）を $-4$ から $4$ まで、$p$（$\\ell$ の位置）と $|${A}|$`,
  params: [
    { key: 'mode', type: 'choice', pick: true, label: `$${B}$ の動き`, init: 'polar', options: [['polar', '角と大きさ'], ['perp', '垂線の上']],
      onset: (v, s) => { const q = S(s); return v === s.mode ? {} : v === 'perp' ? { p: half(q.p), t: half(q.t) } : { r: half(q.r), th: q.zero ? s.th : 5 * Math.round(q.th / 5) }; } },
    { key: 'th', label: '$\\theta$', name: 'θ', min: 0, max: 180, step: 5, init: 60, marks: [0, 90, 180], show: v => v + DEG, when: s => s.mode === 'polar' },
    { key: 'r', label: `$|${B}|$`, name: 'bの大きさ', min: .5, max: 5, step: .5, init: 4, when: s => s.mode === 'polar' },
    { key: 't', label: '$t$', name: 't', min: -4, max: 4, step: .5, init: 3.5, marks: [0], when: s => s.mode === 'perp' },
    { key: 'p', label: '$p$', name: 'p', min: -4, max: 4, step: .5, init: 2, marks: [0], when: s => s.mode === 'perp' },
    { key: 'k', label: `$|${A}|$`, name: 'aの大きさ', min: 1, max: 5, step: .5, init: 5 }
  ],
  plots: [{ ratio: .9, view: { x: [-5.8, 6.2], y: [-5.8, 5.9], equal: true, pad: [8, 10, 8, 10] }, draw(g, s) {
    const q = S(s), { u, n, a, b, H, p, t, k, r, rect } = q, O = [0, 0], c = COL[q.kind], sg = p < 0 ? -1 : 1, flat = Math.abs(p) < 1e-9;
    const P = (x, y) => [x * u[0] + y * n[0], x * u[1] + y * n[1]];
    // 点 v から、a の向きに i px・垂直な向きに j px ずらして文字を置く
    const lab = (v, i, j, w, o) => { const d = P(i, j), z = g.fs / 18; g.text(v[0], v[1], w, { fixed: true, dx: d[0] * z, dy: -d[1] * z, ...o }); };
    g.line(O, u, { color: C.gray, w: 1.6, dash: true });
    if (s.mode === 'perp') g.line(H, P(p, 1), { color: C.accent, w: 2.5 }).text(...P(p, t > 0 ? -5.2 : 5.2), 'ℓ', { color: C.accent, bold: true, dir: 'e', size: 1.2 });
    // 長方形（横が影、縦が |a|）
    if (flat) g.seg(O, P(0, -k), { color: C.gray, w: 4 });
    else {
      g.poly(rect, { fill: c, fop: .22, color: c, w: 2.5 });
      if (Math.abs(p) > .9 && k > 1.6) g.text(...P(p / 2, -k / 2), sg > 0 ? '+' : '-', { fixed: true, color: c, size: 2.2, bold: true });
    }
    const dn = -Math.max(k * (t < 0 && !flat ? .75 : .5), (t < 0 && !flat ? 60 : 42) * g.fs / 18 / g.kx); lab(P(t < 0 ? 0 : p, dn), (flat ? (k < 2 ? -1 : 1) : sg) * (t < 0 && !flat ? -24 : 24), 0, '|\\vec{a}|', { color: C.main });
    if (flat) lab(P(0, -k), ...(k < 2 ? [34, -34] : [0, -20]), '面積 0', { color: C.gray, bold: true });
    // 影 OH と垂線
    if (!flat) g.seg(O, H, { color: c, w: 13 });
    if (Math.abs(t) > 1e-9) { g.seg(b, H, { color: s.mode === 'perp' ? C.accent : C.gray, w: 2.2, dash: s.mode !== 'perp' }); if (!flat) g.angle(H, O, b, { right: true, r: 22, color: C.gray }); }
    const da = () => g.arrow(O, a, { color: C.main, w: 6, head: 3.6 }), db = () => { if (!q.zero) g.arrow(O, b, { color: C.sub, w: 4.5, head: 4.4 }); };
    da(); db();
    if (!q.zero && q.th > 0) {
      const w = q.th * Math.PI / 180, R = q.th < 30 ? 58 : 34, m = (t < 0 ? -1 : 1) * w / 2, e = R + (q.th < 30 ? 22 : 16);
      if (flat) g.angle(O, a, b, { right: true, r: 34 }); else { const o = Math.atan2(u[1], u[0]); g.arc(O, R * g.u / g.kx, o, o + 2 * m, { color: C.accent, w: 2.6 }); }
      lab(O, e * Math.cos(m), e * Math.sin(m), 'θ', { color: C.accent });
    }
    const together = Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.1;
    lab(a, ...(together || t < 0 || q.th < 32 && p < k ? [34, 0] : q.th < 32 ? [-4, -26] : k < 1.6 && p > k ? [4, -26] : k < 2.2 && p > k ? [16, 34] : k < 2.2 ? [30, 8] : [14, 30]), '\\vec{a}', { color: C.main, bold: true, size: 1.2 });
    if (q.zero) lab(O, 0, 34, '\\vec{b}=\\vec{0}', { color: C.sub, bold: true });
    else lab(b, 30 * p / r, 30 * (Math.abs(t) < 1e-9 ? 1 : t / r), '\\vec{b}', { color: C.sub, bold: true, size: 1.2 });
    if (!flat) g.pt(...H, { color: c, r: 7 }), lab(H, sg * (t < 0 ? 8 : 14), t < 0 ? 22 : -17, 'H', { color: c, bold: true });
    const z = g.fs / 18, [ox, oy] = t < 0 ? [flat ? -32 : -14, -14] : flat ? [38, 13] : sg > 0 ? [-10, 18] : [20, 13];
    g.pt(...O, { r: 5 }).text(0, 0, flat ? 'O=H' : 'O', { fixed: true, dx: ox * z, dy: oy * z });
  }, handles: s => { const q = S(s); return [
    { x: q.a[0], y: q.a[1], name: 'aの終点', move: (x, y, s) => ({ k: M.coord(D(s), x, y)[0] }) },
    { x: q.b[0], y: q.b[1], name: 'bの終点', move: (x, y, s) => { const [p, t] = M.coord(D(s), x, y); return s.mode === 'perp' ? { t } : t < 0 ? { r: Math.abs(p), th: p < 0 ? 180 : 0 } : { r: Math.hypot(p, t), th: Math.hypot(p, t) < .25 ? s.th : Math.atan2(t, p) * 180 / Math.PI }; } }
  ]; } }],
  readout: s => { const q = S(s), { k, p } = q, c = COL[q.kind], sg = p < -1e-9 ? '-' : ''; return [
    ...(s.mode === 'perp' ? [['なす角 $\\theta$', q.zero ? `決まらない（$${B}=\\vec{0}$）` : `$${num(q.th, 1)}${DEG}$`, C.accent]] : []),
    ['$\\mathrm{OH}$ の長さ', `$${num(Math.abs(p))}$`, c],
    [`$${DOT}$`, `$${sg}${num(k)}\\times ${num(Math.abs(p))}${eq(p, q.dot)}${num(q.dot)}$`, c]
  ]; },
  cases: s => { const k = S(s).kind; return [
    { when: `$0${DEG}\\leqq\\theta<90${DEG}$`, then: `$${DOT}=|${A}|\\times\\mathrm{OH}$`, on: k === 0 },
    { when: `$\\theta=90${DEG}$`, then: `$${DOT}=0$（垂直）`, on: k === 1 },
    { when: `$90${DEG}<\\theta\\leqq 180${DEG}$`, then: `$${DOT}=-|${A}|\\times\\mathrm{OH}$`, on: k === 2 },
    ...(s.mode === 'perp' ? [{ when: `$${B}=\\vec{0}$`, then: `$${DOT}=0$ と定める`, on: k === 3 }] : [])
  ]; },
  points: [
    `$${DOT}=|${A}||${B}|\\cos\\theta$。$|${B}|\\cos\\theta$ は、$${A}$ の向きを正として測った $\\mathrm{OH}$`,
    `符号は $\\theta$ で決まる：$90${DEG}$ より小さいと正、$90${DEG}$ で $0$、大きいと負`,
    `成分では $${DOT}=a_1b_1+a_2b_2$`,
    `正射影のベクトル：$\\overrightarrow{\\mathrm{OH}}=\\dfrac{${DOT}}{|${A}|^2}\\,${A}$`
  ],
  exercises: [
    { level: '基本', q: `$|${A}|=6,\\ |${B}|=5$、なす角が $120${DEG}$ のとき、$${B}$ の $${A}$ への正射影の符号つき長さと、内積 $${DOT}$ を求めよ。`, hint: '影は $\\vec{a}$ と同じ側か、反対側か。',
      a: `正射影の符号つき長さは $5\\cos120${DEG}=-\\dfrac52$。<br>$${DOT}=6\\times\\left(-\\dfrac52\\right)=-15$` },
    { level: '基本', q: `$${A}=(2,\\ 1),\\ ${B}=(1,\\ 3)$ のなす角 $\\theta$ を求めよ。`, hint: '成分で内積を求め、大きさで割る。',
      a: `$${DOT}=2\\cdot1+1\\cdot3=5$、$|${A}|=\\sqrt5,\\ |${B}|=\\sqrt{10}$。<br>$\\cos\\theta=\\dfrac{5}{\\sqrt5\\sqrt{10}}=\\dfrac{1}{\\sqrt2}$ より $\\theta=45${DEG}$` },
    { level: '標準', q: `$${A}=(2,\\ -1),\\ ${B}=(7,\\ 4)$ とする。$${B}$ を、$${A}$ に平行なベクトルと $${A}$ に垂直なベクトルの和で表せ。`, hint: `$${A}$ に平行な方は正射影のベクトル $\\dfrac{${DOT}}{|${A}|^2}${A}$。`,
      a: `$${DOT}=14-4=10,\\ |${A}|^2=5$ より、平行な方は $\\dfrac{10}{5}${A}=(4,\\ -2)$。<br>残りは $(7,\\ 4)-(4,\\ -2)=(3,\\ 6)$ で、$${A}$ との内積は $6-6=0$ だから確かに垂直。<br>よって $${B}=(4,\\ -2)+(3,\\ 6)$` },
    { level: '標準', q: `$${A}=(1,\\ 3),\\ ${B}=(x,\\ -2)$ のなす角が<b>鈍角</b>となるような $x$ の値の範囲を求めよ。`, hint: `$${DOT}<0$ から、鈍角でないものを除く。`,
      a: `$${DOT}=x-6<0$ より $x<6$。<br>ただし $\\theta=180${DEG}$ は鈍角でないので除く。$${B}=m${A}\\ (m<0)$ とおくと $3m=-2$ から $m=-\\dfrac23$、$x=-\\dfrac23$。<br>よって $x<-\\dfrac23,\\ -\\dfrac23<x<6$` },
    { level: '発展', q: `$${A}=(3,\\ 1)$ とする。$${DOT}=20$ を満たす $${B}$ のうち、大きさが最小のものを求めよ。`, hint: '条件を満たす終点はどんな直線に並ぶか。原点からその直線への最短は？',
      a: `終点は $${A}$ に垂直な1本の直線に並ぶ。$\\mathrm{O}$ から最も近いのは垂線の足で、このとき $${B}$ は $${A}$ と同じ向き。<br>$${B}=\\dfrac{20}{|${A}|^2}${A}=\\dfrac{20}{10}(3,\\ 1)=(6,\\ 2)$、大きさは $2\\sqrt{10}$。` }
  ]
});
})();
