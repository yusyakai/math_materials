(() => {
const { C, num } = MA, M = MA.math['m1-root-location'];
const S = s => M.solve(s.goal, s.m), big = b => b ? '〇' : '✕', col = b => b ? C.min : C.max;
const say = { pos: '異なる2つの正の解を', split: '正の解と負の解を1つずつ', neg: '異なる2つの負の解を', gt1: '$1$ より大きい異なる2つの解を', split1: '$1$ より大きい解と $1$ より小さい解を1つずつ' };
/** 求める m の範囲（どの配置でも1つの区間になる） */
const span = goal => { const [[l, h]] = M.ranges(goal).all; return Number.isFinite(h) ? `$${Number.isFinite(l) ? num(l) + '<' : ''}m<${num(h)}$` : `$m>${num(l)}$`; };
MA.define({
  id: 'm1-root-location', subject: '1', unit: '二次関数',
  title: '二次方程式の解の配置',
  lead: '$m$ を動かして、放物線の<b>どこを見れば</b>解の場所が決まるかを見つけよう。',
  problem: s => `二次方程式 $x^2-2mx+m+2=0$ が${say[s.goal]}もつような、定数 $m$ の値の範囲を求めよ。`,
  vary: '$m$（軸 $x=m$ の位置）を $-3$ から $4$ まで',
  params: [
    { key: 'goal', type: 'choice', pick: true, label: '2つの解', init: 'gt1', options: [['pos', '正と正'], ['neg', '負と負'], ['split', '正と負'], ['gt1', '1より大'], ['split1', '1の前後']] },
    { key: 'm', label: '$m$', name: 'm', min: -3, max: 4, step: 0.1, init: 3.6, marks: [-2, -1, 0, 1, 2, 3] },
    { key: 'g', type: 'toggle', label: '条件ごとの $m$ の範囲を数直線で見る', init: false }
  ],
  layout: 'row',
  plots: [
    { ratio: .7, view: { x: [-7.2, 8.2], y: [-10.9, 6.6] }, draw(g, s) {
      const r = S(s), { k, side, m, top, fk } = r, bad = r.x.map(x => side === 0 ? !r.ok : !(side * (x - k) > 1e-9) || r.x.length < 2);
      if (side) g.vband(side > 0 ? k : -99, side > 0 ? 99 : k, { fill: '#0b7a75', fop: .09 });
      g.axes({ xticks: false, yticks: false });
      g.vline(k, { color: C.gold, w: 2 });
      if (side) g.vline(m, { color: C.accent, dash: true, w: 2 });
      g.fn(r.f, { w: 4 });
      if (side) g.seg([m, 0], [m, top], { color: C.sub, w: 5 });
      g.seg([k, 0], [k, fk], { color: C.gold, w: 6 });
      if (side) g.pt(m, top, { color: C.sub, r: 7, label: `頂点 ${big(r.okD)}`, bold: true, dir: top > 0 ? 'n' : 's' });
      g.pt(k, fk, { color: C.gold, r: 7, label: `f(${k}) ${big(r.okF)}`, bold: true, dir: (fk > 0 ? '' : 's') + (m > k ? 'w' : 'e') });
      if (side) g.text(m, 5.9, `軸 ${big(r.okA)}`, { color: C.accent, bold: true, dir: m > 2.8 ? 'w' : 'e' });
      r.x.forEach((x, i) => g.pt(x, 0, { color: bad[i] ? C.max : C.min, r: 9, label: r.x.length < 2 ? '重解' : 'αβ'[i], bold: true, dir: i ? 'ne' : 'nw' }));
      if (k && !side) g.text(k, -10.2, `x=${k}`, { color: C.gold, bold: true, dir: 'w' });
      if (side) g.text(side > 0 ? 8.1 : -7.1, -10.3, `解を置きたい範囲 x${side > 0 ? '>' : '<'}${k}`, { fixed: true, anchor: side > 0 ? 'r' : 'l', color: C.min, size: .9 });
    }, handles: s => [{ x: s.m, y: S(s).top, name: '頂点', move: x => ({ m: x }) }] },
    { ratio: .52, when: s => s.g, title: '横軸 $m$：太線は条件をみたす範囲',
      view: s => ({ x: [-6.7, 4.6], y: S(s).side ? [-.5, 3.85] : [-.5, 1.85] }), draw(g, s) {
      const r = S(s), R = M.ranges(s.goal), { k, side } = r, rows = side ? [['D', '判別式 D>0', C.sub, r.okD], ['A', `軸 m${side > 0 ? '>' : '<'}${k}`, C.accent, r.okA], ['F', `f(${k})>0`, C.gold, r.okF], ['all', '共通部分', C.min, r.ok]] : [['F', `f(${k})<0`, C.gold, r.okF], ['all', '求める範囲', C.min, r.ok]];
      const n = rows.length;
      g.secret(() => R.all.forEach(([l, h]) => g.vband(Math.max(l, -3.2), Math.min(h, 4.4), { fill: '#0b7a75', fop: .1 })));
      g.seg([s.m, -.5], [s.m, n - .62], { color: C.ink, w: 2.5 });
      rows.forEach(([key, name, c, ok], i) => {
        const y = n - 1 - i, body = () => R[key].forEach(([l, h]) => { const a = Math.max(l, -3.2), b = Math.min(h, 4.4); g.seg([a, y], [b, y], { color: c, w: key === 'all' ? 11 : 7 }); [l, h].forEach(e => { if (Number.isFinite(e)) g.pt(e, y, { color: c, open: true, r: 7 }).text(e, y, num(e), { fixed: true, anchor: 'm', dy: g.fs * 1.15, color: C.ink }); }); });
        g.arrow([-3.2, y], [4.55, y], { color: C.gray, w: 1.5 });
        if (key === 'all') g.secret(body); else body();
        g.text(-6.65, y, `${name} ${big(ok)}`, { fixed: true, anchor: 'l', color: c, bold: true });
        g.pt(s.m, y, { color: ok ? c : C.gray, r: key === 'all' ? 9 : 6, open: !ok });
      });
      g.text(s.m, n - .3, 'm', { fixed: true, anchor: 'm', bold: true, color: C.ink });
    }, handles: s => [{ x: s.m, y: 0, name: 'm', move: x => ({ m: x }) }] }
  ],
  formula: () => '$f(x)=x^2-2mx+m+2$ とおく',
  readout: s => {
    const r = S(s), x = r.x.map(v => num(v));
    return [['いまの解', x.length === 2 ? `$\\alpha=${x[0]},\\ \\beta=${x[1]}$` : x.length ? `重解 $x=${x[0]}$` : '実数解なし', col(r.ok)], ['いまの $m$', r.ok ? '条件に<b>合う</b>' : '条件に<b>合わない</b>', col(r.ok)], ['求める範囲', `<b>${span(s.goal)}</b>`, C.min]];
  },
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
