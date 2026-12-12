// 렌즈 외곽의 계기 눈금, 광섬유 홍채와 여러 깊이의 조리개
function iris({ctx,t,e,mode='idle',mini,rand,p,rgb,glow,dot,line,motion=1,phase:s=t}) {
  const {cos,sin,PI}=Math, tau=2*PI;
  const m=mini?0:({idle:0,listening:3,thinking:6,speaking:9,writing:12}[mode]+motion-1);
  const q=(s*.64+.11)%1, pulse=.5+.5*sin(7*s),breath=.5+.5*cos(s*1.7);
  const aperture=[27+6*sin(t*1.3)-8*e,12+23*breath,22,33-10*e,29+5*breath,36-19*q,
    14+5*breath,13+21*pulse,22,12+20*e,20+11*pulse,15+10*e,22,19,22][m];
  const tilt=m===4?.48*sin(2*s):m===6?.45*sin(4*s):m===12?-.13+.09*(Math.floor(3*s)%4):.21*sin(t*.73);
  const pan=m===2?.45*sin(s):m===6?.45*cos(4*s):m===12?.45-.9*q:.25*cos(.55*t);
  const close=m===2?1-.91*Math.max(0,cos(2.15*s+.43))**24:1;
  const ring=(r,a,z=0)=>{
    const x=r*cos(a),y=r*sin(a)*close,v=z*cos(tilt)-y*sin(tilt);
    return p(x*cos(pan)-v*sin(pan),y*cos(tilt)+z*sin(tilt),x*sin(pan)+v*cos(pan));
  };
  const curve=(r,start,len,z,n=32)=>Array.from({length:n+1},(_,i)=>ring(r,start+i*len/n,z));
  for(const R of [76,79,88,98]) line(curve(R,0,tau,-6,128),.41,.5,.3);
  for(let i=0;i<120;i++){
    const a=i*tau/120+t*.17, major=i%5===0;
    if(m===13&&i>120*q)continue;
    if(m===8&&i%5===0){
      const d=8*Math.floor(s*5)%120;
      if(Math.abs(i-d)<9)line([ring(23,a,6),ring(97,a,0)],2,.96,.63);
    }
    if(m===10||m===13)line([ring(79,a,0),ring(m===13?98:85+18*e*sin(i*.4-7*s)**2,a,0)],1.6,.93,.42);
    line([ring(89,a,-5),ring(major?96:92,a,-5)],major?.8:.38,major?.82:.51,.2);
    if(i%10===0){
      line(curve(82,a,.39,-4),1.7,.53);
      line(curve(84,a,.13,-4),.48,.89,.52);
      const v=ring(99,a,-4);
      dot(v,.92,.85,.68);glow(v,6,.45);
    }
  }
  for(let i=0;i<12;i++){
    const a=i*tau/12-(m===7?s*1.97:t*.15);
    const blade=[...curve(75,a,.51,0,9),ring(aperture+4,a+1,13),ring(aperture+4,a+.49,13)];
    line(blade,.38,.41,.34,true);
    ctx.globalAlpha=.12;ctx.fillStyle=rgb(-.3);ctx.fill();ctx.globalAlpha=1;
    if(m===7||m===11||m===14){
      const power=m===14?+(i<=q*12):m===11?.6+e*.4:.5+.45*sin(4*s+i);
      line(blade,1.6,power,.61,true);
      ctx.globalAlpha=.34*power;ctx.fillStyle=rgb(.12);ctx.fill();ctx.globalAlpha=1;
    }
  }
  const count=mini?180:390;
  for(let j=0;j<count;j++){
    const a=j*tau/count+.1*t+sin(j*3)*.01;
    const len=(26+rand()*21)*(m===3?1-.29*q:m===11?.77+.27*sin(9*a-8*s):1);
    const intensity=.31+rand()*.51;
    const strand=[];
    for(let h=0;h<8;h++){
      const u=h/7;
      const r=aperture+u*len;
      const v=ring(r,a+.11*sin(u*PI)+.025*(rand()-.5),13-u*10);
      strand.push(v);
      if(rand()<.2) dot(v,rand()*.64,intensity,.56);
    }
    line(strand,.36,intensity*.78,rand()*.55-.31);
    if(j%9===0){
      const u=m===3||m===5?1-q:m===10||m===11?q:(t*.38+j*.632)%1;
      const glint=ring(aperture+u*len,a+.11*sin(u*PI),13-u*10);
      dot(glint,.77,.87,.82); glow(glint,3,.62);
    }
  }
  const rim=curve(aperture,0,tau,13,96);
  line(rim,2.4,.32,.15,true);line(rim,.72,.9,.63,true);
  ctx.save();
  ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='#040911';ctx.fill();ctx.restore();
  for(let j=0;j<6;j++) line(curve(aperture+1+j*1.6,0,tau,13-j*.14,96),1.5,.27/(1+j*.72),.06);
  const shine=ring(aperture*.62,-2.3,15);
  glow(shine,10,.69,.65);dot(shine,2.5,.92,1);dot(ring(aperture*.46,-2,15),1,.92,.98);
  line(curve(aperture-4,.38,.86,14),.67,.58,.42);
  if(m===3||m===5||m===6||m===10){
    const r=aperture+(74-aperture)*(m===10?q:1-q);
    line(curve(r,0,tau,10,80),1.41,.83,.67);
    if(m===5||m===6)for(let j=0;j<4;j++){
      const a=j*PI/2+(m===6?s*2:0);
      line([ring(r+10,a,11),ring(r-8,a,11)],2,.96,.94);
      line(curve(r-8,a-.15,.3,11),1.7,.83,.75);
    }
  }
  if(m===4||m===8||m===12){
    const k=m===4?sin(2*s):m===12?2*q-1:2*Math.floor(8*q)/7-1;
    const x=aperture*.73*k;
    const point=y=>ring(Math.hypot(x,y),Math.atan2(y,x),16);
    const y=aperture*.83*Math.sqrt(1-.70*k*k);
    line([point(-y),point(y)],1.43,.95,.53);glow(point(0),13,.89,.31);
    if(m===12)for(let j=0;j<13*q;j++){
      const xj=aperture*.7*(2*j/13-1), yj=(2+4*cos(j*5)**2);
      line([ring(Math.hypot(xj,yj),Math.atan2(-yj,xj),16),ring(Math.hypot(xj,yj),Math.atan2(yj,xj),16)],1.35,.9,.71);
    }
  }
  if(m===9){
    const opening=2+(pulse*.6+.45)*e*aperture*.69;
    const chord=Array.from({length:45},(_,i)=>[aperture*.76*cos(i*tau/44),opening*sin(i*tau/44)]);
    line(chord,1.7,.92,.75);glow([0,0],opening+4,.57);
  }
}

// 삼각형을 세분해 만든 입체 사막여우. 귀, 눈, 코가 서로 다른 깊이에 있습니다.
function fennec({ctx,t,e,mode='idle',mini,p,rgb,glow,line,dot,rand,motion=1,phase:h=t}) {
  const {cos,sin,PI,pow,max}=Math;
  const m=mini?0:({idle:0,listening:3,thinking:6,speaking:9,writing:12}[mode]+motion-1);
  const q=(h*.54+.12)%1, syllable=.5+.5*sin(8*h), twitch=cos(4*h)**12;
  const turn=m===4?.54*sin(2*h):m===6?.29*Math.tanh(4*sin(2*h)):m===11?.3*sin(h*4):m===12?.36-.72*q:.19*sin(t*.6);
  const nod=m===5?-.17+.06*sin(3*h):m===7?.26:m===10?.17*sin(h*6):m>=12?-.22+.08*sin(h*9):.1*cos(t*.84)+e*.085;
  const lean=m===1?.18*sin(h):m===3?.13*sin(2*h):m===6?.28*sin(h*2):m===8?.26:m===14?-.18:0;
  const mouth=m===9?3+12*e+3*syllable:m===10?1+9*syllable:m===11?4+6*e:0;
  for(const s of [1,-1]) {
    const blink=m===2?.18+.15*sin(h):m===8&&s===-1?.08:m===11?.36:
      1-.97*pow(max(0,cos(1.66*t+.63)),120);
    const ear=.12*sin(2.6*t+s*1.7)+.16*e;
    const flick=m===1?twitch*19:m===2?20:m===3?-13:m===4?(1+s*sin(h*2))*11:
      m===5?15+9*sin(h*4):m===7?-4:m===8?s*17:m===13?(s===1?1-q:q)*19:0;
    const face=([x,y,z])=>{
      const u=x*s, a=u*cos(turn)-z*sin(turn), b=u*sin(turn)+z*cos(turn);
      const c=y*cos(nod)-b*sin(nod);
      return p(a*cos(lean)-c*sin(lean),a*sin(lean)+c*cos(lean),b*cos(nod)+y*sin(nod));
    };
    const V=[[0,-53,8],[22,-49,11],[78+9*ear,-90+11*ear,-15],[73,-7,-16],
      [51,-23,25],[0,-18,48],[11,11,51],[60,0,29],[85,18,0],[64,29,9],
      [77,41,0],[31,55,27],[0,80,26],[0,49,65],[13,42,55],[0,58,64],
      [47,-19,-18],[68+5*ear,-69+7*ear,-9],[0,-4,-49],[43,20,-26],[0,51,-32]];
    if(m!==0){
      V[2]=[65+6*ear+.66*flick,-81+8*ear+flick*.84,-15+flick];
      V[17]=[58+5*ear+.55*flick,-65+flick*.59,-9+flick*.6];
    }
    V[12][1]+=mouth*.72;V[15][1]+=mouth*.58;
    const triangles=[
      [18,16,0],[18,19,16],[19,3,16],[19,8,3],[18,20,19],[20,12,19],
      [1,2,17],[1,17,16],[17,2,3],[17,3,16],[1,4,16],[16,4,3],[4,7,3],
      [0,1,5],[5,1,4],[5,4,6],[5,6,14],[5,14,13],[7,8,3],[7,9,8],[7,10,9],
      [7,11,10],[7,6,11],[11,6,14],[11,14,15],[11,15,12],[13,14,15]
    ];
    const mix=(v,w,k)=>v.map((x,j)=>x+(w[j]-x)*k);
    for(const [i,ids] of triangles.entries()) {
      const [a,b,c]=ids.map(j=>V[j]), path=[face(a),face(b),face(c)];
      const bright=i<6?.14:.36+rand()*.22;
      line(path,.52,bright,.15,true);
      ctx.globalAlpha=bright*.16;ctx.fillStyle=rgb(-.09);ctx.fill();ctx.globalAlpha=1;
      const N=mini?4:i<6?4:7;
      for(let row=1;row<=N;row++){
        const u=row/N, A=mix(a,b,u), B=mix(a,c,u);
        for(let col=0;col<=row;col++){
          const k=col/row, q=mix(A,B,k);
          q[2]+=sin(PI*u)*sin(PI*k)*3;
          const v=face(q);
          const pulse=.5+.5*sin(q[1]*.08+q[0]*.05-3*t);
          dot(v,.3+.34*rand(),bright*(.62+.75*pulse),rand()*.62);
          if(col && row%2===0)line([face(mix(A,B,(col-1)/row)),v],.22,bright*.5);
        }
      }
    }
    for(const ids of [[5,0,1,2,3,8,9,10,11,12],[1,17,16,4],[5,6,14,13],[15,12]]){
      line(ids.map(j=>face(V[j])),.91,.72,.31);
    }
    const eye=[];
    for(let j=0;j<34;j++){
      const a=2*PI*j/34;
      eye.push(face([32+18*cos(a),8-8*cos(a)+6*blink*sin(a),48-10*cos(a)]));
    }
    const glint=face([32,8,48]);
    glow(glint,21,.63*blink,.15);
    line(eye,1,.98,.68,true);
    ctx.globalAlpha=.8;ctx.fillStyle=rgb(.55);ctx.fill();ctx.globalAlpha=1;
    const gazeX=m===6?9*sin(h*4):m===7?6:m===12?10*(2*q-1):m===14?8*sin(h*4):0;
    const gazeY=m===7?-3.5:m>=12?2:0;
    if(blink>.45 && (m===4||m===6||m===7||m>=12)){
      const eyePos=face([32+s*gazeX,8-.38*s*gazeX+gazeY,50]);
      ctx.save();ctx.globalCompositeOperation='source-over';ctx.fillStyle='#04101b';
      ctx.beginPath();ctx.arc(eyePos[0],eyePos[1],3.4,0,PI*2);ctx.fill();ctx.restore();
      dot([eyePos[0]+1,eyePos[1]-1],.82,.97,1);
    }
    if(m>=3&&m<=5){
      for(let k=0;k<3;k++){
        const f=(q+k/3)%1,A=V[2],B=V[4],C=V[3];
        const point=v=>face(A.map((x,i)=>x*(1-f)+v[i]*f));
        line([point(B),point(C)],1.65,1-f*.7,.69);glow(point(B),11,.73);
      }
    }
    const nose=[face([0,43,68]),face([10,43,62]),face([0,52,67])];
    line(nose,1,.95,.14,true);
    if(mouth){
      const lip=[face([0,54,67]),face([13+3*e,56-(m===11?6:0),54]),face([6,56+mouth*.66,62]),face([0,56+mouth,64])];
      line(lip,1.55,.98,.7,true);
      ctx.save();ctx.globalCompositeOperation='source-over';ctx.fillStyle='#070712';ctx.fill();ctx.restore();
    }
    for(let i=0;i<3;i++){
      const f=(h*.98+i*.3+s*.14+1)%1;
      const extent=m===13||m===14?f:1;
      const v=face([22,34+i*4,48]), end=face([22+extent*(63+8*sin(t+i)),25+i*10+(m===11?12*sin(h*8+i):m===14?8*sin(f*13):0),30]);
      line([v,end],.39,.55,.37);dot(v,.87,.74,.84);
      if(m===13||m===14){line([v,end],1.1,.93,.54);dot(end,2,.97,.89);glow(end,12,.83);}
    }
    if(m===12||m===14){
      const trail=[];
      for(let i=0;i<=24;i++){
        const f=(m===12?q:1)*i/24;
        const x=m===12?s*(f*108-54):s*(f*78-39);
        const y=m===12?81+2*sin(f*81):81+7*sin(f*22+5*h);
        trail.push(face([x,y,14]));
      }
      line(trail,1.2,.95,.58);glow(trail.at(-1),10,.84);
    }
    for(const j of [0,2,4,8,10,11,12,14,17]){
      const v=face(V[j]);glow(v,7,.59);dot(v,1.05,.92,.86);
    }
  }
}
