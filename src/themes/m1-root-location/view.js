(() => {
const { C, num } = MA, M = MA.math['m1-root-location'];
const S = s => M.solve(s.goal, s.m), big = b => b ? '〇' : '✕', col = b => b ? C.min : C.max;
const say = { pos: '異なる2つの正の解を', split: '正の解と負の解を1つずつ', neg: '異なる2つの負の解を', gt1: '$1$ より大きい異なる2つの解を', split1: '$1$ より大きい解と $1$ より小さい解を1つずつ' };
/** 区間の列を m の不等式で書く */
const span = I => `$${I.map(([l, h]) => !Number.isFinite(l) ? `m<${num(h)}` : !Number.isFinite(h) ? (I.length > 1 ? `${num(l)}<m` : `m>${num(l)}`) : `${num(l)}<m<${num(h)}`).join(',\\ ')}$`;
MA.define({
  id: 'm1-root-location', subject: '1', unit: '二次関数',
  title: '二次方程式の解の配置',
  lead: '$m$ を動かして、放物線の<b>どこを見れば</b>解の場所が決まるかを見つけよう。',
  problem: s => `二次方程式 $x^2-2mx+m+2=0$ が${say[s.goal]}もつような、定数 $m$ の値の範囲を求めよ。`,
  vary: '$m$（軸 $x=m$ の位置）を $-2.5$ から $3.5$ まで',
  params: [
    { key: 'goal', type: 'choice', pick: true, label: '2つの解', init: 'gt1', options: [['pos', '正と正'], ['neg', '負と負'], ['split', '正と負'], ['gt1', '1より大'], ['split1', '1の前後']] },
    { key: 'm', label: '$m$', name: 'm', min: -2.5, max: 3.5, step: 0.1, init: 3.3, marks: [-2, -1, 0, 1, 2, 3] },
    { key: 'g', type: 'toggle', label: '条件ごとの $m$ の範囲を数直線で見る', init: false }
  ],
  layout: 'row',
  plots: [
    { ratio: .74, view: { x: [-6.1, 7.2], y: [-9.7, 6.4] }, draw(g, s) {
      const r = S(s), { k, side, m, top, fk } = r, bad = r.x.map(x => side === 0 ? !r.ok : !(side * (x - k) > 1e-9) || r.x.length < 2), F = g.fs, R = m >= k ? 1 : -1; // R: 軸が k のどちら側か
      /** 点 (x,y) から (dx,dy)px ずらした所に置く。動かしても反対側へ飛ばない */
      const put = (x, y, t, dx, dy, o) => g.text(x, y, t, { fixed: true, anchor: dx > 0 ? 'l' : dx < 0 ? 'r' : 'm', dx, dy, bold: true, ...o });
      if (side) g.vband(side > 0 ? k : -99, side > 0 ? 99 : k, { fill: '#0b7a75', fop: .09 });
      g.axes({ xticks: false, yticks: false, origin: !(fk < .9 || r.x.some(x => x > -1.1 && x < .5)) });
      g.vline(k, { color: C.gold, w: 2 });
      if (side) g.vline(m, { color: C.accent, dash: true, w: 2 });
      g.fn(r.f, { w: 4 });
      // 3つの条件が見る所：頂点の高さ（D）、軸の位置、x=k での高さ f(k)
      if (side) g.seg([m, 0], [m, top], { color: C.sub, w: 5 });
      g.seg([k, 0], [k, fk], { color: C.gold, w: 6 });
      if (side) { g.pt(m, top, { color: C.sub, r: 7 }); if (r.x.length !== 1) put(m, top, '頂点', R * .7 * F, Math.max(.95 * F, r.x.length ? g.Y(0) + 2.2 * F - g.Y(top) : 0), { color: C.sub }); } // 解の文字と重ならない高さまで下げる
      g.pt(k, fk, { color: C.gold, r: 7 });
      // f(k) は、上にあるとき軸と反対の側（曲線の外）、下にあるとき曲線の内側で x 軸より下
      const flat = MA.clamp(1.3 - Math.abs(m - k), 0, 1);
      if (fk > 0) put(k, fk, `f(${k})`, -R * .7 * F, flat > 0 ? flat * .95 * F : Math.min(0, g.Y(0) - .65 * F - g.Y(fk)), { color: C.gold }); else put(k, 0, `f(${k})`, R * .9 * F, Math.max(.95 * F, g.Y(fk) - g.Y(0)), { color: C.gold });
      if (side) put(m, 4.9, '軸', R * .5 * F, 0, { color: C.accent });
      // 解の文字は x 軸の下、放物線の外側
      r.x.forEach((x, i) => { g.pt(x, 0, { color: bad[i] ? C.max : C.min, r: 9 }); put(x, 0, r.x.length < 2 ? '重解' : 'αβ'[i], (r.x.length < 2 ? R : i ? 1 : -1) * .65 * F, 1.05 * F, { color: bad[i] ? C.max : C.min }); });
      if (k && !side) put(k, -9.1, `x=${k}`, -.4 * F, 0, { color: C.gold });
      if (side) g.text(side > 0 ? 7.1 : -6, -9.2, `解を置きたい範囲 x${side > 0 ? '>' : '<'}${k}`, { fixed: true, anchor: side > 0 ? 'r' : 'l', color: C.min, size: .9 });
    }, handles: s => [{ x: s.m, y: S(s).top, name: '頂点', move: x => ({ m: x }) }] },
    { ratio: .52, when: s => s.g, title: '横軸 $m$：太線は条件をみたす範囲',
      view: s => ({ x: [-6.3, 4.1], y: S(s).side ? [-.5, 3.85] : [-.5, 1.85] }), draw(g, s) {
      const r = S(s), R = M.ranges(s.goal), { k, side } = r, rows = side ? [['D', '判別式 D>0', C.sub, r.okD], ['A', `軸 m${side > 0 ? '>' : '<'}${k}`, C.accent, r.okA], ['F', `f(${k})>0`, C.gold, r.okF], ['all', '共通部分', C.min, r.ok]] : [['F', `f(${k})<0`, C.gold, r.okF], ['all', '求める範囲', C.min, r.ok]];
      const n = rows.length;
      g.secret(() => R.all.forEach(([l, h]) => g.vband(Math.max(l, -2.8), Math.min(h, 3.9), { fill: '#0b7a75', fop: .1 })));
      g.seg([s.m, -.5], [s.m, n - .62], { color: C.ink, w: 2.5 });
      rows.forEach(([key, name, c, ok], i) => {
        const y = n - 1 - i, body = () => R[key].forEach(([l, h]) => { const a = Math.max(l, -2.8), b = Math.min(h, 3.9); g.seg([a, y], [b, y], { color: c, w: key === 'all' ? 11 : 7 }); [l, h].forEach(e => { if (Number.isFinite(e)) g.pt(e, y, { color: c, open: true, r: 7 }).text(e, y, num(e), { fixed: true, anchor: 'm', dy: g.fs * 1.15, color: C.ink }); }); });
        g.arrow([-2.8, y], [4.05, y], { color: C.gray, w: 1.5 });
        if (key === 'all') g.secret(body); else body();
        g.text(-6.25, y, `${name} ${big(ok)}`, { fixed: true, anchor: 'l', color: c, bold: true });
        g.pt(s.m, y, { color: ok ? c : C.gray, r: key === 'all' ? 9 : 6, open: !ok });
      });
      g.text(s.m, n - .3, 'm', { fixed: true, anchor: 'm', bold: true, color: C.ink });
    }, handles: s => [{ x: s.m, y: 0, name: 'm', move: x => ({ m: x }) }] }
  ],
  formula: () => '$f(x)=x^2-2mx+m+2$ とおく',
  // 条件ごとに、いまの m で成り立つか（〇✕）と、m の範囲（ボタン）。全部そろったら共通部分が答えになる
  table: (s, on) => {
    const r = S(s), R = M.ranges(s.goal), { k, side } = r, calc = key => ({ calc: key, label: '範囲', value: span(R[key]) });
    const row = (key, name, ok) => [name, `<b style="color:${col(ok)}">${big(ok)}</b>`, calc(key)], F = row('F', `$f(${k})${side ? '>' : '<'}0$`, r.okF), keys = side ? ['D', 'A', 'F'] : ['F'];
    return { head: ['条件', 'いま', '$m$ の値の範囲'], rows: side ? [row('D', '$D>0$', r.okD), row('A', `軸 $m${side > 0 ? '>' : '<'}${k}$`, r.okA), F] : [F],
      note: keys.every(on) ? `${side ? '共通部分をとって ' : '求める範囲は '}<b>${span(R.all)}</b>` : '' };
  },
  readout: s => { const r = S(s), x = r.x.map(v => num(v)); return [['いまの解', x.length === 2 ? `$\\alpha=${x[0]},\\ \\beta=${x[1]}$` : x.length ? `重解 $x=${x[0]}$` : '実数解なし', col(r.ok)]]; },
  cases: s => {
    const { k, side, kind, okD, okF, okA } = S(s);
    if (!side) return [{ when: `$f(${k})<0$`, then: `$${k}$ が2つの解の間に入る`, on: kind === 0 }, { when: `$f(${k})=0$`, then: `$${k}$ が解の1つになる`, on: kind === 1 }, { when: `$f(${k})>0$`, then: `2つの解は $${k}$ の同じ側か、異なる2つの実数解がない`, on: kind > 1 }];
    return [
      { when: `$f(${k})\\leqq 0$`, then: `$${k}$ が2つの解の間に入るか、解の1つになる`, on: !okF },
      { when: `$f(${k})>0,\\ D\\leqq 0$`, then: '重解か、実数解なし', on: okF && !okD },
      { when: `$f(${k})>0,\\ D>0$、軸 ×`, then: `ともに $${k}$ より${side > 0 ? '小さい' : '大きい'}`, on: okF && okD && !okA },
      { when: '3つとも成り立つ', then: '条件に合う', on: okF && okD && okA }];
  },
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
