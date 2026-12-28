(() => {
  const {C,prog}=MA, M=MA.math['m3-param-count'];
  function explain(a) {
    if (a<0) return '左辺は常に $0$ 以上。直線は曲線より下にあり、交点はない。';
    if (a===0) return '$x=0$ でだけ接する。右の枝は正のままなので、遠くにもう一つの交点はない。';
    if (a<4) return '3つの単調な区間で、それぞれ1回ずつ直線を横切る。';
    if (a===4) return '負の側に1点、$x=2$ で接する点が1点。接点は重ねて数えない。';
    return '正の側の最大値 $4$ を超える。負の側にだけ交点が1点ある。';
  }
  const steps=s=>[
    '左辺を $f(x)$ とおく。$y=f(x)$ と水平な直線 $y=a$ の交点の個数が、異なる実数解の個数。',
    '積を微分すると $f^{\\prime}(x)=x(2-x)e^{2-x}$。指数部分は正なので、符号は $x(2-x)$ で決まる。',
    '$x=0,2$ を境に導関数の符号は負、正、負。極小値は $f(0)=0$、極大値は $f(2)=4$。',
    '$x\\to-\\infty$ で $f(x)\\to\\infty$。右では $x^2$ より $e^x$ が速く増え、$f(x)=\\dfrac{e^2 x^2}{e^x}$ は正のまま $0$ に近づく。',
    explain(s.a),
    '交点の個数が変わる高さは $0$ と $4$。それぞれの高さで接する場合を別に数える。'
  ];
  function draw(g,s) {
    const {a,st}=s, u=prog(st,1), v=prog(st,2), w=prog(st,3);
    const roots=M.roots(a);
    g.axes({x:'',xticks:st>=2 && a!==-.5 ? [[2,'2']] : false,yticks:false,origin:false});
    g.text(g.x1,0,'x',{fixed:true,dx:.65*g.fs});
    if (v>0) {
      const guide={color:C.gray,w:1.8,dash:true,op:v};
      g.seg([2,0],[2,4],guide);
      if (a!==4) {
        g.seg([g.ux(g.X(0)+1.1*g.fs),4],[2,4],guide);
        if (v===1) g.text(0,4,'4',{fixed:true,dx:.55*g.fs,size:.85});
      }
    }
    const plot=(from,to,color)=>g.fn(M.value,{from,to,color,w:4,n:220});
    plot(g.x0,0,C.main);
    plot(0,2,v>0 ? C.min : C.main);
    plot(2,g.x1,C.main);
    if (u>0 && st<=1) {
      // 短い接線は傾きが急でも図から大きくはみ出さない長さにする。
      const x=-.55+4.55*u, y=M.value(x), m=M.slope(x), d=.85/Math.hypot(1,m);
      g.seg([x-d,y-d*m],[x+d,y+d*m],{color:C.sub,w:3}).pt(x,y,{color:C.sub});
    }
    if (v>0 && st<4) {
      g.pt(0,0,{color:C.min,r:6}).pt(2,4,{color:C.min,r:6});
    }
    if (w>0 && st<=3) {
      const x=2+(g.x1-2.2)*w;
      g.pt(x,M.value(x),{color:C.accent,r:6});
    }
    g.hline(a,{color:C.gold,dash:true,w:3});
    g.text(g.x0,a,a===4 && st>=2 ? 'y=4' : 'y=a',{fixed:true,anchor:'r',dx:-5,color:C.gold,bold:true});
    if (st>3) roots.forEach((x,i)=>{
      if (i<roots.length*prog(st,4)) g.pt(x,a,{r:8,color:C.max});
    });
  }
  MA.define({
    id:'m3-param-count',subject:'3',unit:'微分法の応用',title:'文字定数を含む方程式の解の個数',
    lead:'指数関数を含む方程式を水平線と曲線の交点に読み替え、極値と極限を使って場合分けする。',
    problem:'実数 $a$ の値によって、方程式 ${x^2e^{2-x}=a}$ の異なる実数解の個数を調べよ。',
    vary:'$a$（水平な直線の高さ）を $-1$ から $6$ まで',
    params:[
      {key:'a',label:'$a$',min:-1,max:6,step:.5,init:2.5,marks:[-1,0,4,6]},
      {key:'st',type:'step',init:0,steps,ms:i=>i===1?2400:1500}
    ],
    plots:[{ratio:.85,view:(s,w)=>({x:[-1.25,7.25],y:[-1.6,7],pad:[12,w<500?23:34,14,w<500?46:72]}),draw}],
    thumb:{st:4},
    readout(s) {
      const rows=[];
      if (s.st>=2) rows.push(['極小値','$f(0)=0$',C.min],['極大値','$f(2)=4$',C.main]);
      if (s.st>=4) rows.push(['異なる実数解',`$${M.roots(s.a).length}$ 個`,C.max]);
      return rows;
    },
    cases:s=>s.st<5 ? {groups:[]} : [
      {when:'$a<0$',then:'0個',on:s.a<0},
      {when:'$a=0$',then:'1個',on:s.a===0},
      {when:'$0<a<4$',then:'3個',on:s.a>0 && s.a<4},
      {when:'$a=4$',then:'2個',on:s.a===4},
      {when:'$a>4$',then:'1個',on:s.a>4}
    ],
    points:[
      '文字定数を一方に集め、曲線と水平線の交点を数える。',
      '極値に加えて、定義域の両端での極限と、その値を実際にとるかを調べる。',
      '異なる実数解を数えるとき、接点は1個とする。'
    ],
    exercises:[
      {level:'基本',q:'$xe^{1-x}=1$ の異なる実数解の個数を求めよ。',hint:'左辺が最大になる場所を求める。',
        a:'左辺の導関数は $(1-x)e^{1-x}$。$x=1$ でだけ最大値 $1$ をとるので1個。'},
      {level:'基本',q:'$xe^{1-x}=\\dfrac12$ の異なる実数解の個数を求めよ。',hint:'$x=0,1$ の値と、右端の極限を見る。',
        a:'左辺は $x=1$ まで増加し、その後減少する。原点から最大値 $1$ までに1個、そこから $0$ に近づく間に1個で計2個。'},
      {level:'標準',q:'方程式 $\\log x=bx$ が異なる2実根をもつ実数 $b$ の範囲を求めよ。対数は自然対数とする。',
        hint:'$x>0$ で両辺を $x$ で割る。',
        a:'$\\dfrac{\\log x}{x}$ の導関数は $\\dfrac{1-\\log x}{x^2}$。$x=e$ で最大値 $\\dfrac1e$、左端で $-\\infty$、右端で正の側から $0$ に近づく。よって $0<b<\\dfrac1e$。'},
      {level:'発展',q:'実数 $c$ に対し、方程式 $e^x=cx^2$ の異なる実数解の個数を調べよ。',
        hint:'$c>0$ なら $x^2e^{2-x}=\\dfrac{e^2}{c}$ に変形する。',
        a:'$c\\leqq0$ なら0個。$c>0$ のとき $\\dfrac{e^2}{c}$ と $4$ を比べ、$0<c<\\dfrac{e^2}{4}$ なら1個、$c=\\dfrac{e^2}{4}$ なら2個、$c>\\dfrac{e^2}{4}$ なら3個。'}
    ]
  });
})();
