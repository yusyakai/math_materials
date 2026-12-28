(() => {
const { C, num } = MA, M = MA.math['mC-polar-conic'], D = M.D, RAD = Math.PI / 180;
const PF = C.max, PH = C.min, one = e => Math.abs(e - 1) < 1e-9, FR = { fixed: true, bold: true };
/* 表示範囲は e によらず一定にする。動くのは曲線だけで、F と ℓ は動かない */
const view = (s, w) => w < 480 ? { x: [-7.3, 7.3], y: [-6, 6], equal: true } : { x: [-7.8, 9.4], y: [-5.6, 5.6], equal: true };
/** 線分 p-q の、枠の中に見える部分（見えなければ null） */
const cut = (g, p, q) => { let a = 0, b = 1; const dx = q[0] - p[0], dy = q[1] - p[1];
  for (const [u, v] of [[-dx, p[0] - g.x0], [dx, g.x1 - p[0]], [-dy, p[1] - g.y0], [dy, g.y1 - p[1]]]) { if (Math.abs(u) < 1e-12) { if (v < 0) return null; } else if (u < 0) a = Math.max(a, v / u); else b = Math.min(b, v / u); }
  return a < b ? [a, b].map(t => [p[0] + dx * t, p[1] + dy * t]) : null; };
const inside = (g, p) => p[0] >= g.x0 && p[0] <= g.x1 && p[1] >= g.y0 && p[1] <= g.y1;
/** 曲線の外向きの角（度）。x²+y²=e²(3-x)² の左辺−右辺の傾きから出す。PH と重ならないように、右から45°以内には向けない */
const outward = (e, r, th) => { const [x, y] = r.P, sg = r.sg, nx = x + e * e * (D - x), a = Math.atan2(y * sg, nx * sg) / RAD; if (sg < 0) return a; return th <= 180 ? Math.max(a < 0 ? a + 360 : a, 45) : Math.min(a <= 0 ? a + 360 : a, 315); };
function draw(g, s) {
  const { e, th } = s, r = M.point(e, th), f = g.fs, k = g.kx, u = [Math.cos(th * RAD), Math.sin(th * RAD)], sh = M.shape(e), up = th <= 180 ? 1 : -1;
  const at = (R, a) => [R * Math.cos(a), R * Math.sin(a)], put = (p, t, o) => g.text(...p, t, { ...FR, anchor: 'm', ...o });
  g.seg([g.x0, 0], [0, 0], { color: C.light, w: 1.5 }).arrow([0, 0], [g.x1, 0], { color: C.ink, w: 2, head: 9 }).text(g.x1, 0, '始線', { ...FR, bold: false, anchor: 'r', dx: -.2 * f, dy: 1 * f });
  g.vline(D, { color: C.sub, w: 4 }).text(D, g.y1, 'ℓ', { ...FR, anchor: 'l', dx: .4 * f, dy: .9 * f, color: C.sub }).text(D, 0, `${D}`, { ...FR, anchor: 'r', dx: -.35 * f, dy: -up * -.8 * f, color: C.sub });
  if (e > 1 + 1e-9) { const m = Math.sqrt(e * e - 1); [m, -m].forEach(q => g.line([sh.cx, 0], [sh.cx + 1, q], { color: C.gray, w: 2, dash: true })); }
  const curve = (to, o) => M.arcs(e, to).forEach(c => g.param(t => M.point(e, t).P, { from: c.from, to: c.to, n: 500, color: C.main, ...o, ...(c.sg < 0 ? { color: C.accent } : {}) }));
  if (s.w === 'w') curve(360, { w: 5 }); else curve(th, { w: 6 });
  // 偏角 θ。弧の文字は弧のすぐ外、曲線に当たるときは曲線の外
  const ra = 26 * g.u / k, a = th / 2 * RAD;
  if (r.sg <= 0) g.seg([0, 0], [u[0] * 60, u[1] * 60], { color: C.accent, w: 2, dash: true });
  if (th > 0) g.arc([0, 0], ra, 0, th * RAD, { color: C.accent, w: 3 });
  if (th >= 40) { const rc = M.point(e, th / 2).r; let R = ra + .7 * f / k; if (Math.abs(R - rc) < .75 * f / k) R = rc + .8 * f / k; put(at(R, a), 'θ', { color: C.accent }); }
  if (r.sg === 0) g.text(g.x1, g.y0, one(e) ? 'この向きに点はない' : '点はない（漸近線と平行な向き）', { ...FR, anchor: 'r', dy: -.7 * f, color: C.accent });
  else {
    const q = Math.min(1, 200 / r.PF), P = [r.P[0] * q, r.P[1] * q], v = cut(g, [0, 0], P), on = inside(g, r.P);
    g.seg([0, 0], P, { color: PF, w: Math.abs(r.P[1]) * k < 5 ? 12 : 5 });
    if (r.P[1] >= g.y0 && r.P[1] <= g.y1) { g.seg([Math.max(-200, r.P[0]), r.P[1]], r.H, { color: PH, w: 5 });
      if (r.PH * k > 30 && Math.abs(r.P[1]) * k > 24) g.angle(r.H, r.P, [D, 0], { right: true, r: 16, color: PH }); }
    if (v) { const l = Math.hypot(v[1][0] - v[0][0], v[1][1] - v[0][1]) * k, w = [-up * u[1], up * u[0]], m = [(v[0][0] + v[1][0]) / 2, (v[0][1] + v[1][1]) / 2]; // r は、角 θ のない側
      const neg = r.sg < 0, t = neg ? .68 : up > 0 ? .5 : Math.max(.5, (ra * k + .6 * f) / l), room = neg ? Math.abs(v[0][1] + (v[1][1] - v[0][1]) * t) * k > 1.5 * f : t < .8; // |r| は始線の側、P 寄り
      if (l > 2.4 * f && room) g.side(v[0], v[1], neg ? '|r|' : 'r', { at: t, from: neg ? [v[1][0], v[1][1] * 9] : [m[0] - w[0], m[1] - w[1]], color: PF, bold: true }); }
    if (inside(g, r.H) && r.PH > 1e-6) { g.pt(...r.H, { r: 5, color: PH }); const s1 = r.sg > 0 ? 1 : -1; put(r.H, 'H', { color: PH, dx: s1 * .85 * f, dy: Math.abs(r.P[1]) * k < 1.2 * f ? -up * .85 * f : 0 }); }
    if (on) { const b = outward(e, r, th) * RAD, z = 1.2 * f; g.pt(...r.P, { r: 10, color: C.accent }); put(r.P, 'P', { color: C.accent, dx: z * Math.cos(b), dy: -z * Math.sin(b) }); }
    else g.text(g.x1, g.y0, r.sg < 0 ? 'P は反対側の遠く（枠の外）' : 'P は枠の外（遠くにある）', { ...FR, anchor: 'r', dy: -.7 * f, color: C.accent });
  }
  g.pt(0, 0, { r: 7, color: PF }); put([0, 0], 'F', { color: PF, dx: -.78 * f, dy: up * .72 * f });
}
MA.define({
  id: 'mC-polar-conic', subject: 'C', unit: '式と曲線',
  title: '離心率と極方程式',
  lead: '焦点までの距離と準線までの距離の<b>比 $e$</b> だけを変えて、1つの式から何種類の曲線が出るか確かめよう。',
  problem: '極 $\\mathrm{F}$ からの距離が $3$ で、始線と垂直に交わる直線を $\\ell$ とする。$\\mathrm{F},\\ \\ell$ からの距離の比が $e:1$ $(e>0)$ である点 $\\mathrm{P}$ の軌跡の極方程式と種類を求めよ。',
  vary: '離心率 $e$（$0.4$〜$2$）と、$\\mathrm{P}$ の偏角 $\\theta$',
  params: [
    { key: 'e', label: '離心率 $e$', name: 'e', min: .4, max: 2, step: .1, init: .7, marks: [.5, 1, 1.5, 2] },
    { key: 'th', label: '偏角 $\\theta$', name: 'θ', min: 0, max: 360, step: 5, init: 75, marks: [[0, '0'], [90, '90°'], [180, '180°'], [270, '270°'], [360, '360°']], show: v => `${v}^\\circ` },
    { key: 'w', type: 'choice', label: '曲線の見せ方', init: 'w', options: [['w', '全体'], ['t', '0 から θ まで']] }
  ],
  layout: 'row', thumb: { e: .6, th: 75 },
  plots: [
    { ratio: .84, view, draw,
      handles: (s, g) => { const r = M.point(s.e, s.th); return r.sg && inside(g, r.P) ? [{ x: r.P[0], y: r.P[1], name: '点P', move: (x, y, s) => ({ th: M.angleOf(s.e, x, y) }) }] : []; } }
  ],
  table: s => { const r = M.point(s.e, s.th), v = x => { const z = MA.round(x, 6); return `$${Number.isInteger(z) ? num(z) : MA.round(x, 2).toFixed(2)}$`; }, none = !r.sg;
    return { head: ['$\\mathrm{PF}$', '$\\mathrm{PH}$', ''], rows: [[none ? '—' : v(r.PF), none ? '—' : v(r.PH), none ? '点はない' : { calc: 'e', label: '$\\dfrac{\\mathrm{PF}}{\\mathrm{PH}}$', value: `$${num(r.PF / r.PH)}$` }]] }; },
  readout: s => { const r = M.point(s.e, s.th), o = [['極方程式', `$r=\\dfrac{3e}{1+e\\cos\\theta}=\\dfrac{${num(s.e * D)}}{1+${one(s.e) ? '' : num(s.e)}\\cos\\theta}$`, C.main]];
    if (s.e > 1 && !one(s.e)) o.push([`$\\theta=${s.th}^\\circ$ のとき`, r.sg ? `$r=${num(r.r)}$${r.sg < 0 ? '（$\\theta$ と反対の向き）' : ''}` : '分母が $0$', C.accent]);
    return o; },
  cases: s => ({ groups: [{ title: '曲線の種類', items: [{ when: '$0<e<1$', then: '楕円', on: s.e < 1 && !one(s.e) }, { when: '$e=1$', then: '放物線', on: one(s.e) }, { when: '$e>1$', then: '双曲線', on: s.e > 1 && !one(s.e) }] }] }),
  points: [
    '$\\mathrm{PF}=r,\\ \\mathrm{PH}=3-r\\cos\\theta$ を $\\mathrm{PF}=e\\,\\mathrm{PH}$ に代入する。',
    '$\\mathrm F$ と $\\ell$ の距離が $d$ なら $r=\\dfrac{ed}{1+e\\cos\\theta}$。形は $e$ だけで決まる。',
    '$0<e<1$ 楕円、$e=1$ 放物線、$e>1$ 双曲線。',
    '$r<0$ の点は、$\\theta$ と<b>反対の向き</b>に $|r|$ 進んだ所（双曲線のもう一方の枝）。'
  ],
  exercises: [
    { level: '基本', q: '極方程式 $r=\\dfrac{6}{2+\\cos\\theta}$ で表される曲線の離心率と種類を答えよ。また、極を焦点とするとき、準線は極からどれだけ離れているか。', hint: '分母と分子を $2$ で割り、$1+e\\cos\\theta$ の形にする。',
      a: '$r=\\dfrac{3}{1+\\frac12\\cos\\theta}$ なので $e=\\dfrac12$。$0<e<1$ だから楕円。<br>$ed=3$ から $d=6$。準線は極から始線の向きに $6$ 離れた、始線に垂直な直線。' },
    { level: '基本', q: '極方程式 $r=\\dfrac{4}{1+\\cos\\theta}$ を直交座標の方程式で表せ。', hint: '分母をはらうと $r+r\\cos\\theta=4$。$r\\cos\\theta=x$ を使う。',
      a: '$r=4-x$。両辺を2乗して $x^2+y^2=16-8x+x^2$。<br>よって $y^2=-8(x-2)$（$e=1$ の放物線）。' },
    { level: '標準', q: '極方程式 $r=\\dfrac{8}{1+3\\cos\\theta}$ の曲線を直交座標の方程式で表し、漸近線の方程式を求めよ。ただし $r<0$ の点も考える。', hint: '$r=8-3x$ を2乗して、$x$ について平方完成する。',
      a: '$x^2+y^2=(8-3x)^2$ から $8x^2-48x-y^2+64=0$、$8(x-3)^2-y^2=8$。<br>よって双曲線 $(x-3)^2-\\dfrac{y^2}{8}=1$。漸近線は $y=\\pm2\\sqrt2\\,(x-3)$。<br>（$a=1,\\ c=3$ で $\\dfrac ca=3$ となり、離心率 $3$ と合う。）' },
    { level: '標準', q: '極を $\\mathrm F$ とし、始線と反対の向きに $4$ 離れた、始線に垂直な直線を $\\ell$ とする。$\\mathrm F$ からの距離と $\\ell$ からの距離の比が $1:2$ である点 $\\mathrm P$ の軌跡の極方程式を求めよ。また、その曲線の長軸の長さを求めよ。', hint: '準線が左にあるので、$\\mathrm P$ から $\\ell$ までの距離は $4+r\\cos\\theta$（比が $1$ より小さいので、$\\ell$ の左側に点はない）。',
      a: '$r=\\dfrac12(4+r\\cos\\theta)$ から $r=\\dfrac{4}{2-\\cos\\theta}$。<br>$e=\\dfrac12$ の楕円で、長軸は始線の上にある。$\\theta=0$ で $r=4$、$\\theta=\\pi$ で $r=\\dfrac43$ なので、長軸の長さは $4+\\dfrac43=\\dfrac{16}{3}$。' },
    { level: '発展', q: '楕円 $r=\\dfrac{12}{5+3\\cos\\theta}$ の焦点 $\\mathrm F$（極）を通る弦 $\\mathrm{PQ}$ を考える。<br>(1) $\\dfrac{1}{\\mathrm{FP}}+\\dfrac{1}{\\mathrm{FQ}}$ は、弦の向きによらず一定であることを示せ。<br>(2) 弦 $\\mathrm{PQ}$ の長さの最小値と最大値を求めよ。', hint: '$\\mathrm P$ の偏角を $\\theta$ とすると、$\\mathrm Q$ の偏角は $\\theta+\\pi$ で、$\\cos(\\theta+\\pi)=-\\cos\\theta$。',
      a: '(1) $\\dfrac{1}{\\mathrm{FP}}+\\dfrac{1}{\\mathrm{FQ}}=\\dfrac{5+3\\cos\\theta}{12}+\\dfrac{5-3\\cos\\theta}{12}=\\dfrac56$（一定）。<br>(2) $\\mathrm{PQ}=\\dfrac{12}{5+3\\cos\\theta}+\\dfrac{12}{5-3\\cos\\theta}=\\dfrac{120}{25-9\\cos^2\\theta}$。<br>$\\cos\\theta=0$（始線に垂直）のとき最小値 $\\dfrac{24}{5}$、$\\cos\\theta=\\pm1$（長軸）のとき最大値 $\\dfrac{15}{2}$。' }
  ]
});
})();
