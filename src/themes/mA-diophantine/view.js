(() => {
  const { C, prog } = MA, M = MA.math['mA-diophantine'];
  const pair = (x,y) => `(${x},${y})`;
  function steps(s) {
    const { x,y,points } = M.solve(s.n);
    return [
      '横も縦も整数の点を格子点という。青い直線上で、両座標が負でない格子点を探す。',
      'まず $x=0,1,2,3,4$ を順に試す。$n-3x$ が $5$ の倍数なら、$y$ は整数になる。',
      `この中で $y$ が整数になるのは $${pair(x,y)}$ だけ。$3x$ を $5$ で割った余りが $0,3,1,4,2$ と全部違うから。`,
      '2解の座標の差を $\\Delta x,\\Delta y$ とすると $3\\Delta x=-5\\Delta y$。$3$ と $5$ は互いに素なので $\\Delta x$ は $5$ の倍数。',
      y < 0 ? '最初から $y<0$。さらに右へ行くと $y$ は減るので、条件に合う点はない。'
        : y < 3 ? '右へ $5$ 進むと下へ $3$。次は $y<0$ になるので、条件に合うのはこの点だけ。'
        : `右へ $5$、下へ $3$ ずつ進む。軸の上も含め、$y\\geqq0$ の点は $${points.length}$ 個。`
    ];
  }
  function draw(g,s) {
    const {x,y,points} = M.solve(s.n);
    const line = u => M.height(s.n,u);
    g.rect(0,0,10,6,{fill:C.main,fop:.055,color:'none'});
    g.grid({step:1}).axes({xticks:[[5,'5']],yticks:[[3,'3']]});
    for (let i=0;i<=10;i++) for (let j=0;j<=6;j++)
      g.pt(i,j,{color:'#94a3b8',r:2.6});
    g.line([0,line(0)],[5,line(5)],{color:C.main,w:3});
    if (s.st <= 0) return;

    const scan = prog(s.st,1)*4;
    if (s.st < 2) for (let i=0;i<=scan;i++) {
      const v = line(i);
      g.seg([i,0],[i,v],{color:C.sub,dash:true,w:2});
      g.pt(i,v,{color:C.sub,r:6,open:true});
    }
    if (s.st <= 1) return;
    g.pt(x,y,{color:y<0 ? C.gray : C.max,r:8,open:y<0});
    if (s.st <= 2 || y<0) return;

    // 直角に進む矢印は座標差。線上の動点は二つの座標を同時に変える。
    const u = prog(s.st,3);
    const dx = 5*Math.min(1,2*u), dy = 3*Math.max(0,2*u-1);
    if (dx > 0) g.arrow([x,y],[x+dx,y],{color:C.sub,w:3});
    if (u >= .5) g.text(x+2.5,y,'+5',{fixed:true,dy:-g.fs,color:C.sub,bold:true});
    if (dy > 0) g.arrow([x+5,y],[x+5,y-dy],{color:C.min,w:3});
    if (u === 1) g.text(x+5,y-1.5,'−3',{fixed:true,anchor:'l',dx:8,color:C.min,bold:true});
    if (s.st <= 3) return;
    const progress = prog(s.st,4)*Math.max(1,points.length-1);
    for (let k=1;k<points.length;k++) if (k<=progress)
      g.pt(...points[k],{color:C.max,r:8});
    const pos = x+5*progress, h = line(pos);
    g.pt(pos,h,{r:8,color:h<0 ? C.gray : C.max,open:h<0});
  }

  MA.define({
    id:'mA-diophantine', subject:'A', unit:'数学と人間の活動', title:'一次不定方程式と格子点',
    lead:'格子点を一つ見つけ、横と縦に何目盛り進むと次の解になるかを調べる。',
    problem:'正の整数 $n$ に対し、$3x+5y=n$ を満たす $0$ 以上の整数の組 $(x,y)$ をすべて求めよ。',
    vary:'$n$（直線の位置を決める整数）を $1$ から $30$ まで',
    params:[
      { key:'n',label:'$n$',min:1,max:30,step:1,init:23,marks:[1,7,15,30] },
      { key:'st',type:'step',init:0,ms:1800,steps }
    ],
    plots:[{ratio:.85,view:{x:[-1,11.7],y:[-3.5,7.6],equal:true,pad:[10,12,10,12]},draw}],
    thumb:{st:4},
    readout(s) {
      const r = M.solve(s.n), rows=[];
      if(s.st>=2) rows.push(['最初の5列の格子点',`$${pair(r.x,r.y)}$`,C.sub]);
      if(s.st>=3) rows.push(['次の点', '$(x+5,y-3)$',C.min]);
      if(s.st>=4) rows.push(['解',r.points.length ? r.points.map(p=>`$${pair(...p)}$`).join('、') : 'なし',C.max]);
      return rows;
    },
    points:[
      '直線上の格子点が整数解。$0$ 以上なら、座標軸上の点も含める。',
      '$3x+5y=n$ の整数解が1組 $(u,v)$ なら、すべての整数解は $(u+5k,v-3k)$（$k$ は整数）。',
      '$u+5k\\geqq0$ と $v-3k\\geqq0$ を同時に満たす整数 $k$ を選ぶ。'
    ],
    exercises:[
      {level:'基本',q:'$2x+5y=17$ の $0$ 以上の整数解をすべて求めよ。',hint:'$y$ の偶奇を考える。',
        a:'$y$ は奇数で $0\\leqq y\\leqq3$。$y=1,3$ を代入して $(6,1),(1,3)$。'},
      {level:'基本',q:'$4x+6y=19$ に整数解があるか調べよ。',hint:'左辺の共通因数に注目する。',
        a:'左辺は必ず偶数だが、右辺は奇数。よって整数解はない。'},
      {level:'標準',q:'$4x+7y=56$ の正の整数解をすべて求めよ。',hint:'両辺を $4$ で割った余りを考える。',
        a:'$y$ は $4$ の倍数。$0<y<8$ より $y=4$ だけで、$(x,y)=(7,4)$。'},
      {level:'発展',q:'$0$ 以上の整数 $x,y$ を使って $3x+7y$ と表せない正の整数のうち、最大のものを求めよ。',
        hint:'連続する3個が表せれば、それぞれに $3$ を足していける。',
        a:'$11$ は $y=0,1$ のどちらでも表せない。$12=3\\times4$、$13=3\\times2+7$、$14=7\\times2$。以後は $3$ ずつ足せるので最大は $11$。'}
    ]
  });
})();
