(() => {
const { C, num, poly, prog } = MA, M = MA.math['m2-cubic-roots'];
const isP = s => s.f === 'P', KEY = { A: 'a', B: 'b', C: 'c' };
const A = s => s[KEY[s.f]], Q = s => isP(s) ? M.byP(s.p) : M.F[s.f];
const VX = s => isP(s) ? [-3.3, 3.3] : { A: [-3.3, 3.3], B: [-1.3, 5.3], C: [-2.3, 4.3] }[s.f];
const VY = s => isP(s) ? [-7.8, 7.8] : { A: [-4.7, 4.9], B: [-2.7, 6.9], C: [-2.7, 6.9] }[s.f];
/** 直線 y=a を見せる段階（曲線の形を調べている間は出さない） */
const lineOn = s => s.st <= 0 || s.st > 2;
const NAME = ['α', 'β', 'γ'];
const colX = x => x > 0 ? C.max : x < 0 ? C.min : C.sub;
/** f'(x) の符号で区切った区間 [左, 右, 符号] */
const signs = (q, x0, x1) => {
  const e = M.ext(q); if (!e) return [[x0, x1, q.s]];
  const [l, r] = [e.max.x, e.min.x].sort((a, b) => a - b); return [[x0, l, q.s], [l, r, -q.s], [r, x1, q.s]];
};
const colS = k => k > 0 ? C.max : C.min;
const FAC = { A: '3(x+1)(x-1)', B: '3(x-1)(x-3)', C: '-3x(x-2)' }, N = s => Math.ceil(s.st - 1e-6);
const STEPS = s => {
  if (isP(s)) { const k = Math.sign(s.p); return ['$p$ の値によって、曲線に山と谷ができたり、できなかったりする。分かれ目はどこか。',
    `$f'(x)=3x^2-3p$ のグラフは、頂点が $(0,\\ -3p)$ の放物線。${k > 0 ? '頂点が $x$ 軸の下なので、2点で交わる。' : k ? '頂点が $x$ 軸の上なので、交わらない。' : '$x$ 軸に接する。'}`,
    k > 0 ? "$f'(x)$ の符号は正、負、正と変わる。接線の傾きの符号なので、曲線は上がり、下がり、また上がる。" : k ? "$f'(x)$ はいつも正。接線の傾きがいつも正なので、曲線は上がり続ける。" : "$f'(0)=0$ だが、その前もあとも正。符号が変わらないので、曲線は上がり続ける。",
    k > 0 ? '符号が変わる $x=\\pm\\sqrt{p}$ で極大・極小になる。極値があるのは $p>0$ のとき。' : "$f'(x)$ の符号が変わる所がないので、極値はない。極値があるのは $p>0$ のとき。"]; }
  const { max, min } = M.ext(Q(s)), v = x => num(Math.round(x));
  return ['方程式 $f(x)=a$ の解は、曲線 $y=f(x)$ と直線 $y=a$ の共有点から求める。まず曲線の形を調べる。',
    `接線の傾き $f'(x)$ が正の所で曲線は上がり、負の所で下がる。$ {f'(x)=${FAC[s.f]}}$ の符号を見る。`,
    `$f'(x)$ が正から負に変わる $x=${v(max.x)}$ で極大値 $${v(max.y)}$、負から正に変わる $x=${v(min.x)}$ で極小値 $${v(min.y)}$`,
    '曲線と直線 $y=a$ の共有点の $x$ 座標が、方程式の解。共有点の数が、解の個数になる。',
    `個数が変わるのは、直線が極大・極小の点を通るとき。境目は $a=${v(max.y)}$ と ${'$'}{a=${v(min.y)}}$`];
};
const drawF = (g, s) => {
  const st = s.st, n = N(s), P3 = isP(s), q = Q(s), f = x => M.val(q, x), e = M.ext(q), a = P3 ? 0 : A(s), split = P3 ? n > 1 : n === 1 || n === 2, named = P3 ? n > 2 : n > 1, roots = !P3 && n > 2;
  // 接線を左から右へ動かしながら、傾きの符号で曲線に色をつける。X はいまの場所
  const k0 = P3 ? 2 : 1, sweep = n === k0 && st < n ? g.x0 + (g.x1 - g.x0) * prog(st, k0) : g.x1;
  // 原点の文字は、解の文字が下に並んで重なるときは消す
  g.axes({ xticks: false, yticks: false, origin: P3 || !roots || a < 0 || !M.roots(q, a).some(r => r.x > -.45 && r.x < .2) });
  if (e && (split || P3 && n > 0)) for (const k of ['max', 'min']) g.vline(e[k].x, { color: C.gray, dash: true, w: 1.6 });
  if (!split || sweep < g.x1) g.fn(f, split ? { color: '#93a4c3', w: 2.5 } : { w: 4.5 });
  if (split) signs(q, g.x0, g.x1).forEach(([l, r, k]) => { if (sweep > l) g.fn(f, { from: l, to: Math.min(r, sweep), color: colS(k), w: 5 }); });
  if (n === k0) (st < n ? [sweep] : M.spots(q)).forEach(x => { const m = M.der(q, x), L = 2.3 * g.fs / Math.hypot(g.kx, m * g.ky), y = f(x); if (y > g.y0 && y < g.y1) g.seg([x - L, y - m * L], [x + L, y + m * L], { color: C.ink, w: 3.2 }).pt(x, y, { color: C.ink, r: 5 }); });
  // 極大の文字は点の上、極小は点の下。極小が x 軸の上にあるときは、解の文字の1段下
  if (e && named) for (const [k, t] of [['max', '極大'], ['min', '極小']]) {
    const up = k === 'max', onAxis = !P3 && Math.abs(e[k].y) < 1e-9, side = split || (onAxis && Math.abs(e[k].x) < 1e-9);
    g.pt(e[k].x, e[k].y, { r: 6, open: true, color: C.ink }).text(e[k].x, e[k].y, t, { fixed: true, anchor: side ? 'l' : 'm', dx: side ? .4 * g.fs : 0, dy: (up ? -1.05 : onAxis ? 2.25 : 1.05) * g.fs });
  }
  if (P3) return;
  // 境目の高さ：極大値・極小値だけを y 軸に示す。最後の段階では、直線がそこを通る所も見せる
  if (n > 1) for (const k of ['max', 'min']) { if (n > 3) g.hline(e[k].y, { color: C.gold, dash: true, w: 2.2 }); if (Math.abs(e[k].x) > 1e-9 && Math.abs(e[k].y) > 1e-9) g.seg([0, e[k].y], [e[k].x, e[k].y], { color: C.gray, dash: true, w: 1.8 }).text(0, e[k].y, num(e[k].y), { color: C.ink, bold: true, fixed: true, anchor: e[k].x < 0 ? 'l' : 'r', dx: (e[k].x < 0 ? .5 : -.5) * g.fs, dy: n > 3 ? (k === 'max' ? -.8 : .8) * g.fs : 0 }); }
  if (n && n < 3) return;
  g.hline(a, { color: C.sub, w: 3.5 });
  // 直線の名前：a<0 では x 軸の目盛の文字を避けて下に置く（下に余地がなければ上）
  const Y = g.Y(a), down = Math.max(Y + g.fs * .8, g.Y(0) + g.fs * 2.3), low = a < 0 && down < g.h - g.pad[2] - g.fs * .5;
  const dy = low ? down - Y : -g.fs * .8;
  g.text(g.x1, a, 'y=a', { color: C.sub, bold: true, fixed: true, anchor: 'r', dx: a < 0 && Y + dy - g.Y(0) < g.fs * 2.8 ? -g.fs * 1.7 : -4, dy });
  if (!roots) return;
  const rs = M.roots(q, a);
  const near = Math.abs(a) * g.ky < 2 * g.fs, low1 = a > 0 || (a === 0 && e.min.y === 0); // near: 曲線が文字の高さを通る
  rs.forEach((r, i) => {
    const c = colX(r.x), big = r.m > 1, gap = k => rs[k] ? Math.abs(rs[k].x - r.x) * g.kx : 1e9;
    if (Math.abs(a) > 1e-9) g.seg([r.x, a], [r.x, 0], { color: c, dash: true, w: 2.6 });
    g.pt(r.x, a, { color: c, r: big ? 10 : 7.5 }).pt(r.x, 0, { color: c, r: big ? 10 : 7.5 });
    // 解の文字：直線と反対の側。曲線が近いときは曲線のない側へ、となりの解が近いときは離れる向きへよせる
    const slope = Math.sign(M.der(q, r.x)) || 1, dx = big ? 0 : gap(i + 1) < 1.6 * g.fs ? -.45 : gap(i - 1) < 1.6 * g.fs ? .45 : near ? slope * (low1 ? .6 : -.6) : 0;
    g.text(r.x, 0, NAME[i] + (big ? '（重解）' : ''), { fixed: true, anchor: 'm', dx: dx * g.fs, dy: (low1 ? 1.15 : -1.15) * g.fs, color: c, bold: true, size: 1.1 });
  });
};
const drawD = (g, s) => {
  const q = Q(s), d = x => M.der(q, x), e = M.ext(q), sg = signs(q, g.x0, g.x1), n = N(s), P3 = isP(s), k0 = P3 ? 2 : 1, moving = n === k0 && s.st < n, X = moving ? g.x0 + (g.x1 - g.x0) * prog(s.st, k0) : g.x1, on = !P3 || n > 1; // on: 符号で色をつける段階
  g.axes({ y: '', xticks: false, yticks: false });
  if (on) sg.forEach(([l, r, k]) => { if (X > l) g.area(d, null, l, Math.min(r, X), { fill: colS(k), fop: .2 }); });
  if (e) for (const k of ['max', 'min']) g.vline(e[k].x, { color: C.gray, dash: true, w: 1.6 });
  if (moving || !on) g.fn(d, { color: on ? '#93a4c3' : C.main, w: on ? 2.5 : 4 });
  if (on) sg.forEach(([l, r, k]) => { if (X > l) g.fn(d, { from: l, to: Math.min(r, X), color: colS(k), w: 4 }); });
  // 上の帯：f'(x) の符号と f(x) の増減
  const top = g.pad[0], H = g.fs * 1.75, y1 = g.uy(top - 6), y0 = g.uy(top + H), ym = g.uy(top + H / 2 - 2), px = v => v / g.kx, py = v => v / g.ky;
  if (on) sg.forEach(([l, r, k]) => {
    if (X < Math.min(r, g.x1) - 1e-9) return; const L = Math.max(l, g.x0), R = Math.min(r, g.x1), c = (L + R) / 2, w = (R - L) * g.kx;
    g.rect(L, y0, R - L, y1 - y0, { fill: '#ffffff', fop: 1, color: 'none' }).rect(L, y0, R - L, y1 - y0, { fill: colS(k), fop: .22, color: colS(k), w: 1.5 });
    const n = g.fs, wide = w > n * 3.6, off = wide ? n * .9 : 0;
    if (w > n * 1.2) g.text(c, ym, k > 0 ? '＋' : '−', { fixed: true, dx: -off, color: colS(k), bold: true, size: 1.15 });
    if (wide) { const o = c + px(off), a = px(n * .5), b = py(n * .42) * k; g.arrow([o - a, ym - b], [o + a, ym + b], { color: colS(k), w: 3 }); }
  });
  if (moving) { if (d(X) < g.y1) g.pt(X, d(X), { color: C.ink, r: 6 }); }
  if (e) for (const k of ['max', 'min']) g.pt(e[k].x, 0, { r: 7, open: true, color: C.ink, label: P3 && s.p > .15 ? (k === 'max' ? '-' : '') + '\\sqrt{p}' : '', keep: true, dir: k === 'max' ? 'sw' : 'se' });
  else if (Math.abs(q.P) < 1e-9) g.pt(0, 0, { r: 7, open: true, color: C.ink });
};
MA.define({
  id: 'm2-cubic-roots', subject: '2', unit: '微分法と積分法',
  title: '3次関数のグラフと実数解の個数',
  lead: '直線 $y=a$ を上下に動かして、方程式 $f(x)=a$ の解が<b>いつ重なり、いつ消えるか</b>を見よう。',
  problem: s => isP(s) ? '$p$ は定数とする。関数 $f(x)=x^3-3px$ の極値を調べよ。' : `$a$ は定数とする。方程式 $${poly(M.F[s.f].cs)}=a$ の異なる実数解の個数を調べよ。`,
  vary: s => isP(s) ? '$p$（$x$ の係数 $-3p$ を決める値）を $-2$ から $2$ まで' : `$a$（直線 $y=a$ の高さ）を $${M.F[s.f].lo}$ から $${M.F[s.f].hi}$ まで`,
  params: [
    { key: 'st', type: 'step', init: 0, ms: 2400, steps: STEPS },
    { key: 'f', type: 'choice', pick: true, label: '$f(x)$', init: 'A', options: [['A', '$x^3-3x$'], ['B', '$x^3-6x^2+9x$'], ['C', '$-x^3+3x^2$'], ['P', '$x^3-3px$']] },
    { key: 'a', label: '$a$', name: 'a', min: -4, max: 4, step: .1, init: 1, marks: [-2, 0, 2], when: s => s.f === 'A' && lineOn(s) },
    { key: 'b', label: '$a$', name: 'a', min: -2, max: 6, step: .1, init: 1, marks: [0, 4], when: s => s.f === 'B' && lineOn(s) },
    { key: 'c', label: '$a$', name: 'a', min: -2, max: 6, step: .1, init: 1, marks: [0, 4], when: s => s.f === 'C' && lineOn(s) },
    { key: 'p', label: '$p$', name: 'p', min: -2, max: 2, step: .1, init: 1.2, marks: [0, 1], when: isP }
  ],
  layout: 'col',
  plots: [
    { ratio: .7, view: s => ({ x: VX(s), y: VY(s) }), draw: drawF,
      handles: (s, g) => isP(s) ? [{ x: Math.sqrt(Math.max(0, s.p)), y: M.val(Q(s), Math.sqrt(Math.max(0, s.p))), name: '極小の点を動かす', move: x => ({ p: Math.max(0, x) ** 2 }) }]
        : !lineOn(s) ? [] : [{ x: g.ux(g.pad[3] + 22), y: A(s), name: '直線を上下に動かす', move: (x, y) => ({ [KEY[s.f]]: y }) }] },
    { ratio: .44, when: s => s.st > 0 && (isP(s) || s.st <= 2), title: "$y=f'(x)$ のグラフと、$f'(x)$ の符号",
      view: s => ({ x: VX(s), y: isP(s) ? [-7.5, 15] : s.f === 'C' ? [-9, 8] : [-4.5, 12.5] }), draw: drawD }
  ],
  // 曲線の形を調べる段階：区間ごとに1つずつ、傾きの値を計算して符号を見る
  table: (s, on) => { if (isP(s) || s.st <= 0 || s.st > 2) return null; const q = Q(s); return { rows: [-2, 0, 2].map((d, i) => ({ x: q.h + d, i })).map(({ x, i }) => [`$x=${x}$ での傾き`, { calc: 'd' + i, label: `$f'(${x})$`, value: `$${M.der(q, x)}$` }]) }; },
  readout: s => {
    if (s.st < 3) return [];
    const q = Q(s);
    if (isP(s)) return [['極大値', s.p > 0 ? '$2p\\sqrt{p}$（$x=-\\sqrt{p}$）' : 'なし', C.max], ['極小値', s.p > 0 ? '$-2p\\sqrt{p}$（$x=\\sqrt{p}$）' : 'なし', C.min]];
    const c = M.count(M.roots(q, A(s)));
    return [['異なる実数解', `$${c.n}$ 個`], ['その正負', `正 $${c.pos}$ 個、負 $${c.neg}$ 個${c.zero ? '、$x=0$' : ''}`]];
  },
  cases: s => {
    if (s.st < (isP(s) ? 3 : 4)) return { groups: [] };
    if (isP(s)) return { groups: [{ title: '極値があるかないか', items: [
      { when: '$p<0$', then: "つねに $f'(x)>0$。極値なし", on: s.p < 0 }, { when: '$p=0$', then: "$f'(0)=0$ だが符号は変わらない。極値なし", on: s.p === 0 },
      { when: '$p>0$', then: "$f'(x)$ の符号が2回変わる。極大・極小が1つずつ", on: s.p > 0 }] }] };
    const { max, min } = M.ext(Q(s)), L = Math.round(min.y), H = Math.round(max.y), a = A(s);
    return { groups: [{ title: '異なる実数解の個数', items: [
      { when: `$a>${H}$`, then: '1個（極大より上）', on: a > H }, { when: `$a=${H}$`, then: '2個（極大の点で接する）', on: a === H },
      { when: `$${L}<a<${H}$`, then: '3個（極小と極大の間）', on: a > L && a < H }, { when: `$a=${L}$`, then: '2個（極小の点で接する）', on: a === L },
      { when: `$a<${L}$`, then: '1個（極小より下）', on: a < L }] }] };
  },
  points: [
    '$f(x)=a$ の実数解は、曲線 $y=f(x)$ と直線 $y=a$ の<b>共有点の $x$ 座標</b>。',
    '個数の境目は<b>極大値と極小値</b>。間なら $3$ 個、等しければ $2$ 個、外なら $1$ 個。',
    '解の正負まで問われたら、$f(0)$ の高さも境目になる。',
    "3次関数が極値をもつのは、$f'(x)=0$ が<b>異なる2つの実数解</b>をもつとき。"
  ],
  exercises: [
    { level: '基本', q: '方程式 $x^3-12x=a$ の異なる実数解の個数を、定数 $a$ の値で場合分けして求めよ。', hint: '$y=x^3-12x$ の極大値と極小値を求める。',
      a: "$f'(x)=3(x+2)(x-2)$ から、極大値 $f(-2)=16$、極小値 $f(2)=-16$。<br>$-16<a<16$ のとき $3$ 個<br>$a=\\pm16$ のとき $2$ 個<br>$a<-16,\\ 16<a$ のとき $1$ 個" },
    { level: '基本', q: '方程式 $x^3-3x^2-9x+5=0$ の異なる実数解の個数を求めよ。', hint: '直線は $x$ 軸（$y=0$）。極大値と極小値の符号を見る。',
      a: "$f'(x)=3(x+1)(x-3)$ から、極大値 $f(-1)=10>0$、極小値 $f(3)=-22<0$。$x$ 軸は極小と極大の間を通るので $3$ 個。" },
    { level: '標準', q: '方程式 $2x^3+3x^2-12x=a$ が、異なる2つの正の解と1つの負の解をもつような定数 $a$ の値の範囲を求めよ。', hint: '極値の高さと、$f(0)$ の高さを調べる。',
      a: "$f'(x)=6(x+2)(x-1)$ から、極大値 $f(-2)=20$、極小値 $f(1)=-7$、また $f(0)=0$。<br>$x>0$ で2回交わるのは、直線 $y=a$ が極小値 $-7$ より上で $f(0)=0$ より下のとき。このとき $x<0$ では1回だけ交わる。よって $-7<a<0$。" },
    { level: '標準', q: '関数 $y=x^3+kx^2+3x+1$ が極値をもたないような定数 $k$ の値の範囲を求めよ。', hint: "$y'$ の符号が変わらない条件を考える。",
      a: "$y'=3x^2+2kx+3$。$y'=0$ が異なる2つの実数解をもたなければよいから、$\\dfrac{D}{4}=k^2-9\\leqq0$。よって $-3\\leqq k\\leqq3$。<br>$k=\\pm3$ では $y'=0$ が重解をもつが、符号は変わらないので極値はない。" },
    { level: '発展', q: '$a>0$ とする。方程式 $x^3-3a^2x+16=0$ の異なる実数解の個数を、$a$ の値で場合分けして求めよ。', hint: '定数項だけを移せないので、曲線のほうが動くと考える。極大値と極小値の符号を調べる。',
      a: "$f(x)=x^3-3a^2x+16$ とすると $f'(x)=3(x+a)(x-a)$。極大値 $f(-a)=16+2a^3$ はつねに正。極小値 $f(a)=16-2a^3$ の符号で決まる。<br>$0<a<2$ のとき（極小値が正） $1$ 個<br>$a=2$ のとき（極小値が $0$） $2$ 個<br>$a>2$ のとき（極小値が負） $3$ 個" }
  ],
  thumb: { f: 'A', a: 1, st: 3 }
});
})();
