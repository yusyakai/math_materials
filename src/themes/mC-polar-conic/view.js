(() => {
const { C, num, clamp } = MA, M = MA.math['mC-polar-conic'], D = M.D, RAD = Math.PI / 180;
const PF = C.max, PH = C.min, one = e => Math.abs(e - 1) < 1e-9, FR = { fixed: true, bold: true };
const rad = deg => { const f = MA.frac(deg / 180); return f === '0' ? '0' : f === '1' ? '\\pi' : f.replace(/^\\frac\{(\d+)\}/, (_, n) => `\\frac{${n === '1' ? '' : n}\\pi}`).replace(/^(\d+)$/, '$1\\pi'); };
/* e ごとの横の表示範囲。間は直線でつなぐ */
const KEY = [[.2, -1.9, 4.1], [.5, -4.1, 4.3], [.7, -8, 4.8], [.8, -11.5, 5], [1, -8.5, 6], [1.3, -7, 10], [1.5, -5.5, 11.5], [2, -5.5, 11]];
const xr = e => { let i = 0; while (i < KEY.length - 2 && e > KEY[i + 1][0]) i++; const [a, p, q] = KEY[i], [b, u, v] = KEY[i + 1], t = clamp((e - a) / (b - a), 0, 1); return [p + (u - p) * t, q + (v - q) * t]; };
/** 線分 p-q の、枠の中に見える部分（見えなければ null） */
const cut = (g, p, q) => { let a = 0, b = 1; const dx = q[0] - p[0], dy = q[1] - p[1];
  for (const [u, v] of [[-dx, p[0] - g.x0], [dx, g.x1 - p[0]], [-dy, p[1] - g.y0], [dy, g.y1 - p[1]]]) { if (Math.abs(u) < 1e-12) { if (v < 0) return null; } else if (u < 0) a = Math.max(a, v / u); else b = Math.min(b, v / u); }
  return a < b ? [a, b].map(t => [p[0] + dx * t, p[1] + dy * t]) : null; };
const inside = (g, p) => p[0] >= g.x0 && p[0] <= g.x1 && p[1] >= g.y0 && p[1] <= g.y1;
function draw(g, s) {
  const { e, th } = s, r = M.point(e, th), f = g.fs, k = g.kx, W = g.x1 - g.x0, u = [Math.cos(th * RAD), Math.sin(th * RAD)], hyp = e > 1 + 1e-9, sh = M.shape(e);
  const st = W > 9 ? 2 : 1; g.grid({ step: [st, st] });
  g.seg([g.x0, 0], [0, 0], { color: C.light, w: 1.5 }).arrow([0, 0], [g.x1, 0], { color: C.ink, w: 2, head: 9 }).text(g.x1, 0, '始線', { ...FR, bold: false, anchor: 'r', dx: -.2 * f, dy: -.85 * f });
  g.vline(D, { color: C.sub, w: 4 }).text(D, g.y1, '準線 ℓ', { ...FR, anchor: 'l', dx: .4 * f, dy: .9 * f, color: C.sub }).text(D, 0, `d=${D}`, { ...FR, anchor: 'l', dx: .35 * f, dy: .95 * f, color: C.sub, size: .9 });
  g.text(g.x0, g.y0, `方眼 1目盛 ${st}`, { fixed: true, anchor: 'l', dx: .1 * f, dy: -.7 * f, color: C.gray, size: .85 });
  if (hyp) { const m = Math.sqrt(e * e - 1); [m, -m].forEach(q => g.line([sh.cx, 0], [sh.cx + 1, q], { color: C.gray, w: 2, dash: true })); }
  const curve = (to, o) => M.arcs(e, to).forEach(c => g.param(t => M.point(e, t).P, { from: c.from, to: c.to, n: 500, color: C.main, ...o, ...(c.sg < 0 ? { color: C.accent } : {}) }));
  if (s.w === 'w') curve(360, { w: 5 }); else { curve(360, { w: 1.5, op: .28 }); curve(th, { w: 6 }); }
  // 偏角 θ の向き
  const far = 60, ra = 34 * g.u / k;
  g.seg([0, 0], [u[0] * far, u[1] * far], { color: C.accent, w: 2, dash: true });
  if (th > 0) { g.arc([0, 0], ra, 0, th * RAD, { color: C.accent, w: 3 }); const a = th / 2 * RAD; g.text((ra + .75 * f / k) * Math.cos(a), (ra + .75 * f / k) * Math.sin(a), 'θ', { ...FR, anchor: 'm', color: C.accent }); }
  if (r.sg === 0) {
    g.text(g.x1, g.y0, one(e) ? 'この向きに点はない' : '点はない（漸近線と平行な向き）', { ...FR, anchor: 'r', dy: -.7 * f, color: C.accent });
  } else {
    const q = Math.min(1, 200 / r.PF), P = [r.P[0] * q, r.P[1] * q], a = cut(g, [0, 0], P), on = inside(g, r.P);
    g.seg([0, 0], P, { color: PF, w: Math.abs(r.P[1]) * k < 5 ? 12 : 5 });
    if (r.P[1] >= g.y0 && r.P[1] <= g.y1) { g.seg([Math.max(-200, r.P[0]), r.P[1]], r.H, { color: PH, w: 5 });
      const b = cut(g, r.P, r.H); if (b && r.PH * k > 40) { const m = [(b[0][0] + b[1][0]) / 2, b[0][1]], up = r.P[1] >= 0 ? 1 : -1; g.text(...m, `PH=${num(r.PH)}`, { bold: true, color: PH, dir: up > 0 ? 'n' : 's' }); }
      if (r.PH * k > 30 && Math.abs(r.P[1]) * k > 24) g.angle(r.H, r.P, [D, 0], { right: true, r: 16, color: PH }); }
    if (a && Math.hypot(a[1][0] - a[0][0], a[1][1] - a[0][1]) * k > 40) { const m = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2]; g.text(...m, `PF=${num(r.PF)}`, { bold: true, color: PF, dir: Math.abs(m[1]) * k < 6 ? 's' : m[0] >= 0 === m[1] >= 0 ? 'nw' : 'ne' }); }
    if (inside(g, r.H) && r.PH > 1e-6) g.pt(...r.H, { r: 5, color: PH, label: 'H', bold: true, dir: 'e' });
    if (on) g.pt(...r.P, { r: 10, color: C.accent, label: 'P', bold: true, dir: r.sg < 0 ? 'e' : Math.abs(r.P[1]) < 1e-6 ? 'n' : u[0] > -.5 ? 'w' : r.P[1] > 0 ? 'n' : 's' });
    if (!on) g.text(g.x1, g.y0, r.sg < 0 ? 'r<0：P は反対側の遠く（枠の外）' : 'P は枠の外（遠くにある）', { ...FR, anchor: 'r', dy: -.7 * f, color: C.accent });
    else if (r.sg < 0) g.text(g.x1, g.y0, 'r<0：θ の向きと反対側に P をとる', { ...FR, anchor: 'r', dy: -.7 * f, color: C.accent });
  }
  g.pt(0, 0, { r: 7, color: PF, label: 'F', bold: true, dir: 'sw' });
}
const Y = 12;
function graph(g, s) {
  const { e, th } = s, r = M.point(e, th), T = [[90, '\\frac{π}{2}'], [180, 'π'], [270, '\\frac{3π}{2}'], [360, '2π']];
  g.grid({ step: [90, 4] }).axes({ x: 'θ', y: 'r', xticks: T, yticks: [[-8, '-8'], [-4, '-4'], [4, '4'], [8, '8']] });
  M.gaps(e).forEach(a => g.vline(a, { color: C.gray, dash: true, w: 2 }));
  M.arcs(e, 360, 60).forEach(c => g.param(t => [t, M.point(e, t).r], { from: c.from, to: c.to, n: 700, w: 4.5, color: c.sg < 0 ? C.accent : C.main }));
  if (r.sg && Math.abs(r.r) <= Y) g.seg([th, 0], [th, r.r], { color: PF, w: 4 }).pt(th, r.r, { r: 8, color: C.accent, bold: true, label: `r=${num(r.r)}`, dir: r.r > 0 ? 'n' : 's' });
  else { g.vline(th, { color: C.accent, dash: true, w: 2 }).pt(th, 0, { r: 6, color: C.accent }); }
}
MA.define({
  id: 'mC-polar-conic', subject: 'C', unit: '式と曲線',
  title: '離心率と極方程式',
  lead: '焦点までの距離と準線までの距離の<b>比 $e$</b> だけを変えて、1つの式から何種類の曲線が出るか確かめよう。',
  params: [
    { key: 'e', label: '離心率 $e$', name: 'e', min: .2, max: 2, step: .1, init: .6, marks: [.2, .5, 1, 1.5, 2] },
    { key: 'th', label: '偏角 $\\theta$', name: 'θ', min: 0, max: 360, step: 5, init: 75, marks: [[0, '0'], [90, '90°'], [180, '180°'], [270, '270°'], [360, '360°']], show: v => `${v}^\\circ` },
    { key: 'w', type: 'choice', label: '曲線の見せ方', init: 'w', options: [['w', '全体'], ['t', '0 から θ まで']] },
    { key: 'g', type: 'toggle', label: '$r$ と $\\theta$ のグラフも見る', init: false }
  ],
  layout: 'row', thumb: { e: .6, th: 75 },
  plots: [
    { ratio: .92, view: s => { const x = xr(s.e), h = (x[1] - x[0]) * .36; return { x, y: [-h, h], equal: true }; }, draw,
      handles: (s, g) => { const r = M.point(s.e, s.th); return r.sg && inside(g, r.P) ? [{ x: r.P[0], y: r.P[1], name: '点P', move: (x, y, s) => ({ th: M.angleOf(s.e, x, y) }) }] : []; } },
    { ratio: .62, when: s => s.g, title: '横軸 $\\theta$、縦軸 $r$', view: { x: [-22, 385], y: [-Y, Y] }, draw: graph }
  ],
  formula: s => `$r=\\dfrac{3e}{1+e\\cos\\theta}=\\dfrac{${num(s.e * D)}}{1+${one(s.e) ? '' : num(s.e)}\\cos\\theta}$`,
  readout: s => { const r = M.point(s.e, s.th), no = '点なし', d = r.sg ? num(r.den, Math.abs(r.den) < .01 ? 4 : 2) : '0'; return [
    ['$1+e\\cos\\theta$', `$${d}${r.sg > 0 ? '>0' : r.sg ? '<0' : ''}$（$\\theta=${rad(s.th)}$）`, C.accent],
    ['$r$', r.sg ? `$${num(r.r)}$${r.sg < 0 ? '（$\\theta$ と反対向き）' : ''}` : 'なし（分母が $0$）', C.accent],
    ['$\\mathrm{PF}$', r.sg ? `$${num(r.PF)}$` : no, PF], ['$\\mathrm{PH}$', r.sg ? `$${num(r.PH)}$` : no, PH],
    ['$\\mathrm{PF}\\div\\mathrm{PH}$', r.sg ? `$${num(r.PF / r.PH)}$` : no, C.gold]]; },
  cases: s => [{ when: '$0<e<1$', then: '楕円', on: s.e < 1 && !one(s.e) }, { when: '$e=1$', then: '放物線', on: one(s.e) }, { when: '$e>1$', then: '双曲線', on: s.e > 1 && !one(s.e) }],
  questions: [
    { q: '$e$ を $0.5$ から少しずつ大きくしていく。閉じていた曲線が開くのは $e$ がいくつのときだろう。「結果をかくす」を押して予想しよう。$\\mathrm F$ の真左（$\\theta=180^\\circ$ の向き）で、$\\mathrm{PF}$ と $\\mathrm{PH}$ の長さを比べて理由も考えよう。', set: { e: .5, th: 180, w: 'w', g: false },
      a: '$e=1$ のとき。$\\mathrm F$ から真左に進んだ点では $\\mathrm{PH}=\\mathrm{PF}+3$ なので、$\\mathrm{PF}$ はいつも $\\mathrm{PH}$ より短く、比は $1$ より小さい。$e<1$ なら比が $e$ になる点が真左にあり、曲線は閉じる。$e$ が $1$ に近いほどその点は遠ざかり、$e=1$ では真左に点がなくなって曲線が開く。', show: { e: 1, th: 170, w: 'w', g: false } },
    { q: '$e=2$ のとき、$\\theta=180^\\circ$ とすると $r$ は負になる。点 $\\mathrm P$ はどこにあるだろう。$\\mathrm{PF}:\\mathrm{PH}=2:1$ になっていることも確かめよう。', set: { e: 2, th: 60, w: 'w', g: false },
      a: '$r=\\dfrac{6}{1-2}=-6$。$180^\\circ$ の向き（左）と反対の<b>右へ $6$</b> 進んだ点で、準線の向こう側にある、もう一方の枝の頂点になる。$\\mathrm{PF}=6$、準線までは $\\mathrm{PH}=6-3=3$ なので、比は $2:1$。', show: { e: 2, th: 180, w: 'w', g: false } },
    { q: '$e=2$ で $\\theta$ を $0^\\circ$ から大きくしていくと、点 $\\mathrm P$ は一度消えて、別の枝に現れる。消える向きは、図のどの線と関係があるだろう。', set: { e: 2, th: 90, w: 't', g: false },
      a: '<b>漸近線と平行</b>な向き。$1+2\\cos\\theta=0$ から $\\theta=120^\\circ,\\ 240^\\circ$ で、傾きは $\\tan120^\\circ=-\\sqrt3$、$\\tan240^\\circ=\\sqrt3$。$\\theta$ が $120^\\circ$ に近づくと $r$ は限りなく大きくなり、$120^\\circ$ をこえると符号が変わって、反対側の遠くから戻ってくる。', show: { e: 2, th: 120, w: 'w', g: true } },
    { q: '$e$ を $0$ に近づけると、曲線の形と大きさはどう変わるだろう。大きさを変えずに形だけ近づけたいとき、準線をどう動かせばよいだろう。（図の目盛の幅も見よう）', set: { e: .5, th: 90, w: 'w', g: false },
      a: '形は<b>円に近づく</b>が、準線の位置が同じままなら大きさは $0$ に近づいていく。$\\theta=90^\\circ$ での $r$ は $ed$ なので、大きさを保つには $ed$ が一定になるように<b>準線を遠ざける</b>。$ed=R$ のまま $e\\to0$ とすると $r=\\dfrac{R}{1+e\\cos\\theta}\\to R$ で、半径 $R$ の円に近づく。', show: { e: .2, th: 90, w: 'w', g: false } }
  ],
  explain: `<h3>1つの約束から、1つの式</h3>
<p>焦点 $\\mathrm F$ を極、$\\mathrm F$ から準線 $\\ell$ に向かう向きを始線とし、$\\mathrm F$ と $\\ell$ の距離を $d$ とする（図では $d=3$）。$\\mathrm P(r,\\ \\theta)$ が $\\ell$ の $\\mathrm F$ 側にあるとき</p>
<p>$\\mathrm{PF}=r,\\quad \\mathrm{PH}=d-r\\cos\\theta$</p>
<p>$\\mathrm{PF}=e\\,\\mathrm{PH}$ に代入すると $r=e(d-r\\cos\\theta)$。$r$ について解いて</p>
<p>$r=\\dfrac{ed}{1+e\\cos\\theta}$</p>
<h3>$e$ で曲線の種類が決まる</h3>
<table><tr><th>離心率</th><th>分母 $1+e\\cos\\theta$</th><th>曲線</th></tr>
<tr><td>$0<e<1$</td><td>いつも正</td><td>楕円（1周して閉じる）</td></tr>
<tr><td>$e=1$</td><td>$\\theta=\\pi$ だけで $0$</td><td>放物線</td></tr>
<tr><td>$e>1$</td><td>正・$0$・負のすべてになる</td><td>双曲線（正の枝と負の枝）</td></tr></table>
<p>$d$ を変えても曲線は拡大・縮小されるだけで、<b>形は $e$ だけ</b>で決まる。</p>
<h3>$r<0$ の点も同じ約束を守る</h3>
<p>$r<0$ の点は、$\\theta$ と反対の向きに $|r|$ だけ進んだ所にとる。このとき $\\mathrm{PF}=-r$ で、点は準線の向こう側にあるので $\\mathrm{PH}=r\\cos\\theta-d$。どちらも符号が変わるだけなので、同じ式で表される。</p>
<h3>つまずきやすい所</h3>
<ul><li>準線が始線と<b>反対側</b>にあるときは $\\mathrm{PH}=d+r\\cos\\theta$ となり、$r=\\dfrac{ed}{1-e\\cos\\theta}$。符号は暗記せず、図で $\\mathrm{PH}$ を書いて決める。</li>
<li>$\\dfrac{6}{2+\\cos\\theta}$ のような式は、分母の定数を <b>$1$ に直してから</b> $e$ を読む。</li>
<li>直交座標に直すときは $r=e(d-x)$ の形にしてから両辺を2乗し、$r^2=x^2+y^2$ を使う。</li></ul>`,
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
