// 다층 신경망, 회전하는 신호 궤도와 비동기 패킷
function kara({t,e,p,dot,line,glow,rand,core,ctx,rgb,mini,mode,motion:m,phase:f}) {
  const {sin,cos,sqrt,PI} = Math, tau = PI*2;
  const idle=mode==='idle', hear=mode==='listening', think=mode==='thinking',
        talk=mode==='speaking', write=mode==='writing';
  const wave=(x,k=8)=>(.5+.5*cos(x))**k;
  const beat=sin(1.6*f), sweep=2.6*f;
  const turn = (a,b,r) => p(r*cos(a)*cos(b),r*sin(b),r*sin(a)*cos(b));
  const orbit = (a,r,k,b) => {
    const x=r*cos(a), y=r*sin(a)*cos(k);
    return p(x*cos(b)-y*sin(b), x*sin(b)+y*cos(b),r*sin(a)*sin(k));
  };
  glow([0,0],112,.21,-.3);
  for (let i=0; i<560; i++) {
    const a=rand()*tau+t*.07, r=27+rand()*87, f=rand();
    const v=turn(a,Math.asin(rand()*2-1),r);
    dot(v,.16+f**4*.48,.2+.35*sin(i*2+t*1.8)**2,rand()*.7);
  }
  for (let j=0;j<15;j++) {
    let r=74+rand()*29, b=rand()*tau+t*.057, k=rand()*1.62;
    const d=j%2 ? 1:-1;
    if(idle && m===2){b+=d*f*.36;k+=.25*cos(f+j)}
    if(hear){
      if(m===1) r-=12*wave(j*.38-sweep);
      if(m===2) {b=b*.16-.5+.22*beat;k=1.1+.3*sin(j)}
      if(m===3) {b=d*.47+.2*beat;k=1.2+.2*sin(f+j)}
    }
    if(think && m===2) b=d*(.3+f*.68);
    if(talk && m===3) {r=68+40*((f*.85+j/15)%1);b=d*.4}
    if(write) b=m===1?.08:m===2?j*.18+f*.3:PI/2;
    const start=rand()*tau+d*t*(.16+.14*rand());
    const span=.42+rand()*4.7;
    const arc = (l,len,R) => Array.from({length:65},(_,i)=>orbit(l+len*i/64,R,k,b));
    line(arc(start,span,r),.33,.26,.13);
    if (j%2) {
      line(arc(start,.34,r),.86,.52,.27);
      line(arc(start,.16,r+1.7),.22,.85,.1);
      for(let i=0;i<19;i++) {
        const a=start-.019*i;
        line([orbit(a,r,k,b),orbit(a,r+1.7,k,b)],.38,.32);
      }
    }
    const v = orbit(start,r,k,b);
    glow(v,6,.4);
    dot(v,.97,.88,.84);
  }
  const nets=[];
  for (let j=0;j<3;j++) {
    const n=[252,168,80][j], R=[79,54,33][j], pts=[];
    for(let i=0;i<n;i++) {
      const angle=i*2.39996323+(j===1?-.21:.17)*t+.085*rand();
      const lat=Math.asin(2*(i+.5)/n-1)+.12*(rand()-.5);
      let radius=R*(.85+rand()*.16+.06*sin(6*angle+8*lat+t));
      let flash=0;
      if(idle) {
        if(m===1)radius*=1+.056*sin(1.6*f-j*.67);
        if(m===3)flash=wave(4*angle+6*lat-f*1.6,24);
      }else if(hear){
        flash=m===1?wave(j*2.1-sweep):m===2?wave(angle+2.4-.34*beat,5):wave(2*angle-.64*beat,6);
        radius-=flash*(8+e*14);
      }else if(think){
        flash=m===1?wave(4*angle+lat*3-sweep):m===2?wave(2*angle+lat*7+(j===1?-1:1)*sweep):wave(j*2+f*5);
        radius+=m===3?13*flash:7*flash;
      }else if(talk){
        flash=m===1?wave(j*2+sweep):m===2?wave(lat*9+f*8):wave(3*angle-sweep);
        radius+=e*(6+15*flash);
      }else{
        flash=m===1?wave(2*lat-f*2+3):m===2?wave(angle-f*3-4*lat):wave(j*2-sweep);
        radius+=flash*8;
      }
      const v=turn(angle,lat,radius);
      const front=.55+.44*v[2]/R;
      const hot=.5+.5*sin(6*angle-4*t+12*lat)+flash*.7;
      pts.push(v);
      for (let step of (j===0?[8,13,21,34]:[5,8,13,21])) {
        if (i<step) continue;
        const u=pts[i-step];
        const dist=sqrt((v[0]-u[0])**2+(v[1]-u[1])**2+(v[2]-u[2])**2)/R;
        if (dist>.68) continue;
        line([v,u],.27+.14*front+.45*flash,(.1+hot*.4)*front*(1.3-dist)+.045+.19*flash,.18+.38*flash);
        if(step===13 && hot>.73) {
          const f=(t*.61+i*.318)%1;
          dot([v[0]*f+u[0]*(1-f),v[1]*f+u[1]*(1-f)],.54,front,.8);
        }
      }
      const s=rand();
      if(s>.85) {
        glow(v,3+s**10*7,.18+hot*.32);
        if(s>.956) {
          const w=2+hot, x=v[0], y=v[1];
          line([[x-w,y],[x,y-w],[x+w,y],[x,y+w]],.35,.55,.32,true);
        }
      }
      dot(v,.28+front*s**4*1.46+.7*flash,.36+.64*hot,s>.83?.91:.12+.61*flash);
    }
    nets.push(pts);
  }
  // 층 사이에서 실제 뉴런을 따라 전도되는 신호와 기록 경로.
  if(!mini && !idle){
    const traces=write?[1,2,4][m-1]:think?[5,3,9][m-1]:[14,7,10][m-1];
    for(let k=0;k<traces;k++){
      const route=[];
      if(write || think){
        const j=(k+(think?1:0))%3, nodes=nets[j];
        const stride=write?[13,8,21][m-1]:[21,34,13][m-1];
        const head=(f*(write?6:9)+k*4.3)%nodes.length;
        const n=write?20:7;
        for(let i=0;i<=n;i++){
          const at=Math.floor(head)-n+i, pos=at*stride+k*17;
          route.push(nodes[(pos%nodes.length+nodes.length)%nodes.length]);
        }
        route[n]=route[n].map((v,d)=>route[n-1][d]+(v-route[n-1][d])*(head%1));
        for(let i=1;i<=n;i++) {
          const a=i/n;
          line([route[i-1],route[i]],a*(write?1.55:1),a*.89,.62);
          dot(route[i],a*1.65,.94,.93);
        }
      }else{
        for(let j=0;j<3;j++)route.push(nets[j][Math.floor((k+.5)/traces*nets[j].length)]);
        route.push([0,0,0]);
        if(talk)route.reverse();
        const at=((f*(talk?1.27:.85)+k*(m===1?.055:.314))%1)*3, i=Math.floor(at);
        const v=route[i].map((x,d)=>x+(route[i+1][d]-x)*(at-i));
        line(route,.65,.35,.32);
        line([route[i],v],1.1+e,.83,.72);
        route.push(v);
      }
      const end=route.at(-1);
      glow(end,11+6*e,.77,.44);dot(end,1.8+e,1,1);
    }
  }
  for (let j=0;j<8;j++) {
    const a=j*2.39996+t*.11, b=1.04+j*.09;
    const r=85+7*cos(t+j);
    for(let k=0;k<3;k++) {
      const u=a+k*.044;
      const v=[orbit(u,r,b,a),orbit(u+.033,r,b,a),orbit(u+.033,r+5,b,a),orbit(u,r+5,b,a)];
      line(v,.31,.47,.38,true);
      ctx.fillStyle=rgb(.14); ctx.globalAlpha=.086; ctx.fill(); ctx.globalAlpha=1;
    }
  }
  core(16+(talk?11:hear?6:2)*e+(think?3*cos(4*f):0));
  glow([0,0],48,.22,.14);
  if(!mini) {
    ctx.save(); ctx.scale(1,.032); glow([0,0],72,.48,.21); ctx.restore();
  }
}
