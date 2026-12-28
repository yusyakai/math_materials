(() => {
  const { C, prog, num } = MA, M = MA.math['m1-conditions'];
  const solve = s => M.solve(s.a, s.c);
  const result = r => r.sufficient ? (r.necessary ? '必要十分条件' : '十分条件だが必要条件ではない')
    : (r.necessary ? '必要条件だが十分条件ではない' : '必要条件でも十分条件でもない');

  function steps(s) {
    const r = solve(s);
    return [
      '条件 $p$ を満たす実数全体を $P$、条件 $q$ を満たす実数全体を $Q$ とする。',
      `$|x|\\leqq a$ より ${s.a === 0 ? '$P$ は $0$ の1点' : '$-a\\leqq x\\leqq a$'}。$q$ は $${s.c ? '-2\\leqq x-1\\leqq2' : '|x|\\leqq2'}$ と同じ。`,
      r.sufficient ? '$P$ はすべて $Q$ に入る。$p\\Rightarrow q$ が成り立ち、$p$ は $q$ の十分条件。'
        : `$P$ のうち $Q$ の外にある点に注目。$x=${num(r.forward)}$ は $p$ を満たし $q$ を満たさない。`,
      r.necessary ? '逆向きにも調べる。$Q$ はすべて $P$ に入る。$q\\Rightarrow p$ より $p$ は $q$ の必要条件。'
        : `逆向きも調べる。$x=${num(r.reverse)}$ は $q$ を満たし $p$ を満たさない。よって $q\\Rightarrow p$ は偽。`,
      `$p\\Rightarrow q$ は${r.sufficient ? '真' : '偽'}、$q\\Rightarrow p$ は${r.necessary ? '真' : '偽'}。$p$ は $q$ の${result(r)}。`
    ];
  }
  function draw(g, s) {
    const r = solve(s), f = g.fs;
    const row = ([l,h], y, name, color, labels) => {
      g.arrow([-4.45,y], [4.6,y], { color: C.ink, w: 1.5 });
      g.text(-4.9,y,name,{fixed:true,bold:true,color});
      g.seg([l,y],[h,y],{color,w:7});
      const dy = (name === 'P' ? -1 : 1) * f * 1.3;
      const label = { fixed:true, dy, color, bold:true };
      if (l < h) {
        g.text(l,y,labels[0],{...label,anchor:'r',dx:2});
        if (g.X(h)-g.X(0) > f * 1.2) g.text(0,y,'0',{fixed:true,dy,size:.85});
      }
      g.text(h,y,l === h ? '0' : labels[1],{...label,anchor:l === h ? 'm':'l',dx:-2});
      for (const x of new Set([l,h])) g.pt(x,y,{color,r:6});
      if (l < 0 && h > 0) g.seg([0,y-.08],[0,y+.08],{w:2,color:C.ink});
    };
    const compare = (source, y, targetY, witness, color, u) => {
      for (const x of new Set(source)) {
        const end = y + u*(targetY-y);
        g.seg([x,y],[x,end],{color,dash:true,w:2});
        if (u < 1) g.pt(x,end,{r:5,color});
      }
      if (witness !== null && u === 1) {
        g.pt(witness,y,{r:10,open:true,color:C.max}).pt(witness,y,{r:4,color:C.max});
        g.text(witness,y,'反例',{fixed:true,dy:(y === 3 ? -2.5 : 2.5)*f,color:C.max,bold:true,size:.9});
      }
    };
    const p = prog(s.st,2), q = prog(s.st,3);
    if (p > 0 && s.st < 3) compare(r.p,3,1,r.forward,C.main,p);
    if (q > 0) compare(r.q,1,3,r.reverse,C.min,q);
    if (s.st >= 4 && r.forward !== null) compare([r.forward],3,1,r.forward,C.main,1);
    row(r.p,3,'P',C.main,['−a','a']);
    row(r.q,1,'Q',C.min,r.q.map(String));
  }
  const verdict = x => x === null ? '真' : `偽（反例 $x=${num(x)}$）`;
  MA.define({
    id: 'm1-conditions', subject: '1', unit: '集合と命題', title: '必要条件・十分条件と数直線',
    lead: '二つの条件が表す区間を重ね、命題とその逆を反例で判定する。',
    problem: s => `実数 $x$ について $p:|x|\\leqq a\\ (a\\geqq0)$、$q:${s.c ? '(x-1)^2' : 'x^2'}\\leqq4$ とする。$p$ は $q$ の必要条件か、十分条件か。`,
    vary: '$a$（原点から区間 $P$ の端までの距離）を $0$ から $4$ まで',
    params: [
      { key: 'c', type: 'choice', pick: true, label: '$q$ の中心', init: 1, options: [[1,'$1$'],[0,'$0$']] },
      { key: 'a', label: '$a$', min: 0, max: 4, step: .5, init: 1.5, marks: [0,1,2,3,4] },
      { key: 'st', type: 'step', init: 0, steps }
    ],
    plots: [{ ratio: .72, view: {x:[-5.3,4.9], y:[0,4], pad:[5,6,5,6]}, draw }],
    readout(s) {
      const r = solve(s), rows = [];
      if (s.st >= 2) rows.push(['$p\\Rightarrow q$',verdict(r.forward),C.main]);
      if (s.st >= 3) rows.push(['$q\\Rightarrow p$',verdict(r.reverse),C.min]);
      return rows;
    },
    thumb: { st: 4 },
    points: [
      '$p\\Rightarrow q$ が真なら、$p$ は $q$ の十分条件、$q$ は $p$ の必要条件。',
      '$P=Q$ なら、$p$ は $q$ の必要十分条件。',
      '命題が偽であることは、仮定を満たし結論を満たさない反例を1つ示せばよい。'
    ],
    exercises: [
      { level:'基本', q:'実数 $x$ について、$x>5$ は $x>2$ の必要条件か、十分条件か。', hint:'逆向きには $x=3$ を試す。',
        a:'$x>5$ なら $x>2$。逆は $x=3$ で偽。十分条件だが必要条件ではない。' },
      { level:'基本', q:'実数 $x$ について、$x^2\\leqq9$ は $|x|\\leqq3$ の必要条件か、十分条件か。', hint:'どちらの範囲も数直線に表す。',
        a:'ともに $-3\\leqq x\\leqq3$ を表すので必要十分条件。' },
      { level:'標準', q:'実数 $x$ について、$x^2<25$ は $-2<x<4$ の必要条件か、十分条件か。', hint:'$x^2<25$ の範囲の両端を調べる。',
        a:'$-2<x<4$ なら $-5<x<5$。逆は $x=-3$ で偽。必要条件だが十分条件ではない。' },
      { level:'発展', q:'$a\\geqq0$ とする。実数 $x$ について、$|x|\\leqq a$ が $-2<x<5$ の十分条件となる範囲と、必要条件となる範囲をそれぞれ求めよ。',
        hint:'端の $-2,5$ 自身は後の条件を満たさない。',
        a:'十分条件には $-2<-a$ かつ $a<5$ より $0\\leqq a<2$。必要条件には区間全体を覆うので $a\\geqq5$。$a=5$ も含む。' }
    ]
  });
})();
