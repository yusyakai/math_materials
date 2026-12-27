(() => {
const { C, num } = MA, M = MA.math['m1-root-location'];
const S = s => M.solve(s.goal, s.m), mk = b => b ? '○' : '×', big = b => b ? '〇' : '✕', col = b => b ? C.min : C.max;
const say = { pos: '異なる2つの正の解', split: '正の解と負の解を1つずつ', neg: '異なる2つの負の解', gt1: '異なる2つの解がともに1より大きい', split1: '1つは1より大きく、1つは1より小さい' };
MA.define({
  id: 'm1-root-location', subject: '1', unit: '二次関数',
  title: '二次方程式の解の配置',
  lead: '$m$ を動かして、放物線の<b>どこを見れば</b>解の場所が決まるかを見つけよう。',
  params: [
    { key: 'm', label: '$m$', name: 'm', min: -3, max: 4, step: 0.1, init: 3.6, marks: [-2, -1, 0, 1, 2, 3] },
    { key: 'goal', type: 'choice', label: '目的の配置', init: 'gt1', options: [['pos', 'ともに正'], ['neg', 'ともに負'], ['split', '正と負'], ['gt1', '1より大'], ['split1', '1をはさむ']] },
    { key: 'g', type: 'toggle', label: '条件ごとの $m$ の範囲を数直線で見る', init: true }
  ],
  layout: 'row',
  plots: [
    { ratio: .7, view: { x: [-7.2, 8.2], y: [-10.9, 6.6] }, draw(g, s) {
      const r = S(s), { k, side, m, top, fk } = r, bad = r.x.map(x => side === 0 ? !r.ok : !(side * (x - k) > 1e-9) || r.x.length < 2);
      if (side) g.vband(side > 0 ? k : -99, side > 0 ? 99 : k, { fill: '#0b7a75', fop: .09 });
      g.grid({ step: [1, 1] }).axes({ yticks: false });
      g.vline(k, { color: C.gold, w: 2 });
      if (side) g.vline(m, { color: C.accent, dash: true, w: 2 });
      g.fn(r.f, { w: 4 });
      if (side) g.seg([m, 0], [m, top], { color: C.sub, w: 5 });
      g.seg([k, 0], [k, fk], { color: C.gold, w: 6 });
      if (side) g.pt(m, top, { color: C.sub, r: 7, label: `頂点 ${big(r.okD)}`, bold: true, dir: top > 0 ? 'n' : 's' });
      g.pt(k, fk, { color: C.gold, r: 7, label: `f(${k}) ${big(r.okF)}`, bold: true, dir: (fk > 0 ? '' : 's') + (m > k ? 'w' : 'e') });
      if (side) g.text(m, 5.9, `軸 ${big(r.okA)}`, { color: C.accent, bold: true, dir: m > 2.8 ? 'w' : 'e' });
      r.x.forEach((x, i) => g.pt(x, 0, { color: bad[i] ? C.max : C.min, r: 9, label: r.x.length < 2 ? `重解 ${num(x)}` : num(x), bold: true, dir: i ? 'ne' : 'nw' }));
      if (side) g.text(side > 0 ? 8.1 : -7.1, -10.3, `解を置きたい範囲 x${side > 0 ? '>' : '<'}${k}`, { fixed: true, anchor: side > 0 ? 'r' : 'l', color: C.min, size: .9 });
    }, handles: s => [{ x: s.m, y: S(s).top, name: '頂点', move: x => ({ m: x }) }] },
    { ratio: .52, when: s => s.g, title: '横軸 $m$：太線は条件をみたす範囲',
      view: s => ({ x: [-6.7, 4.6], y: S(s).side ? [-.5, 3.85] : [-.5, 1.85] }), draw(g, s) {
      const r = S(s), R = M.ranges(s.goal), { k, side } = r, rows = side ? [['D', '判別式 D>0', C.sub, r.okD], ['A', `軸 m${side > 0 ? '>' : '<'}${k}`, C.accent, r.okA], ['F', `f(${k})>0`, C.gold, r.okF], ['all', '共通部分', C.min, r.ok]] : [['F', `f(${k})<0`, C.gold, r.okF], ['all', '目的の配置', C.min, r.ok]];
      const n = rows.length;
      R.all.forEach(([l, h]) => g.vband(Math.max(l, -3.2), Math.min(h, 4.4), { fill: '#0b7a75', fop: .1 }));
      g.seg([s.m, -.5], [s.m, n - .62], { color: C.ink, w: 2.5 });
      rows.forEach(([key, name, c, ok], i) => {
        const y = n - 1 - i;
        g.arrow([-3.2, y], [4.55, y], { color: C.gray, w: 1.5 });
        R[key].forEach(([l, h]) => { const a = Math.max(l, -3.2), b = Math.min(h, 4.4); g.seg([a, y], [b, y], { color: c, w: key === 'all' ? 11 : 7 }); [l, h].forEach(e => { if (Number.isFinite(e)) g.pt(e, y, { color: c, open: true, r: 7 }).text(e, y, num(e), { fixed: true, anchor: 'm', dy: g.fs * 1.15, color: C.ink }); }); });
        g.text(-6.65, y, `${name} ${big(ok)}`, { fixed: true, anchor: 'l', color: c, bold: true });
        g.pt(s.m, y, { color: ok ? c : C.gray, r: key === 'all' ? 9 : 6, open: !ok });
      });
      g.text(s.m, n - .3, `m=${num(s.m)}`, { fixed: true, anchor: 'm', bold: true, color: C.ink });
    }, handles: s => [{ x: s.m, y: 0, name: 'm', move: x => ({ m: x }) }] }
  ],
  formula: s => `$f(x)=x^2-2mx+m+2$、方程式 $f(x)=0$`,
  readout: s => {
    const r = S(s), { k, side } = r, x = r.x.map(v => num(v));
    const sol = ['解', r.x.length === 2 ? `$x=${x.join(',\\ ')}$` : r.x.length ? `重解 $x=${x[0]}$` : '実数解なし', col(r.ok)], end = [say[s.goal], r.ok ? '<b>なっている ○</b>' : '<b>なっていない ×</b>', col(r.ok)];
    const f = [`$f(${k})=${k ? '3-m' : 'm+2'}$`, `$${num(r.fk)}$（${side ? '正' : '負'}なら ○）→ ${mk(r.okF)}`, C.gold];
    return side ? [['$\\dfrac D4=m^2-m-2$', `$${num(r.D4)}$（正なら ○）→ ${mk(r.okD)}`, C.sub], ['軸 $x=m$', `$${num(s.m)}$（$${k}$ より${side > 0 ? '大き' : '小さ'}ければ ○）→ ${mk(r.okA)}`, C.accent], f, sol, end] : [f, sol, end];
  },
  cases: s => {
    const { k, side, kind, okD, okF, okA } = S(s);
    if (!side) return [{ when: `$f(${k})<0$`, then: `$${k}$ が2つの解の間に入る`, on: kind === 0 }, { when: `$f(${k})=0$`, then: `$${k}$ が解の1つになる`, on: kind === 1 }, { when: `$f(${k})>0$`, then: `2つの解は $${k}$ の同じ側か、異なる2つの実数解がない`, on: kind > 1 }];
    return [
      { when: `$f(${k})\\leqq 0$`, then: `$${k}$ が2つの解の間に入るか、解の1つになる`, on: !okF },
      { when: `$f(${k})>0,\\ D\\leqq 0$`, then: '重解か、実数解なし', on: okF && !okD },
      { when: `$f(${k})>0,\\ D>0$、軸 ×`, then: `ともに $${k}$ より${side > 0 ? '小さい' : '大きい'}`, on: okF && okD && !okA },
      { when: '3つとも成り立つ', then: '目的の配置', on: okF && okD && okA }];
  },
  questions: [
    { q: '「1より大」で $m=0$ から右へ動かす。目的の配置は、いつ始まり、いつ終わるだろう。始まるときと終わるときに、図ではそれぞれ何が起こっているか。', set: { goal: 'gt1', m: 0, g: false },
      a: '$2<m<3$ の間だけ。$m=2$ で頂点が $x$ 軸に届いて重解になり、そこから解が2つに分かれる。$m$ が増えると大きい解は右へ、<b>小さい解は左へ</b>動き、$m=3$ で小さい解が $1$ に着く。軸が右へ進んでいても終わりが来る。', show: { goal: 'gt1', m: 3 } },
    { q: '「$D>0$ と $f(1)>0$ を確かめたから、解はともに1より大きい」という答案がある。まちがいだと分かる $m$ を見つけ、答案に何が足りないか説明しよう。', set: { goal: 'gt1', m: 2.5, g: false },
      a: 'たとえば $m=-2$。$D>0$、$f(1)=5>0$ だが、解は $-4$ と $0$。放物線が $x=1$ より左で $x$ 軸と交わっても $f(1)>0$ になる。解が $1$ の右か左かを決めるのは<b>軸の位置</b>なので、軸 $m>1$ が必要。', show: { goal: 'gt1', m: -2 } },
    { q: '「正と負」では、判別式も軸も調べず $f(0)$ の符号だけで判定している。なぜそれで足りるのだろう。', set: { goal: 'split', m: -2.6, g: false },
      a: '下に凸の放物線は、左右の遠くでは必ず $x$ 軸より上にある。$x=0$ で軸より下なら、$0$ の左と右で1回ずつ $x$ 軸を横切るしかない。だから $D>0$ は自動的に成り立つ。軸は $0$ のどちら側でもよいので、条件にならない。', show: { goal: 'split', m: -3 } },
    { q: '3つの条件のうち<b>1つだけ</b>が×になる $m$ を、条件ごとに探そう。「1より大」と「ともに正」で、見つかり方はどう違うか。', set: { goal: 'gt1', m: 2.5, g: false },
      a: '「1より大」では3つともある（例：$m=1.5$ は $D$ だけ、$m=-2$ は軸だけ、$m=3.5$ は $f(1)$ だけ）。「ともに正」では $f(0)$ だけが×になる $m$ がない。$f(0)\\leqq 0$、つまり $m\\leqq -2$ なら軸も×だから。これは<b>この式だから</b>起こること。$x^2-2mx+6-m=0$ で $m=7$ とすると、$D>0$、軸 $7>0$ でも $f(0)=-1$ で、負の解がまじる。', show: { goal: 'gt1', m: 3.5 } }
  ],
  explain: `<h3>3つの条件は、それぞれ別の失敗を防ぐ</h3><p>下に凸の放物線 $y=f(x)$ と $x$ 軸の交点が、方程式 $f(x)=0$ の解である。「異なる2つの解がともに $k$ より大きい」ためには、次の3つが<b>すべて</b>必要になる。</p>
<table><tr><th>条件</th><th>図での意味</th><th>欠けると</th></tr><tr><td>$D>0$</td><td>頂点が $x$ 軸より下</td><td>交点が2つできない</td></tr><tr><td>軸 $>k$</td><td>2つの解のまん中が $k$ より右</td><td>2つとも $k$ の左に来ることがある</td></tr><tr><td>$f(k)>0$</td><td>$k$ が2つの解の間にない</td><td>$k$ が解の間に入る</td></tr></table>
<p>「ともに $k$ より小さい」なら、軸の条件だけを 軸 $<k$ に変える。$D$ と $f(k)$ の条件は同じ。</p>
<h3>$x^2-2mx+m+2=0$ では</h3><p>$\\dfrac D4=m^2-m-2=(m+1)(m-2)$、軸 $x=m$、$f(0)=m+2$、$f(1)=3-m$ だから</p>
<ul><li>ともに正：$(m<-1$ または $m>2)$、$m>0$、$m>-2$ の共通部分で $m>2$</li><li>ともに負：$(m<-1$ または $m>2)$、$m<0$、$m>-2$ の共通部分で $-2<m<-1$</li><li>ともに1より大きい：$(m<-1$ または $m>2)$、$m>1$、$m<3$ の共通部分で $2<m<3$</li><li>正と負：$f(0)<0$ から $m<-2$</li><li>1をはさむ：$f(1)<0$ から $m>3$</li></ul>
<h3>つまずきやすい所</h3><ul><li>「$k$ をはさむ」ときの条件は $f(k)<0$ の1つだけ。3つの条件を機械的に書かない。</li><li>$D>0$ と $D\\geqq 0$ を区別する。「異なる2つの」とあれば $D>0$、重解も含めるなら $D\\geqq 0$。</li><li>最後は3つの範囲を1本の数直線に重ね、<b>共通部分</b>をとる。1つの条件の範囲を答えにしない。</li></ul>`,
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
