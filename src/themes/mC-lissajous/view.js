(() => {
  const {C,prog,num,frac}=MA, M=MA.math['mC-lissajous'];
  const time=j=>j===0 ? '0' : j===24 ? '\\pi' : `${frac(j/24)}\\pi`;
  function steps(s) {
    const sine=s.mode==='sin';
    return [
      '橙色の点が今の位置。青い線は $t=0$ から今までに通った部分を表す。',
      '残りも $2\\pi$ までたどる。横の振動が1往復する間に、縦の振動は2往復する。',
      '$x=\\sin t$ より $-1\\leqq x\\leqq1$。白丸は $\\pi-t$ の点で横座標が同じ。負の角には $2\\pi$ を足す。',
      sine ? '$y=2\\sin t\\cos t=2x\\cos t$。$t$ を $\\pi-t$ に替えると $\\cos t$ の符号が反転し、高さも反転する。'
        : '$y=\\cos 2t=1-2\\sin^2t$。$t$ を $\\pi-t$ に替えても、高さは変わらず2点は重なる。',
      sine ? '$\\cos^2t=1-x^2$ より $y^2=4x^2(1-x^2)$。正負いずれの枝も、同じ横座標をもつ時刻の組でたどれる。'
        : '$y=1-2x^2$。$\\sin t$ は $-1$ から $1$ までのすべての値をとるので、この範囲の放物線をたどる。',
      sine ? '$x=-1,0,1$ では $y=0$ だけ。$0<|x|<1$ では縦線と2点で交わり、$y$ は一つに決まらない。'
        : 'どの $-1\\leqq x\\leqq1$ でも、縦線との交点は1個。行きと帰りで同じ曲線をたどる。'
    ];
  }
  function draw(g,s) {
    const {j,st,mode}=s, f=t=>M.point(t,mode);
    const t=M.angle(j), [x,y]=f(t), [,other]=f(M.angle(M.partner(j)));
    const trace=t+(M.period-t)*prog(st,1);
    g.axes({xticks:false,yticks:false,origin:false});
    if (trace>0) g.param(f,{from:0,to:trace,n:384,w:4,color:C.main});
    if (st>0 && st<1) g.pt(...f(trace),{color:C.min,r:7});
    const p=prog(st,2);
    if (p>0) {
      g.seg([x,y+p*(-1.04-y)],[x,y+p*(1.04-y)],{color:C.sub,dash:true,w:2.5});
      g.pt(x,0,{color:C.sub,r:4});
    }
    if (st>=2) {
      // 白丸は同じ横座標の相手。高さが一致するときは動点を囲む輪になる。
      g.pt(x,other,{color:C.min,r:Math.abs(y-other)<1e-9 ? 11 : 7,open:true});
    }
    if (st>4 && mode==='sin') {
      for (const a of [-1,0,1]) if (Math.abs(a-x)>.08)
        g.pt(a,0,{color:C.gold,r:5});
    }
    g.pt(x,y,{color:C.max,r:7});
  }
  MA.define({
    id:'mC-lissajous',subject:'C',unit:'式と曲線',title:'リサージュ曲線',
    lead:'横と縦の振動から軌跡を求め、同じ横座標で高さが一つに決まるかを調べる。',
    problem:s=>`$x=\\sin t,\\ y=${s.mode==='sin'?'\\sin':'\\cos'} 2t$ $({0\\leqq t\\leqq2\\pi})$ の軌跡を求め、$x$ に対して $y$ が一つに決まるか調べよ。`,
    vary:'$t$（点の位置を決める角）を $0$ から $2\\pi$ まで',
    params:[
      {key:'mode',type:'choice',pick:true,label:'縦の振動',init:'sin',options:[['sin','$\\sin 2t$'],['cos','$\\cos 2t$']]},
      {key:'j',label:'$t$',name:'t',min:0,max:48,step:1,init:28,marks:[[0,'0'],[12,'π/2'],[24,'π'],[36,'3π/2'],[48,'2π']],show:time},
      {key:'st',type:'step',init:0,steps,ms:i=>i===1?2600:1250}
    ],
    plots:[{ratio:.8,view:{x:[-1.32,1.32],y:[-1.28,1.28],equal:true},draw}],
    thumb:{st:3},
    table(s,on) {
      if (s.st<2) return;
      const j=M.partner(s.j), [x]=M.point(M.angle(s.j),s.mode);
      const values=M.heights(x,s.mode);
      return {title:'同じ横座標で比較（小数第3位まで）',head:['角','$x$','$y$'],rows:[s.j,j].map((i,k)=>{
        const [a,b]=M.point(M.angle(i),s.mode);
        return [`$${time(i)}$`,`$${num(a,3)}$`,{calc:'y'+k,label:'高さ',value:`$${num(b,3)}$`}];
      }),note:on('y0') && on('y1') ? (s.j===j ? '二つの角が一致する。' : values.length===1 ? '二つの点が重なる。' : '高さの符号が反対になる。') : ''};
    },
    readout(s) {
      if (s.st<4) return [];
      const x=M.point(M.angle(s.j),s.mode)[0];
      const rows=[['軌跡',s.mode==='sin'?'$y^2=4x^2(1-x^2)$':'$y=1-2x^2$',C.main],['範囲','$-1\\leqq x\\leqq1$']];
      if (s.st>=5) rows.push(['今の縦線との交点',`$${M.heights(x,s.mode).length}$ 個`,C.min]);
      return rows;
    },
    points:[
      '媒介変数を消去したら、座標の範囲と、式を満たす点をすべて通るかを調べる。',
      '同じ $x$ で異なる $y$ があれば、軌跡は $x$ の関数のグラフにはならない。',
      '$\\sin(\\pi-t)=\\sin t$、$\\cos(\\pi-t)=-\\cos t$。'
    ],
    exercises:[
      {level:'基本',q:'$x=\\sin 2t,y=\\sin t$ で $t=\\dfrac{\\pi}{3}$ のときの点を求めよ。',hint:'$2t$ と $t$ を別々に代入する。',
        a:'$\\sin\\dfrac{2\\pi}{3}=\\sin\\dfrac{\\pi}{3}=\\dfrac{\\sqrt3}{2}$ より、点は $\\left(\\dfrac{\\sqrt3}{2},\\dfrac{\\sqrt3}{2}\\right)$。'},
      {level:'基本',q:'$x=\\cos t,y=\\cos 2t$ $({0\\leqq t\\leqq2\\pi})$ の軌跡を求めよ。',hint:'余弦の2倍角の公式を使う。',
        a:'$\\cos 2t=2\\cos^2t-1$ だから、放物線 $y=2x^2-1$ の $-1\\leqq x\\leqq1$ の部分。'},
      {level:'標準',q:'$x=2\\sin t,y=3\\sin 2t$ で、$|y|$ の最大値とそのときの $x$ を求めよ。',
        hint:'$|\\sin 2t|=1$ となるときの $\\cos 2t$ に注目する。',
        a:'最大値は $3$。このとき $\\cos 2t=0$ なので $\\sin^2t=\\dfrac12$。よって $x=\\pm\\sqrt2$。'},
      {level:'発展',q:'$x=\\sin t,y=\\sin\\left(2t+\\dfrac{\\pi}{4}\\right)$ $({0\\leqq t\\leqq2\\pi})$ で、高さが一意に決まる $x$ の値を求めよ。',
        hint:'$t$ と $\\pi-t$ の高さの差を求める。',
        a:'同じ $x$ を与える角は周期を除いて $t,\\pi-t$。高さの差は加法定理より $\\sqrt2\\sin 2t$。これが $0$ となるのは $x=-1,0,1$ のとき。'}
    ]
  });
})();
