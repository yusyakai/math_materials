(() => {
  const { C,prog }=MA, M=MA.math['mB-lattice-points'];
  const solve=s=>M.count(s.n,s.incl);
  const steps=s=>[
    '格子点は、両座標が整数の点。方眼の1目盛りを $1$ とする。'+(s.incl?'実線の上も数える。':'破線の上は数えない。'),
    '格子点を $k=|x|+|y|$ の値で分ける。$k=0$ は原点だけ。$k>0$ では同じ値の点が正方形の周に並ぶ。',
    '外側の周で考える。右上の辺は $y=k-x$。上端を除き右端を含めると、$x=1,\\ldots,k$ の $k$ 個。',
    '時計回りに各辺の始点を除き、終点を含める。頂点も1回ずつ数え、1周に $4k$ 個。',
    s.incl ? '原点を1個と数えてから、$k=1$ から $n$ まで順に $4k$ 個ずつ足す。'
      : '外側の周は除く。原点に $k=1$ から $n-1$ までの分を足す。$n=1$ なら原点だけ。',
    s.incl ? '$1+2+\\cdots+n=\\dfrac{n(n+1)}{2}$ より、全部で $1+2n(n+1)$ 個。'
      : '$1$ から $n-1$ までの和は $\\dfrac{(n-1)n}{2}$。原点も含めて $1+2(n-1)n$ 個。'
  ];
  function draw(g,s) {
    const {n,st,incl}=s, {last}=solve(s);
    const colors=[C.main,C.sub,C.min,C.max];
    const square=k=>[[0,k],[k,0],[0,-k],[-k,0]];
    g.grid({step:1}).axes({xticks:false,yticks:false,origin:false});
    g.poly(square(n),{color:C.gray,dash:!incl,w:2.6,fill:C.main,fop:.045});
    g.text(n,0,'n',{fixed:true,dx:.7*g.fs,dy:-.8*g.fs,bold:true});
    for (let k=1; k<n; k++) {
      g.poly(square(k),{color:C.gray,op:.5*prog(st,1),w:1.6});
    }
    g.pt(0,0,{color:st>0 ? C.max : C.gray,r:st>0 ? 7 : 4});
    const edge=prog(st,2)*n, around=3*n*prog(st,3);
    const layers=Math.floor(last*prog(st,4));
    for (let k=1; k<=n; k++) {
      M.sides(k).forEach((side,j)=>side.forEach(([x,y],i)=>{
        const outer=k===n;
        const focus=st>1 && st<=3 && outer && (j===0 ? i<edge : (j-1)*n+i<around);
        const counted=st>3 && k<=layers;
        const color=focus ? colors[j] : counted ? (k%2 ? C.main : C.min) : C.gray;
        // 実線の周が点で切れて破線に見えないよう、ふちどりのない点で描く。
        if (outer && !incl) g.pt(x,y,{color,r:focus ? 7 : 3.6,open:true});
        else g.circle([x,y],(focus ? 7 : counted ? 5.5 : 3.6)*g.u/g.kx,{n:16,color:'none',fill:color,fop:1});
      }));
    }
  }
  MA.define({
    id:'mB-lattice-points',subject:'B',unit:'数列',title:'格子点の個数',
    lead:'格子点を正方形の周ごとに分け、頂点を二重に数えずに等差数列の和を使う。',
    problem:s=>`正の整数 $n$ に対し、$|x|+|y|${s.incl?'\\leqq':'<'} n$ を満たす格子点 $(x,y)$ の個数を求めよ。`,
    vary:'$n$（原点から外側の正方形の頂点までの距離）を $1$ から $7$ まで',
    params:[
      {key:'incl',type:'choice',pick:true,label:'境界',init:true,options:[[true,'含む'],[false,'含まない']]},
      {key:'n',label:'$n$',min:1,max:7,step:1,init:4,marks:[1,7]},
      {key:'st',type:'step',init:0,ms:i=>i===3 || i===4 ? 2100 : 1100,steps}
    ],
    plots:[{ratio:.85,view:({n})=>{
      const edge=n*1.18+.35;
      return {x:[-edge,edge],y:[-edge,edge],equal:true,pad:[12,12,12,12]};
    },draw}],
    thumb:{st:3},
    table(s,on) {
      if (s.st<3) return;
      const {last,total}=solve(s);
      const rows=[['外側の周だけ',{calc:'rim',label:'$4n$',value:`$${4*s.n}$ 個`}]];
      if (s.st>=4) {
        const addends=Array.from({length:last},(_,i)=>4*(i+1));
        const sum=addends.length ? '1+'+addends.join('+') : '1';
        rows.push(['条件を満たす点',{calc:'sum',label:'総数',value:`$${total}$ 個`}]);
        return {head:['対象','個数'],rows,note:on('sum') ? `原点から順に $${sum}$` : ''};
      }
      return {head:['対象','個数'],rows};
    },
    points:[
      '$|x|+|y|=k$ 上の格子点は、$k=0$ なら1個、正の整数 $k$ なら $4k$ 個。',
      '正の整数 $n$ に対し、$|x|+|y|\\leqq n$ なら $1+2n(n+1)$ 個。',
      '$|x|+|y|<n$ なら外側の $4n$ 個を除いて $1+2n(n-1)$ 個。'
    ],
    exercises:[
      {level:'基本',q:'$|x|+|y|=8$ を満たす格子点は何個か。',hint:'各辺で片端だけを数える。',
        a:'各辺に $8$ 個ずつ割り当て、$4\\times8=32$ 個。'},
      {level:'基本',q:'$|x|+|y|<9$ を満たす格子点は何個か。',hint:'絶対値の和がとる最大の整数を決める。',
        a:'$k=8$ までなので $1+4(1+\\cdots+8)=145$ 個。'},
      {level:'標準',q:'$3\\leqq|x|+|y|\\leqq8$ を満たす格子点は何個か。',hint:'内側の境界を残す。',
        a:'$k=3$ から $8$ の6周を足し、$4\\times\\dfrac{(3+8)\\times6}{2}=132$ 個。'},
      {level:'発展',q:'$x>0,y>0,x+y\\leqq12$ をすべて満たす格子点は何個か。',hint:'$x+y=k$ の両端は座標軸上にある。',
        a:'$k=2,\\ldots,12$。各線分で $x=1,\\ldots,k-1$ だから、$1+2+\\cdots+11=66$ 個。'}
    ]
  });
})();
