(() => {
const { C, num, prog } = MA, M = MA.math['m1-root-location'];
const S = s => M.solve(s.goal, s.m), big = b => b ? '〇' : '✕', col = b => b ? C.min : C.max;
const say = { pos: '異なる2つの正の解を', split: '正の解と負の解を1つずつ', neg: '異なる2つの負の解を', gt1: '$1$ より大きい異なる2つの解を', split1: '$1$ より大きい解と $1$ より小さい解を1つずつ' };
/** 区間の列を m の不等式で書く */
const span = I => `$${I.map(([l, h]) => !Number.isFinite(l) ? `m<${num(h)}` : !Number.isFinite(h) ? (I.length > 1 ? `${num(l)}<m` : `m>${num(l)}`) : `${num(l)}<m<${num(h)}`).join(',\\ ')}$`;
const L = s => M.last(s.goal), own = s => s.st <= 0 || s.st >= L(s); // own: 問題の式の放物線を見せる段階（ほかは例の放物線）
const STEPS = s => {
  const { k, side } = M.GOALS[s.goal], d = side > 0 ? '右' : '左', e = side > 0 ? '左' : '右', X = `$x=${k}$`, F = `$f(${k})`;
  if (!side) return [`放物線 $y=f(x)$ と $x$ 軸の交点が解。${X} の両側に1つずつ来るのは、どんなときか。`,
    `例でかくと、目標はこの形。${X} は2つの解の間にあり、そこでの高さ ${F}$ は負。`,
    `逆に ${F}<0$ なら、下に凸なので、左へ進んでも右へ進んでも、必ず $x$ 軸を横切る。`,
    `軸は ${X} のどちら側でもよい。$D>0$ も自動的に成り立つ。条件は ${F}<0$ の1つだけ。`,
    `問題の式にもどる。${F}<0$ を $m$ の不等式にして解く。`];
  return [`放物線 $y=f(x)$ と $x$ 軸の交点が解。2つとも ${X} の${d}に来るのは、どんなときか。`,
    `例でかくと、目標はこの形。$x$ 軸と2点で交わり、軸は ${X} の${d}、高さ ${F}$ は正。`,
    `$D>0$ が欠けると…　軸が${d}で ${F}>0$ でも、放物線が浮いて、実数解がない。`,
    `軸の条件が欠けると…　$D>0,\\ f(${k})>0$ でも、2つとも ${X} の${e}に来てしまう。`,
    `${F}>0$ が欠けると…　$D>0$ で軸が${d}でも、${X} が2つの解の間に入ってしまう。`,
    `3つそろうと、${F}>0$ なので ${X} は解の間に入らない。軸が${d}なので、解は2つとも${d}。`,
    '問題の式にもどる。3つの条件をそれぞれ $m$ の不等式にして、共通部分をとる。'];
};
const mix = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u);
/** 図の枠：問題の式は深くまで下がるので広く、例は k のまわりを大きく */
const VIEW = s => { const { k } = M.GOALS[s.goal], a = { x: [-6.1, 7.2], y: [-9.7, 6.4] }, b = { x: [k - 5.2, k + 5.2], y: [-5.4, 7.9] }, u = Math.min(prog(s.st, 1), 1 - prog(s.st, L(s), 0, .25)); return { x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) }; };
MA.define({
  id: 'm1-root-location', subject: '1', unit: '二次関数',
  title: '二次方程式の解の配置',
  lead: '$m$ を動かして、放物線の<b>どこを見れば</b>解の場所が決まるかを見つけよう。',
  problem: s => `二次方程式 $x^2-2mx+m+2=0$ が${say[s.goal]}もつような、定数 $m$ の値の範囲を求めよ。`,
  vary: '$m$（軸 $x=m$ の位置）を $-2.5$ から $3.5$ まで',
  params: [
    { key: 'st', type: 'step', init: 0, ms: 1700, steps: STEPS },
    { key: 'goal', type: 'choice', pick: true, label: '2つの解', init: 'gt1', options: [['pos', '正と正'], ['neg', '負と負'], ['split', '正と負'], ['gt1', '1より大'], ['split1', '1の前後']] },
    { key: 'm', label: '$m$', name: 'm', min: -2.5, max: 3.5, step: 0.1, init: 3.3, marks: [-2, -1, 0, 1, 2, 3], when: own },
    { key: 'g', type: 'toggle', label: '条件ごとの $m$ の範囲を数直線で見る', init: false, when: s => s.st >= L(s) }
  ],
  layout: 'row',
  plots: [
    { ratio: .74, view: VIEW, draw(g, s) {
      const st = s.st, n = Math.ceil(st - 1e-6), ex = st > 0 && n < L(s), r = ex ? M.demo(s.goal, st) : S(s), { k, side, m, top, fk } = r, F = g.fs, R = m >= k ? 1 : -1, all = st > 0; // R: 軸が k のどちら側か、all: 3つの条件も見せる
      const ok = side === 0 ? r.okF : r.okD && r.okA && r.okF, bad = r.x.map(x => side === 0 ? !ok : !(side * (x - k) > 1e-9) || r.x.length < 2), low = g.y0 + .95 * F / g.ky;
      /** 点 (x,y) から (dx,dy)px ずらした所に置く。動かしても反対側へ飛ばない */
      const put = (x, y, t, dx, dy, o) => g.text(x, y, t, { fixed: true, anchor: dx > 0 ? 'l' : dx < 0 ? 'r' : 'm', dx, dy, bold: true, ...o });
      if (side) g.vband(side > 0 ? k : -99, side > 0 ? 99 : k, { fill: '#0b7a75', fop: .09 });
      g.axes({ xticks: false, yticks: false, origin: !(k ? fk < .9 : 1) && !r.x.some(x => x > -1.1 && x < .5) });
      g.vline(k, { color: C.gold, w: 2 });
      if (all && (side || ex && n > 2)) g.vline(m, { color: C.accent, dash: true, w: 2 });
      // 例では、目標の形を破線で残し、そこからどう外れたかを見せる
      if (ex && n > 1 && (side ? n < 5 : n > 2)) { const q = M.demo(s.goal, 1); g.fn(q.f, { color: '#93a4c3', w: 2.4, dash: true }); }
      g.fn(r.f, { w: 4 });
      // 3つの条件が見る所：頂点の高さ（D）、軸の位置、x=k での高さ f(k)
      if (all) {
        if (side) g.seg([m, 0], [m, top], { color: C.sub, w: 5 });
        g.seg([k, 0], [k, fk], { color: C.gold, w: 6 });
        if (side) { g.pt(m, top, { color: C.sub, r: 7 }); if (r.x.length !== 1) put(m, top, '頂点', (ex ? side : R) * .7 * F, Math.max(.95 * F, r.x.length ? g.Y(0) + 2.2 * F - g.Y(top) : 0), { color: C.sub }); } // 解の文字と重ならない高さまで下げる
        g.pt(k, fk, { color: C.gold, r: 7 });
        // f(k) は、上にあるとき軸と反対の側（曲線の外）、下にあるとき曲線の内側で x 軸より下
        const flat = MA.clamp(1.3 - Math.abs(m - k), 0, 1);
        if (fk > 0) put(k, fk, `f(${k})`, -R * .7 * F, flat > 0 ? flat * .95 * F : Math.min(0, g.Y(0) - .65 * F - g.Y(fk)), { color: C.gold }); else put(k, 0, `f(${k})`, R * .9 * F, Math.max(.95 * F, g.Y(fk) - g.Y(0)), { color: C.gold });
        if (side || ex && n > 2) put(m, g.y1 - 1.5 * F / g.ky, '軸', R * .5 * F, 0, { color: C.accent });
      }
      // x=k の点から左右へ進むと、どちらも x 軸を横切る
      if (ex && !side && n === 2) [-1, 1].forEach(d => { const u = prog(st, 2), x = k + (m + d * 2.35 - k) * u; g.fn(r.f, { from: Math.min(k, x), to: Math.max(k, x), color: C.min, w: 6.5 }).pt(x, r.f(x), { color: C.min, r: 7 }); });
      // 解の文字は x 軸の下、放物線の外側
      r.x.forEach((x, i) => { const c = bad[i] ? C.max : C.min; g.pt(x, 0, { color: c, r: 9 }); put(x, 0, r.x.length < 2 ? '重解' : 'αβ'[i], (r.x.length < 2 ? R : i ? 1 : -1) * .65 * F, 1.05 * F, { color: c }); });
      if (k && !(all && side)) put(k, low, `x=${k}`, -.4 * F, 0, { color: C.gold });
      if (side) g.text(side > 0 ? g.x1 : g.x0, low, `解を置きたい範囲 x${side > 0 ? '>' : '<'}${k}`, { fixed: true, anchor: side > 0 ? 'r' : 'l', color: C.min, size: .9 });
      // 例で、3つの条件のどれが成り立っているか
      if (ex && n > 1) (side ? [['D>0', r.okD], [`軸 x${side > 0 ? '>' : '<'}${k}`, r.okA], [`f(${k})>0`, r.okF]] : [[`f(${k})<0`, r.okF]]).forEach(([t, b], i, A) => g.text(side < 0 ? g.x1 : g.x0, low, `${big(b)} ${t}`, { fixed: true, anchor: side < 0 ? 'r' : 'l', dx: side < 0 ? -.3 * F : .3 * F, dy: -(A.length - 1 - i) * 1.45 * F, bold: true, color: col(b), size: 1.05 }));
    }, handles: s => own(s) ? [{ x: s.m, y: S(s).top, name: '頂点', move: x => ({ m: x }) }] : [] },
    { ratio: .52, when: s => s.g && s.st >= L(s), title: '横軸 $m$：太線は条件をみたす範囲',
      view: s => ({ x: [-6.3, 4.1], y: S(s).side ? [-.5, 3.85] : [-.5, 1.85] }), draw(g, s) {
      const r = S(s), R = M.ranges(s.goal), { k, side } = r, rows = side ? [['D', '判別式 D>0', C.sub, r.okD], ['A', `軸 m${side > 0 ? '>' : '<'}${k}`, C.accent, r.okA], ['F', `f(${k})>0`, C.gold, r.okF], ['all', '共通部分', C.min, r.ok]] : [['F', `f(${k})<0`, C.gold, r.okF], ['all', '求める範囲', C.min, r.ok]];
      const n = rows.length;
      R.all.forEach(([l, h]) => g.vband(Math.max(l, -2.8), Math.min(h, 3.9), { fill: '#0b7a75', fop: .1 }));
      g.seg([s.m, -.5], [s.m, n - .62], { color: C.ink, w: 2.5 });
      rows.forEach(([key, name, c, ok], i) => {
        const y = n - 1 - i; g.arrow([-2.8, y], [4.05, y], { color: C.gray, w: 1.5 });
        R[key].forEach(([l, h]) => { const a = Math.max(l, -2.8), b = Math.min(h, 3.9); g.seg([a, y], [b, y], { color: c, w: key === 'all' ? 11 : 7 }); [l, h].forEach(e => { if (Number.isFinite(e)) g.pt(e, y, { color: c, open: true, r: 7 }).text(e, y, num(e), { fixed: true, anchor: 'm', dy: g.fs * 1.15, color: C.ink }); }); });
        g.text(-6.25, y, `${name} ${big(ok)}`, { fixed: true, anchor: 'l', color: c, bold: true });
        g.pt(s.m, y, { color: ok ? c : C.gray, r: key === 'all' ? 9 : 6, open: !ok });
      });
      g.text(s.m, n - .3, 'm', { fixed: true, anchor: 'm', bold: true, color: C.ink });
    }, handles: s => [{ x: s.m, y: 0, name: 'm', move: x => ({ m: x }) }] }
  ],
  formula: () => '$f(x)=x^2-2mx+m+2$ とおく',
  // 条件ごとに、いまの m で成り立つか（〇✕）と、m の範囲（ボタン）。全部そろったら共通部分が答えになる
  table: (s, on) => {
    if (s.st < L(s)) return null;
    const r = S(s), R = M.ranges(s.goal), { k, side } = r, calc = key => ({ calc: key, label: '範囲', value: span(R[key]) });
    const row = (key, name, ok) => [name, `<b style="color:${col(ok)}">${big(ok)}</b>`, calc(key)], F = row('F', `$f(${k})${side ? '>' : '<'}0$`, r.okF), keys = side ? ['D', 'A', 'F'] : ['F'];
    return { head: ['条件', 'いま', '$m$ の値の範囲'], rows: side ? [row('D', '$D>0$', r.okD), row('A', `軸 $m${side > 0 ? '>' : '<'}${k}$`, r.okA), F] : [F],
      note: keys.every(on) ? `${side ? '共通部分をとって ' : '求める範囲は '}<b>${span(R.all)}</b>` : '' };
  },
  readout: s => { if (!own(s)) return []; const r = S(s), x = r.x.map(v => num(v)); return [['いまの解', x.length === 2 ? `$\\alpha=${x[0]},\\ \\beta=${x[1]}$` : x.length ? `重解 $x=${x[0]}$` : '実数解なし', col(r.ok)]]; },
  cases: s => {
    if (s.st < L(s)) return { groups: [] };
    const { k, side, kind, okD, okF, okA } = S(s);
    if (!side) return [{ when: `$f(${k})<0$`, then: `$${k}$ が2つの解の間に入る`, on: kind === 0 }, { when: `$f(${k})=0$`, then: `$${k}$ が解の1つになる`, on: kind === 1 }, { when: `$f(${k})>0$`, then: `2つの解は $${k}$ の同じ側か、異なる2つの実数解がない`, on: kind > 1 }];
    return [
      { when: `$f(${k})\\leqq 0$`, then: `$${k}$ が2つの解の間に入るか、解の1つになる`, on: !okF },
      { when: `$f(${k})>0,\\ D\\leqq 0$`, then: '重解か、実数解なし', on: okF && !okD },
      { when: `$f(${k})>0,\\ D>0$、軸 ×`, then: `ともに $${k}$ より${side > 0 ? '小さい' : '大きい'}`, on: okF && okD && !okA },
      { when: '3つとも成り立つ', then: '条件に合う', on: okF && okD && okA }];
  },
  thumb: { goal: 'gt1', m: 2.5, st: 6 },
  points: [
    'ともに $k$ より大きい：$D>0$、軸 $>k$、$f(k)>0$ の<b>3つすべて</b>。',
    'ともに $k$ より小さい：軸の条件だけを、軸 $<k$ に変える。',
    '$k$ をはさむ：$f(k)<0$ の<b>1つだけ</b>。',
    '最後に、条件ごとの $m$ の範囲の<b>共通部分</b>をとる。'
  ],
  exercises: [
    { level: '基本', q: '$x^2-2mx+3m+4=0$ が異なる2つの正の解をもつような、定数 $m$ の値の範囲を求めよ。', hint: '判別式、軸、$f(0)$ の3つを調べる。',
      a: '$\\dfrac D4=m^2-3m-4=(m+1)(m-4)>0$ から $m<-1,\\ 4<m$<br>軸 $x=m$ が正だから $m>0$<br>$f(0)=3m+4>0$ から $m>-\\dfrac43$<br>共通部分をとって $m>4$' },
    { level: '基本', q: '$x^2+(m-1)x+m^2-9=0$ が正の解と負の解を1つずつもつような、定数 $m$ の値の範囲を求めよ。', hint: '$x=0$ での値だけを見る。',
      a: '下に凸なので、$f(0)<0$ であればよい。<br>$f(0)=m^2-9<0$ から $-3<m<3$' },
    { level: '標準', q: '$x^2-2mx+m+6=0$ の異なる2つの解がともに $2$ より大きいような、定数 $m$ の値の範囲を求めよ。', hint: '比べる数は $2$。軸と $2$、$f(2)$ の符号を調べる。',
      a: '$\\dfrac D4=m^2-m-6=(m+2)(m-3)>0$ から $m<-2,\\ 3<m$<br>軸 $x=m$ が $2$ より右だから $m>2$<br>$f(2)=10-3m>0$ から $m<\\dfrac{10}3$<br>共通部分をとって $3<m<\\dfrac{10}3$' },
    { level: '標準', q: '$x^2-mx+2=0$ の解の1つが $0$ と $1$ の間に、もう1つが $1$ と $4$ の間にあるような、定数 $m$ の値の範囲を求めよ。', hint: '$x=0,\\ 1,\\ 4$ での符号がどうなればよいか、放物線をかいて考える。',
      a: '$f(0)=2>0$ は常に成り立つ。あとは $f(1)<0$ かつ $f(4)>0$ であればよい。<br>$f(1)=3-m<0$ から $m>3$、$f(4)=18-4m>0$ から $m<\\dfrac92$<br>よって $3<m<\\dfrac92$<br>符号が $+,\\ -,\\ +$ と変わるので、交点がそれぞれの間に1つずつある。判別式や軸は調べなくてよい。' },
    { level: '発展', q: '$x^2-2mx+2-m=0$ の異なる2つの解がともに $0$ と $3$ の間にあるような、定数 $m$ の値の範囲を求めよ。', hint: '両端があるので、軸は $0$ と $3$ の間、$f(0)$ と $f(3)$ の両方を調べる。',
      a: '$\\dfrac D4=m^2+m-2=(m+2)(m-1)>0$ から $m<-2,\\ 1<m$<br>軸 $x=m$ から $0<m<3$<br>$f(0)=2-m>0$ から $m<2$<br>$f(3)=11-7m>0$ から $m<\\dfrac{11}7$<br>共通部分をとって $1<m<\\dfrac{11}7$' }
  ]
});
})();
