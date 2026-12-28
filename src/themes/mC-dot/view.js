(() => {
const { C, num } = MA, M = MA.math['mC-dot'], A = '\\vec{a}', B = '\\vec{b}', DOT = `${A}\\cdot${B}`, DEG = '^\\circ';
const D = s => s.dir || 'flat', S = s => s.mode === 'polar' ? M.polar(D(s), s.k, s.r, s.th) : M.at(D(s), 5, s.p, s.t); // 垂線の上では |a|=5
const half = v => Math.round(v * 2) / 2, perp = s => s.mode === 'perp';
/** 2けたで止まる値はそのまま、止まらない値は 12.85… と書く */
const dec = v => { const z = MA.round(v, 2); return Math.abs(v - z) < 1e-9 ? num(z) : `${(Math.trunc(v * 100) / 100).toFixed(2)}\\cdots`; };
const COL = [C.max, C.gray, C.min, C.gray];
const draw = (g, s) => {
  const q = S(s), { a, b, H, p, t, k } = q, O = [0, 0], c = COL[q.kind], on = perp(s), sg = p < 0 ? -1 : 1, up = t < 0 ? -1 : 1, flat = Math.abs(p) < 1e-9, { fs, u: z } = g, f = fs / 18;
  // 点 v から (i, j) px（18pxの文字のとき）ずらした所に固定して置く
  const lab = (v, i, j, w, o) => g.text(v[0], v[1], w, { fixed: true, bold: true, dx: i * f, dy: -j * f, ...o });
  g.line(O, [1, 0], { color: C.gray, w: 1.6, dash: true });
  if (on) { g.line(H, [p, 1], { color: C.accent, w: 2.5 }); lab([p, g.y1], -sg * 15, -12, 'ℓ', { color: C.accent, size: 1.2 }); }
  if (!flat) g.seg(O, H, { color: c, w: 18, op: .42 });
  if (Math.abs(t) > 1e-9) {
    g.seg(b, H, { color: on ? C.accent : C.gray, w: 2.2, dash: !on });
    const m = Math.min(22, .55 * Math.abs(t) * g.kx / z, .55 * Math.abs(p) * g.kx / z); if (m > 7) g.angle(H, O, b, { right: true, r: m, color: C.gray });
  }
  g.arrow(O, a, { color: C.main, w: 5, head: 4 }); if (!q.zero) g.arrow(O, b, { color: C.sub, w: 4.5, head: 4.4 });
  // 角 θ。細い角では、文字を b の外側に出す
  if (!q.zero && q.th > 0) {
    const w = q.th * Math.PI / 180, thin = q.th < 28, R = Math.min(thin ? 52 : 34, .7 * q.r * g.kx / z);
    if (flat) g.angle(O, a, b, { right: true, r: 30 }); else g.arc(O, R * z / g.kx, 0, up * w, { color: C.accent, w: 2.6 });
    const m = thin ? w : w / 2, e = thin ? 16 : 0, r = R * z / f + (thin ? 0 : flat ? 20 : 15);
    lab(O, r * Math.cos(m) - e * Math.sin(m), up * (r * Math.sin(m) + e * Math.cos(m)), 'θ', { color: C.accent, bold: false });
  }
  // 名前。b が上にあるあいだ、O・H・a は直線の下
  const near = Math.max(0, Math.min(1, 1.7 - Math.abs(p - k) * g.kx / f / 26)), hx = Math.max(0, 21 - Math.abs(p) * g.kx / f);
  lab(a, 4, on ? -24 : -23 - 24 * near, '\\vec{a}', { color: C.main, size: 1.15 });
  if (q.zero) lab(O, 34, 20, '\\vec{b}=\\vec{0}', { color: C.sub });
  else if (on) lab(b, sg * 21, up * 14, '\\vec{b}', { color: C.sub, size: 1.15 });
  else { const m = (40 + q.th * 100 / 180) * Math.PI / 180; lab(b, 25 * Math.cos(m), 25 * Math.sin(m), '\\vec{b}', { color: C.sub, size: 1.15 }); }
  if (!flat) { g.pt(...H, { color: c, r: 7 }); lab(H, sg * (on ? 15 : hx), -21 * (on ? up : 1), 'H', { color: c }); }
  g.pt(...O, { r: 5 }); lab(O, on ? flat ? -32 : -sg * 13 : 0, -21 * (on ? up : 1), flat ? 'O=H' : 'O', {});
};
const handles = s => { const q = S(s), B = { x: q.b[0], y: q.b[1], name: 'bの終点', move: (x, y, s) => { const [p, t] = M.coord(D(s), x, y); return perp(s) ? { t } : t < 0 ? { r: Math.abs(p), th: p < 0 ? 180 : 0 } : { r: Math.hypot(p, t), th: Math.hypot(p, t) < .25 ? s.th : Math.atan2(t, p) * 180 / Math.PI }; } };
  return perp(s) ? [B] : [{ x: q.a[0], y: q.a[1], name: 'aの終点', move: (x, y, s) => ({ k: M.coord(D(s), x, y)[0] }) }, B]; };
MA.define({
  id: 'mC-dot', subject: 'C', unit: '平面上のベクトル',
  title: '内積と正射影',
  lead: `$${B}$ の終点を動かして、直線に落とした影 $\\mathrm{OH}$ と内積の関係を見よう。`,
  problem: s => !perp(s) ? `始点が $\\mathrm{O}$ で $\\vec{0}$ でない $${A},\\ ${B}$ のなす角を $\\theta$、$${B}$ の終点から $${A}$ をふくむ直線に下ろした垂線の足を $\\mathrm{H}$ とする。$${DOT}$ を $|${A}|$ と $\\mathrm{OH}$ の長さで表せ。`
    : `$|${A}|=5$ とし、$${A}$ に垂直な直線を $\\ell$ とする。$${A}$ と $${B}$ の始点は $\\mathrm{O}$ で、$${B}$ の終点が $\\ell$ の上を動くとき、$${DOT}$ はどう変わるか。`,
  vary: s => !perp(s) ? `$\\theta$（なす角）を $0${DEG}$ から $180${DEG}$ まで、$|${B}|$ と $|${A}|$` : `$t$（$${B}$ の終点の、$\\ell$ の上での位置）を $-4$ から $4$ まで、$p$（$\\ell$ の位置）`,
  params: [
    { key: 'mode', type: 'choice', pick: true, label: `$${B}$ の動き`, init: 'polar', options: [['polar', '角と大きさ'], ['perp', '垂線の上']],
      onset: (v, s) => { const q = S(s); return v === s.mode ? {} : v === 'perp' ? { p: half(q.p), t: half(q.t) } : { r: half(q.r), th: q.zero ? s.th : 5 * Math.round(q.th / 5) }; } },
    { key: 'th', label: '$\\theta$', name: 'θ', min: 0, max: 180, step: 5, init: 60, marks: [0, 60, 90, 120, 180], show: v => v + DEG, when: s => !perp(s) },
    { key: 'r', label: `$|${B}|$`, name: 'bの大きさ', min: 2, max: 5, step: .5, init: 4, when: s => !perp(s) },
    { key: 'k', label: `$|${A}|$`, name: 'aの大きさ', min: 2, max: 5, step: .5, init: 5, when: s => !perp(s) },
    { key: 't', label: '$t$', name: 't', min: -4, max: 4, step: .5, init: 3.5, marks: [0], when: perp },
    { key: 'p', label: '$p$', name: 'p', min: -3, max: 3, step: .5, init: 2, marks: [0], when: perp }
  ],
  plots: [
    { ratio: .66, when: s => !perp(s), view: { x: [-5.6, 5.9], y: [-1.3, 5.7], equal: true, pad: [8, 10, 8, 10] }, draw, handles },
    { ratio: .86, when: perp, view: { x: [-4.4, 6], y: [-4.6, 5], equal: true, pad: [6, 10, 6, 10] }, draw, handles }
  ],
  table: (s, on) => {
    const q = S(s), OH = '\\mathrm{OH}', v = `$${dec(q.dot)}$`, c = x => `\\textcolor{${COL[q.kind]}}{${x}}`;
    if (!perp(s)) return { rows: [
      ['定義の式', { calc: 'def', label: `$|${A}||${B}|\\cos\\theta$`, value: v }],
      [`$${c(OH)}=${dec(Math.abs(q.p))}$`, { calc: 'oh', label: `$|${A}|\\times ${c(OH)}$`, value: `$${dec(Math.abs(q.dot))}$` }]],
      note: !(on('def') && on('oh')) ? '' : q.kind === 0 ? `同じ値。$${DOT}=|${A}|\\times\\mathrm{OH}$` : q.kind === 1 ? `どちらも $0$。$${A}\\perp ${B}$ のとき $${DOT}=0$` : `符号だけが逆。$${DOT}=-|${A}|\\times\\mathrm{OH}$` };
    const VH = '\\overrightarrow{\\mathrm{OH}}', zero = '決まらない';
    return { head: ['', '大きさ', `$${A}$ との角`, ''], rows: [
      [`$\\textcolor{${C.sub}}{${B}}$`, `$${dec(q.r)}$`, q.zero ? zero : `$${dec(q.th)}${DEG}$`, { calc: 'b', label: `$${DOT}$`, value: v }],
      [`$${c(VH)}$`, `$${dec(Math.abs(q.p))}$`, q.p ? `$${q.p > 0 ? 0 : 180}${DEG}$` : zero, { calc: 'h', label: `$${A}\\cdot ${VH}$`, value: v }]],
      note: !(on('b') && on('h')) ? '' : `どちらも $${dec(q.dot)}$。$${B}$ の終点が $\\ell$ のどこにあっても同じ。` };
  },
  points: [
    `定義：$${DOT}=|${A}||${B}|\\cos\\theta$。成分では $${DOT}=a_1b_1+a_2b_2$`,
    `$0${DEG}\\leqq\\theta<90${DEG}$ なら $${DOT}=|${A}|\\times\\mathrm{OH}$`,
    `$90${DEG}<\\theta\\leqq180${DEG}$ なら $${DOT}=-|${A}|\\times\\mathrm{OH}$。$\\theta=90${DEG}$ なら $0$`,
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
