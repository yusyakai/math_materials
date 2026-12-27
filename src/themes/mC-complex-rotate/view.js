(() => {
const { C, num } = MA, M = MA.math['mC-complex-rotate'], DEG = '^\\circ', O = [0, 0], ONE = [1, 0], rad = d => d * Math.PI / 180;
const S = s => M.act(s.mode, [s.x, s.y], s.mode === 'div' ? s.q : s.r, s.th), T = s => M.about([s.p, s.v], [s.x, s.y], s.th);
const cx = ([a, b]) => { const x = num(a), y = num(Math.abs(b)), im = y === '0' ? '' : (y === '1' ? '' : y) + 'i'; return !im ? x : (x === '0' ? (b < 0 ? '-' : '') : x + (b < 0 ? '-' : '+')) + im; };
const par = z => { const t = cx(z); return /.[+-]/.test(t) || t[0] === '-' ? `(${t})` : t; };
const ok = (...v) => v.every(x => Math.abs(x - MA.round(x, 2)) < 1e-9), eq = (...v) => ok(...v) ? '=' : '\\fallingdotseq ';
const ang = d => num(d, 1) + DEG, pang = d => d < 0 ? `(${ang(d)})` : ang(d);
const trig = th => { const a = pang(th); return `\\cos${a}+i\\sin${a}`; };
const len = z => { const N = Math.round(4 * (z[0] ** 2 + z[1] ** 2)); return N % 4 ? `\\frac{${MA.sqrtTex(N)}}{2}` : MA.sqrtTex(N / 4); };
const OUT = { mul: 'zw', div: 'z\\div w' };
/** 点をまとめて打つ。同じ位置に重なった点は「z=1」のように1つの文字にする */
const dots = (g, list) => { const gs = []; for (const q of list) { const h = gs.find(e => M.same(e.p, q.p)); if (h) { h.label += '=' + q.label; if ((q.r || 7) > h.r) { h.r = q.r; h.color = q.color; } } else gs.push({ r: 7, ...q }); } gs.forEach(q => q.below && !q.label.includes('=') ? (g.pt(q.p[0], q.p[1], { color: q.color, r: q.r }), g.text(q.p[0], q.p[1], q.label, { fixed: true, dy: q.below * g.fs * 1.15, color: q.color, bold: true })) : g.pt(q.p[0], q.p[1], { label: q.label, color: q.color, r: q.r, bold: true, dir: q.dir, size: q.size || 1.12 })); };
const away = z => { const d = Math.atan2(z[1], z[0]) * 4 / Math.PI; return ['e', 'ne', 'n', 'nw', 'w', 'sw', 's', 'se'][(Math.round(d) + 8) % 8]; };
/** 中心 c、半径 R の回転の弧。先に矢じり */
const spin = (g, c, R, from, turn, o = {}) => { if (!turn || R < 1e-6) return; const a = rad(from), b = rad(from + turn), P = t => [c[0] + R * Math.cos(t), c[1] + R * Math.sin(t)], w = o.w || 2.6, px = Math.min(6 * w * g.u, Math.abs(b - a) * R * g.kx * .9), e = b - Math.sign(turn) * px / g.kx / R;
  g.arc(c, R, a, e, { color: C.accent, ...o, w }); g.arrow(P(e), P(b), { color: C.accent, w, head: 5.2 }); };
const mark = (g, c, R, from, turn, label) => { if (!turn || R < 1e-6) return; const m = rad(from + turn / 2), d = [Math.cos(m), Math.sin(m)]; spin(g, c, R, from, turn); g.text(c[0] + R * d[0], c[1] + R * d[1], label, { color: C.accent, bold: true, dir: away(d) }); };
const base = g => { const l = [-4, -2, 2, 4]; g.grid({ step: [1, 1] }).axes({ xticks: l.map(v => [v, num(v)]), yticks: l.map(v => [v, `${num(v)}i`]) }); };

function drawMul(g, s) {
  const o = S(s), { z, w, out } = o, dv = s.mode === 'div', a = dv ? w : ONE, b = dv ? ONE : w, az = M.arg(z), name = dv ? '\\frac{z}{w}' : 'zw', L = M.abs(z);
  base(g); g.circle(O, 1, { color: C.gray, w: 1.4, dash: true });
  if (!o.zero) g.circle(O, L, { color: C.gray, w: 1.4, dash: true });
  const tri = (p, q, big) => { g.poly([O, p, q], { fill: C.sub, fop: big ? .16 : .3, color: 'none' }); g.seg(p, q, { color: C.sub, w: big ? 3.4 : 2.6, dash: true }); g.seg(O, q, { color: C.max, w: big ? 5.5 : 3.6 }); g.seg(O, p, { color: C.main, w: big ? 5.5 : 3.6 }); };
  if (!o.zero) tri(z, out, true); tri(a, b, false);
  const t = dv ? '-θ' : 'θ'; mark(g, O, .42 * M.abs(a), M.arg(a), o.turn, t);
  if (!o.zero) { if (L > 1.05 || L < .95) mark(g, O, .42 * L, az, o.turn, t); if (Math.abs(o.k - 1) > 1e-9 && o.turn) { spin(g, O, L, az, o.turn, { w: 2 }); g.pt(o.rot[0], o.rot[1], { open: true, color: C.accent, r: 6 }); } }
  if (o.zero) { g.pt(0, 0, { color: C.main, r: 10 }); g.text(0, 0, dv ? 'z÷w=z=0' : 'zw=z=0', { fixed: true, anchor: 'r', dx: -g.fs * .8, dy: -g.fs * 1.1, color: C.main, bold: true, size: 1.12 }); }
  dots(g, [...(o.zero ? [] : [{ p: z, label: 'z', color: C.main, r: 10, dir: away(z) }, { p: out, label: name, color: C.max, r: 10, dir: away(out) }]), { p: ONE, label: '1', color: dv ? C.max : C.main, r: 6.5, below: w[1] < 0 ? -1 : 1 }, { p: w, label: 'w', color: dv ? C.main : C.max, r: 6.5, dir: away(w) }]);
}
function drawAbout(g, s) {
  const o = T(s), { a, b, d, e, out } = o, k = +s.st, A = v => M.arg(v), L = M.abs(d);
  base(g); const li = [];
  const move = (p, q) => g.arrow(p, q, { color: C.gold, w: 2.4, head: 5.5 }), bar = (p, q, c, on) => g.seg(p, q, { color: c, w: on ? 6 : 3.4, op: on ? 1 : .4 });
  bar(a, b, C.main, k === 0 || k === 3); li.push({ p: a, label: 'α', color: C.gold, r: 9, dir: 'sw' }, { p: b, label: 'z', color: C.main, r: 10, dir: away(M.sub(b, a)) });
  if (o.fixed) { dots(g, k === 3 ? [...li, { p: out, label: "z'", color: C.max, r: 10 }] : li); return; }
  if (k === 1 || k === 2) { bar(O, d, C.main, k === 1 || k === 2); if (!M.zero(a)) { li.push({ p: d, label: 'z-α', color: C.main, r: 7, size: k === 3 ? .85 : 1, dir: away(d) }); if (k === 1) { move(a, O); move(b, d); } } }
  if (k >= 2) { bar(O, e, C.max, k === 2); if (k === 2 || !M.zero(a)) li.push({ p: e, label: '(z-α)w', color: C.max, r: 7, size: k === 3 ? .85 : 1, dir: away(e) }); if (k === 2) { spin(g, O, L, A(d), s.th, { w: 2, op: .6 }); mark(g, O, .42 * L, A(d), s.th, 'θ'); } }
  if (k === 3) { bar(a, out, C.max, true); if (!M.zero(a)) { move(O, a); move(e, out); } spin(g, a, L, A(d), s.th, { w: 2 }); mark(g, a, .42 * L, A(d), s.th, 'θ'); li.push({ p: out, label: "z'", color: C.max, r: 10, dir: away(M.sub(out, a)) }); }
  if (k === 0) g.circle(a, L, { color: C.gray, w: 1.6, dash: true });
  dots(g, li);
}
const isA = s => s.mode === 'ctr', half = v => MA.clamp(MA.round(v * 2, 0) / 2, -2, 2);
MA.define({
  id: 'mC-complex-rotate', subject: 'C', unit: '複素数平面',
  title: '複素数の積と回転',
  lead: '点 $z$ を動かしながら、小さい三角形 $0,1,w$ と大きい三角形 $0,z,zw$ を見くらべよう。<b>変わらないもの</b>は何だろう。',
  params: [
    { key: 'mode', type: 'choice', label: '計算', init: 'mul', options: [['mul', '$w$ をかける'], ['div', '$w$ でわる'], ['ctr', '$\\alpha$ 中心の回転']], onset: (v, s) => v !== 'ctr' && s.tab === 'a' ? { tab: 'w' } : v === 'div' ? { q: MA.clamp(s.r, .75, 2) } : v === 'mul' && s.mode === 'div' ? { r: MA.clamp(s.q, .5, 1.5) } : {} },
    { key: 'st', type: 'choice', label: '手順', init: 3, options: [[0, 'はじめ'], [1, '①'], [2, '②'], [3, '③']], when: isA },
    { key: 'tab', type: 'choice', label: '動かすもの', init: 'w', options: [['w', '$w$'], ['z', '点 $z$'], ['a', '中心 $\\alpha$']], onset: v => v === 'a' ? { mode: 'ctr' } : {} },
    { key: 'th', label: '$\\theta$', name: 'θ', min: -180, max: 180, step: 15, init: 45, marks: [-90, 0, 90, 180], show: v => v + DEG, when: s => s.tab === 'w' },
    { key: 'r', label: '$r=|w|$', name: 'r', min: .5, max: 1.5, step: .05, init: 1.5, marks: [1], when: s => s.tab === 'w' && s.mode === 'mul' },
    { key: 'q', label: '$r=|w|$', name: 'r', min: .75, max: 2, step: .05, init: 1.5, marks: [1], when: s => s.tab === 'w' && s.mode === 'div' },
    { key: 'x', label: '$z$ の実部', name: '実部', min: -2, max: 2, step: .5, init: 1, marks: [0], when: s => s.tab === 'z' },
    { key: 'y', label: '$z$ の虚部', name: '虚部', min: -2, max: 2, step: .5, init: 2, marks: [0], when: s => s.tab === 'z' },
    { key: 'p', label: '中心 $\\alpha$ の実部', name: 'αの実部', min: -1, max: 1, step: .5, init: -1, marks: [0], when: s => s.tab === 'a' },
    { key: 'v', label: '中心 $\\alpha$ の虚部', name: 'αの虚部', min: -1, max: 1, step: .5, init: .5, marks: [0], when: s => s.tab === 'a' }
  ],
  normalize: s => s.tab === 'a' && !isA(s) ? { tab: 'w' } : {},
  plots: [{ ratio: .98, view: s => { const R = isA(s) ? 5.95 : 4.45; return { x: [-R, R], y: [-R, R], equal: true, pad: [8, 8, 8, 8] }; },
    draw: (g, s) => isA(s) ? drawAbout(g, s) : drawMul(g, s),
    handles: s => [...(isA(s) ? [{ x: s.p, y: s.v, name: '中心α', move: (x, y) => ({ p: MA.clamp(half(x), -1, 1), v: MA.clamp(half(y), -1, 1) }) }] : []), { x: s.x, y: s.y, name: '点z', move: (x, y) => ({ x: half(x), y: half(y) }) }] }],
  formula: s => { if (isA(s)) return `$z'=(z-\\alpha)w+\\alpha$`; const r = s.mode === 'div' ? s.q : s.r, k = num(r) === '1' ? '' : num(r); return `$w=${k ? `${k}(${trig(s.th)})` : trig(s.th)}$`; },
  readout: s => {
    if (isA(s)) { const o = T(s); return [['中心と点', `$\\alpha=${cx(o.a)},\\ \\ z=${cx(o.b)}$${o.fixed ? '（中心は動かない）' : ''}`, C.gold], ['$w$', `$${trig(s.th)}${eq(...o.w)}${cx(o.w)}$`], ['移った点', s.st === 3 ? `$z'${eq(...o.out)}${cx(o.out)}$` : '③で表示', C.max]]; }
    const o = S(s), dv = s.mode === 'div', r = dv ? s.q : s.r, n = OUT[s.mode], A = M.arg(o.z), R = M.abs(o.out), sum = (A ?? 0) + o.turn, nm = M.norm(sum), N = dv ? '\\left|\\dfrac{z}{w}\\right|' : '|zw|';
    return [['$z$ と $w$', `$z=${cx(o.z)},\\ \\ w${eq(...o.w)}${cx(o.w)}$`], [dv ? '商' : '積', `$${n}${eq(...o.out)}${cx(o.out)}$`, C.max],
      ['大きさ', o.zero ? `$${dv ? '' : '|zw|='}0$（$z=0$ は何倍しても $0$）` : `$${len(o.z)}${dv ? '\\div' : '\\times'}${num(r)}${eq(R)}${num(R)}$`, C.main],
      ['偏角', o.zero ? '決まらない（$z=0$ には向きがない）' : `$${ang(A)}${dv ? '-' : '+'}${pang(s.th)}=${ang(sum)}$${Math.abs(nm - sum) > .01 ? `（$${ang(nm)}$）` : ''}`, C.accent]];
  },
  cases: s => {
    if (isA(s)) { const o = T(s), v = z => `${eq(...z)}${cx(z)}`; return { groups: [{ title: '手順（いま見ている段階）', items: [['はじめ', `$z=${cx(o.b)}$`], ['① $\\alpha$ を原点へ', `$z-\\alpha=${cx(o.d)}$`], ['② 原点で回す', `$(z-\\alpha)w${v(o.e)}$`], ['③ もどす', `$+\\alpha$ して $${v(o.out).replace(/^=/, '')}$`]].map(([when, then], i) => ({ when, then, on: s.st === i })) }] }; }
    const dv = s.mode === 'div', k = M.kind(S(s).w), T4 = dv ? ['動かない', '$-90^\\circ$ 回転', '$180^\\circ$ 回転', '$90^\\circ$ 回転', '$-\\theta$ 回転して $\\frac1r$ 倍'] : ['動かない', '$90^\\circ$ 回転', '$180^\\circ$ 回転', '$-90^\\circ$ 回転', '$\\theta$ 回転して $r$ 倍'];
    return { groups: [{ title: `$w$ ${dv ? 'でわる' : 'をかける'}と`, items: ['$w=1$', '$w=i$', '$w=-1$', '$w=-i$', 'そのほか'].map((when, i) => ({ when, then: T4[i], on: i === k })) }] };
  },
  questions: [
    { q: '$w$ は変えずに、$z$ だけをいろいろな所へ動かす。大きい三角形の「大きさ」「向き」「形」のうち、変わらないものはどれだろう。動かす前に予想し、理由も考えよう。', set: { x: 1, y: 2, th: 45, r: 1.5 },
      a: '変わらないのは<b>形</b>。どこに $z$ を置いても、原点での角は $\\theta$、それをはさむ2辺（青とオレンジ）の比は $1:r$ のままなので、小さい三角形 $0,1,w$ と<b>相似</b>。$0,1,w$ のすべてに $z$ をかけると $0,z,zw$ になるから、「$1$ から $w$ への変化」と同じ変化が「$z$ から $zw$」に起こる。', show: { x: -2, y: 1, th: 45, r: 1.5 } },
    { q: '$z=2+i$ に $i$ をかけた点はどこか。「結果をかくす」を押し、計算の前に図の上で指さそう。もう一度 $i$ をかけた点はどこだろう。', set: { x: 2, y: 1, th: 0, r: 1 },
      a: '$1$ から $i$ への変化は $90^\\circ$ 回転だけ。だから $iz=-1+2i$。もう一度回すと合わせて $180^\\circ$ で、$-2-i=-z$。「$i^2=-1$」は「$90^\\circ$ 回転を2回すると $180^\\circ$ 回転」と読める。', show: { x: 2, y: 1, th: 90, r: 1 } },
    { q: '「$w$ でわる」に切りかえると、青い辺とオレンジの辺の組が入れかわる。小さい三角形では、どの点からどの点への変化を $z$ にまねさせているのだろう。', set: { mode: 'div', x: 1, y: 2, th: 45, q: 1.5 },
      a: '「$w$ から $1$ への変化」。$w$ を $w$ でわると $1$ になるので、同じ変化で $z$ は $\\dfrac zw$ へ移る。$w$ を $1$ にもどす動きだから、$-\\theta$ 回転して $\\dfrac1r$ 倍。かけ算の逆の動きになっている。', show: { mode: 'div', x: 1, y: 2, th: 90, q: 1.5 } },
    { q: '点 $z$ を、原点ではなく点 $\\alpha$ のまわりに回したい。$z w$ と計算してはいけないのはなぜだろう。どんな準備をすればよいか。「結果をかくす」を押して考えよう。', set: { mode: 'ctr', st: 0, th: 90, x: 1, y: 2, p: -1, v: .5 },
      a: '$w$ をかける回転は、いつでも<b>原点</b>が中心だから。そこで、① 全体を $-\\alpha$ だけずらして中心を原点に重ね、② $w$ をかけて回し、③ $+\\alpha$ でもとの場所にもどす。式にすると $z\'=(z-\\alpha)w+\\alpha$。手順を①②③と進めて確かめよう。', show: { mode: 'ctr', st: 1, th: 90, x: 1, y: 2, p: -1, v: .5 } }
  ],
  explain: `<h3>かけ算は「大きさは積、偏角は和」</h3><p>$z=|z|(\\cos\\varphi+i\\sin\\varphi)$ に $w=r(\\cos\\theta+i\\sin\\theta)$ をかけると、かっこの積は加法定理でまとまる。</p>
<p>$(\\cos\\varphi\\cos\\theta-\\sin\\varphi\\sin\\theta)+i(\\sin\\varphi\\cos\\theta+\\cos\\varphi\\sin\\theta)$<br>$=\\cos(\\varphi+\\theta)+i\\sin(\\varphi+\\theta)$</p>
<p>よって $zw$ は、点 $z$ を原点のまわりに $\\theta$ 回転し、原点からの距離を $r$ 倍した点。図のピンクの弧が回転、白丸からオレンジの点までが拡大・縮小にあたる。</p>
<h3>わり算と、特別な $w$</h3>
<table><tr><th>計算</th><th>点 $z$ の動き</th></tr><tr><td>$zw$</td><td>$\\theta$ 回転、$r$ 倍</td></tr><tr><td>$\\dfrac zw$</td><td>$-\\theta$ 回転、$\\dfrac1r$ 倍</td></tr><tr><td>$iz$</td><td>$90^\\circ$ 回転</td></tr><tr><td>$-z$</td><td>$180^\\circ$ 回転（原点について対称）</td></tr></table>
<h3>点 $\\alpha$ を中心とする回転</h3><p>「原点へ運ぶ → 回す → もどす」で $z'=(z-\\alpha)w+\\alpha$。$z'-\\alpha=(z-\\alpha)w$ と書けば、「$\\alpha$ から見た $z$」に $w$ をかけた式と読める。</p>
<h3>つまずきやすい所</h3><ul><li><b>たし算は平行移動、かけ算は回転と拡大</b>。$z+w$ と $zw$ の動きを混同しない。</li><li>$1+i$ をかけると回転だけでは終わらない。$|1+i|=\\sqrt2$ なので、$45^\\circ$ 回転して $\\sqrt2$ 倍になる。回転だけにしたいときは大きさ $1$ の複素数をかける。</li><li>$z=0$ の偏角は決まらない。$0$ は何をかけても原点のまま動かない。</li><li>偏角は $360^\\circ$ の整数倍だけちがっても同じ向き。結果の欄のかっこの中は、同じ向きを $-180^\\circ$ より大きく $180^\\circ$ 以下で表した値。</li></ul>`,
  exercises: [
    { level: '基本', q: '点 $3+i$ を、原点を中心に $90^\\circ$ 回転した点と、$-90^\\circ$ 回転した点を表す複素数を求めよ。', hint: 'かける数は $i$ と $-i$。',
      a: '$90^\\circ$ 回転は $i$ をかけて $i(3+i)=3i+i^2=-1+3i$。<br>$-90^\\circ$ 回転は $-i$ をかけて $-i(3+i)=1-3i$。' },
    { level: '基本', q: '点 $2+6i$ を、原点を中心に $60^\\circ$ 回転し、原点からの距離を $\\dfrac12$ 倍した点を表す複素数を求めよ。', hint: '$w=\\dfrac12(\\cos60^\\circ+i\\sin60^\\circ)$ を $a+bi$ の形にしてかける。',
      a: '$w=\\dfrac{1+\\sqrt3\\,i}{4}$。<br>$(2+6i)\\cdot\\dfrac{1+\\sqrt3\\,i}{4}=\\dfrac{(2-6\\sqrt3)+(6+2\\sqrt3)i}{4}=\\dfrac{1-3\\sqrt3}{2}+\\dfrac{3+\\sqrt3}{2}i$' },
    { level: '標準', q: '$z=\\sqrt3+i$ に複素数 $w$ をかけると $-2+2\\sqrt3\\,i$ になった。$w$ を求め、点 $z$ がどのように移ったかを説明せよ。', hint: '2つの点の大きさと偏角をくらべる。',
      a: '$z$ は大きさ $2$、偏角 $30^\\circ$。$-2+2\\sqrt3\\,i$ は大きさ $4$、偏角 $120^\\circ$。<br>$w$ の大きさは $4\\div2=2$、偏角は $120^\\circ-30^\\circ=90^\\circ$ なので $w=2i$。<br>原点のまわりに $90^\\circ$ 回転し、原点からの距離を $2$ 倍した。' },
    { level: '標準', q: '点 $4+4i$ を、点 $1+2i$ を中心に $90^\\circ$ 回転した点を表す複素数を求めよ。', hint: '中心をひいてから $i$ をかけ、中心をたす。',
      a: '① $(4+4i)-(1+2i)=3+2i$<br>② $i(3+2i)=-2+3i$<br>③ $(-2+3i)+(1+2i)=-1+5i$' },
    { level: '発展', q: '3点 $\\mathrm{A}(1+i)$、$\\mathrm{B}(5+3i)$、$\\mathrm{C}(\\gamma)$ を頂点とする三角形が正三角形になるとき、$\\gamma$ をすべて求めよ。', hint: '$\\mathrm{B}$ を $\\mathrm{A}$ のまわりに何度回転すると $\\mathrm{C}$ に重なるか。向きは2通りある。',
      a: '$\\mathrm{C}$ は $\\mathrm{B}$ を $\\mathrm{A}$ のまわりに $60^\\circ$ または $-60^\\circ$ 回転した点。<br>$\\gamma=(4+2i)\\cdot\\dfrac{1\\pm\\sqrt3\\,i}{2}+(1+i)=(2+i)(1\\pm\\sqrt3\\,i)+(1+i)$<br>よって $\\gamma=(3-\\sqrt3)+(2+2\\sqrt3)i$ または $(3+\\sqrt3)+(2-2\\sqrt3)i$。' }
  ]
});
})();
