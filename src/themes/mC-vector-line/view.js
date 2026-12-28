(() => {
  const { C,prog,frac }=MA, M=MA.math['mC-vector-line'], { O,A,B }=M;
  const steps=s=>[
    '基準点を $\\mathrm{O}$ とし、直線上の点を $\\mathrm{P}$ とする。$\\mathrm{A}$ からの向きと長さに注目する。',
    '異なる2点を結ぶ $\\overrightarrow{AB}$ は零ベクトルではない。これを直線の方向ベクトルに選ぶ。',
    '同一直線上なので $\\overrightarrow{AP}=t\\overrightarrow{AB}$ と書ける。'+(s.t<0 ? '負の倍率なら逆向き。' : s.t===0 ? '倍率が $0$ なら始点に重なる。' : '正の倍率なら同じ向き。'),
    '$\\mathrm{O}$ から $\\mathrm{A}$ を経て $\\mathrm{P}$ へ進む。$\\overrightarrow{OP}=\\overrightarrow{OA}+\\overrightarrow{AP}$。',
    'したがって $\\overrightarrow{OP}=\\overrightarrow{OA}+t\\overrightarrow{AB}$。$t$ が実数全体を動くと直線全体を通る。',
    '$t=0$ が $\\mathrm{A}$、$t=1$ が $\\mathrm{B}$。両端を含む線分を表す範囲は $0\\leqq t\\leqq1$。'
  ];
  function draw(g,s) {
    const {t,st}=s, {point:P}=M.locate(t);
    const p=prog(st,1), q=prog(st,2), r=prog(st,3), u=prog(st,4), v=prog(st,5);
    g.line(A,B,{color:C.gray,dash:true,w:2.2});
    if (v>0) g.seg(A,B,{w:7,color:C.gold,op:v});
    if (p>0 && v===0) {
      const factor=st<=1 ? p : 1+q*(t-1);
      const end=M.at(A,B,factor);
      g.arrow(A,end,{w:4.8,color:st<=1 ? C.main : C.max});
    }
    if (r>0) g.arrow(O,M.at(O,A,r),{w:4,color:u>0 && t===0 ? C.min : C.sub});
    if (u>0 && t!==0) g.arrow(O,M.at(O,P,u),{w:4,color:C.min});
    g.pt(...O,{label:'O',dir:'s',keep:true,color:C.ink});
    const name=(Q,label,color)=>{
      g.text(...Q,label,{fixed:true,dx:-.45*g.fs,dy:-19-.54*g.fs,color,bold:true});
    };
    if (t!==0) {g.pt(...A,{color:C.ink,r:5});name(A,'A',C.ink);}
    if (t!==1) {g.pt(...B,{color:C.ink,r:5});name(B,'B',C.ink);}
    g.pt(...P,{color:C.max,r:7});
    name(P,t===0 ? 'P=A' : t===1 ? 'P=B' : 'P',C.max);
  }
  MA.define({
    id:'mC-vector-line',subject:'C',unit:'平面上のベクトル',title:'直線のベクトル方程式',
    lead:'方向ベクトルの実数倍と位置ベクトルをつなぎ、直線から線分を切り出す条件を求める。',
    problem:'異なる2点 $\\mathrm{A},\\mathrm{B}$ を通る直線のベクトル方程式を求めよ。線分 $\\mathrm{AB}$ を表す媒介変数の範囲も求めよ。',
    vary:'$t$（$\\mathrm{A}$ から進む向きと長さを決める倍率）を $-1$ から $2$ まで',
    params:[
      {key:'t',label:'$t$',min:-1,max:2,step:.25,init:.5,marks:[-1,0,1,2],show:v=>frac(v)},
      {key:'st',type:'step',init:0,steps,ms:1450}
    ],
    plots:[{ratio:.8,view:{x:[-7.2,7],y:[-1.15,8.35],equal:true},draw,
      handles:s=>{
        const [x,y]=M.locate(s.t).point;
        return [{x,y,name:'直線上の点 P',move:(a,b)=>({t:M.parameter(a,b)})}];
      }}],
    thumb:{st:4},
    table(s,on) {
      if (s.st<4) return;
      const [a,b]=M.locate(s.t).weights;
      return {title:'$\\overrightarrow{AB}=\\overrightarrow{OB}-\\overrightarrow{OA}$ を代入',head:['項','係数'],rows:[
        ['$\\overrightarrow{OA}$',{calc:'first',label:'$1-t$',value:`$${frac(a)}$`}],
        ['$\\overrightarrow{OB}$',{calc:'second',label:'$t$',value:`$${frac(b)}$`}]
      ],note:on('first') && on('second') ? '係数の和は常に $1$。両方が $0$ 以上なら線分上。' : ''};
    },
    cases:s=>s.st<5 ? {groups:[]} : [
      ['t<0','A側の延長上'],['t=0','Aに一致'],['0<t<1','線分の内部'],['t=1','Bに一致'],['t>1','B側の延長上']
    ].map(([when,then],i)=>({when:`$${when}$`,then,on:i===M.locate(s.t).region+2})),
    points:[
      '直線 $\\mathrm{AB}$ は $\\overrightarrow{OP}=\\overrightarrow{OA}+t\\overrightarrow{AB}$（$t$ は実数）。',
      '$\\overrightarrow{OP}=(1-t)\\overrightarrow{OA}+t\\overrightarrow{OB}$。二つの係数の和は $1$。',
      '線分 $\\mathrm{AB}$ なら $0\\leqq t\\leqq1$。半直線 $\\mathrm{AB}$ なら $t\\geqq0$。'
    ],
    exercises:[
      {level:'基本',q:'$\\mathrm{A}(1,-2),\\mathrm{B}(5,1)$ を通る直線のベクトル方程式を求めよ。',
        hint:'$\\mathrm{B}$ の座標から $\\mathrm{A}$ の座標を引く。',
        a:'$\\overrightarrow{AB}=(4,3)$ なので $(x,y)=(1,-2)+t(4,3)$（$t$ は実数）。'},
      {level:'基本',q:'$\\mathrm{A}(-3,2),\\mathrm{B}(9,10)$ を結ぶ線分を $1:3$ に内分する点を求めよ。',
        hint:'$\\mathrm{A}$ から全体の何倍進むかを考える。',
        a:'$t=\\dfrac14$ だから $(-3,2)+\\dfrac14(12,8)=(0,4)$。'},
      {level:'標準',q:'$\\mathrm{P}(5,7)$ は $\\mathrm{A}(2,1),\\mathrm{B}(4,5)$ を結ぶ線分上にあるか。',hint:'二つの成分で同じ $t$ となるか、範囲にも注目する。',
        a:'$(3,6)=t(2,4)$ より $t=\\dfrac32>1$。直線上にあるが、線分外。'},
      {level:'発展',q:'$(x,y)=(1,1)+t(2,1)$ と $(x,y)=(5,0)+s(-1,1)$ の交点を求めよ。',
        hint:'二つの媒介変数を区別して成分を等置する。',
        a:'$1+2t=5-s$ と $1+t=s$ から $t=1,s=2$。交点は $(3,2)$。'}
    ]
  });
})();
