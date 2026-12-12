// 꽃의 중심을 기준으로 세 겹의 꽃받침과 꽃잎을 서로 다른 각도로 펼칩니다.
function lotus({t,e,p,rand,dot,line,glow,mini,mode,motion=1,phase:q=t}) {
  const {cos,sin,PI,pow}=Math, tau=2*PI;
  const m=mini?0:3*['idle','listening','thinking','speaking','writing'].indexOf(mode)+motion;
  const tilt=.52+.085*sin(t*.57)+(m===3?.33*sin(q):m===4?.57:0), ct=cos(tilt), st=sin(tilt);
  const lean=m===6?.39*cos(q*1.8):0;
  const project=(x,y,z)=>p(x-y*lean,ct*y+st*z,ct*z-st*y);
  const count=mini?18:28, ribs=mini?6:10;
  const layers=[[9,95,4,30],[7,71,-39,27],[5,40,-74,22]];
  for(const [layer,[num,length,height,width]] of layers.entries()){
    for(let petal=0;petal<num;petal++){
      let w=tau*petal/num+.27*t+layer*.78;
      const open=.5+.5*cos(.96*t-1.7*layer+sin(w*3)*.2);
      let reach=length*(.9+.11*open+.08*e);
      let peak=height+layer*(8*open+6*e)-3*cos(w*4),curl=.12,brighten=0;
      const beat=(1+cos(w-q*3))*.5, write=(q*.77+petal/num+layer*.23)%1;
      switch(m){
        case 1:peak+=9*sin(q*1.42+layer);break;
        case 2:reach*=.54+.13*sin(q);peak-=27-10*layer;break;
        case 3:w+=.3*sin(q+.62);peak+=8*cos(w*2+q);break;
        case 4:peak+=25;reach*=.9+.1*sin(q*2);break;
        case 5:reach*=.74+.15*cos(q*2+layer);peak-=13;break;
        case 6:peak+=13*sin(w+q);reach*=.81;break;
        case 7:w+=(q+.24)*(layer===1?-1.15:.64);peak+=11*sin(q*3+layer*2);break;
        case 8:curl=.93*sin(q*2+layer);reach*=.73;break;
        case 9:brighten=beat**4;reach*=.7+.34*beat;peak-=26*(1-beat);break;
        case 10:peak+=16*e*cos(5*q+layer);reach*=.67+.34*e;break;
        case 11:peak+=16;reach*=.88;break;
        case 12:peak-=18;reach*=.79;break;
        case 13:reach*=.76+.24*write;break;
        case 14:brighten=beat**3;curl=.47*cos(q*2);break;
        case 15:peak-=12;reach*=.75;break;
      }
      const surface=(u,h)=>{
        const bell=pow(Math.max(0,sin(PI*u)),.84);
        const a=w+curl*bell+.04*u*h;
        const r=reach*u+layer*10*bell;
        const lateral=width*bell*h;
        const y=41*(1-u)+peak*u+bell*(9-8*layer-h*h*14)+2*h*bell*sin(t+5*u);
        return project(r*cos(a)-lateral*sin(a),y,r*sin(a)+lateral*cos(a));
      };
      for(let j=0;j<=ribs;j++){
        const path=[],edge=j===0||j===ribs, mid=j===ribs/2;
        for(let i=2;i<=count;i++){
          const u=i/count, v=surface(u,2*j/ribs-1);
          path.push(v);
          if((i+j)%3===0)dot(v,.16+.45*rand(),(.1+.62*rand())*u,.34);
        }
        const bright=.84+path[count-3][2]*.003+brighten;
        if(m===13||m===14){
          const pos=m===13?write:(q*.73+.04*j+petal*.28)%1;
          const end=Math.floor(pos*(path.length-1));
          line(path.slice(0,end+1),.64,.26,.24);
          if(mid||edge)glow(path[end],6,.65);
          if(m===14)path.length=end+1;
        }
        line(path,edge?.55:.29,bright*(edge?.67:mid?.45:.2),edge?.12:-.32);
        if (edge) line(path,2.5,.077);
        if (mid) {
          const flash=surface(m===5?1-write:(t*.38+.31*petal+.15*layer)%1,0);
          glow(flash,m===5?12:6,.49);dot(flash,m===5?2:.84,.88,.74);
        }
      }
      for(let i=0;i<(mini?19:72);i++) {
        const u=.12+.88*rand();
        const a=surface(u,2*rand()-1);
        dot(a,.17+.31*rand(),.17+.33*rand(),-.19+.7*u);
      }
      const tip=surface(1,0);
      glow(tip,8,.35+.14*open);dot(tip,.92,.98,.76);
    }
  }
  const center=project(0,3,0);
  glow(center,38,.6+.27*e);glow(center,10,.9,.87);
  for(let i=0;i<31;i++){
    const f=(q*.78+i*.17)%1;
    const a=t*.42+i*2.4, r=7+10*rand()+(m===11?f*(32+20*e):0);
    const v=project(r*cos(a)+(m===6?29*cos(q*1.8):0),-12-16*rand()+4*sin(t+a)-(m===11?f*49:0),r*sin(a));
    line([center,project(r*.24*cos(a),-10,r*.24*sin(a)),v],.27,.5,.39);
    dot(v,.58+.53*rand(),.95,.83);glow(v,4,.32);
  }
  for(let j=0;j<3;j++){
    const path=[];
    for(let i=0;i<=80;i++){
      const a=tau*i/80+t*(.32+j*.1), r=m===12?21+62*((q*.72+j/3)%1):23+14*j+1.8*sin(a*3+2*t)+(m===15?15*sin(5*a+q):0);
      path.push(project(r*cos(a),54-j*2,r*sin(a)));
    }
    if(m===15)path.length=2+Math.floor(79*((q*.6+j*.21)%1));
    line(path,m>=12?1.03:.48,m>=12?.88:.54-j*.15,.18);
    dot(m===15?path.at(-1):path[(j*26)%80],m===15?2.1:1.03,.89,.81);
  }
}

// 3차원 종의 가장자리에서 시작한 수축 파동이 각 촉수 끝까지 전파됩니다.
function medusa({t,e,p,rand,dot,line,glow,mini,mode,motion=1,phase:q=t}){
  const {sin,cos,PI,pow}=Math, tau=2*PI;
  const m=mini?0:3*['idle','listening','thinking','speaking','writing'].indexOf(mode)+motion;
  const beat=.5+.5*sin(t*2.1), lift=6*cos(2.1*t)-e*2;
  const R=63+beat*8-7*e+(m===10?16-27*e:m===1?5*sin(q*1.6):m===6?-14:0), H=61-5*beat+3*e+(m===10?10*e-8:0);
  const lean=m===5?.38*sin(2*q):m===2?.34*cos(q):.088;
  const project=(x,y,z)=>{
    const X=x+3*sin(.72*t)+lean*y,Y=y+lift+.17*z,Z=z-.17*y;
    const S=Math.min(1,110/Math.hypot(X,Y,Z));
    return p(X*S,Y*S,Z*S);
  };
  const shell=(a,u)=>{
    const b=u*1.63, h=sin(b);
    const r=R*h*(1+.05*cos(a*12)*u*u+.018*sin(a*24+u*4-t));
    if(m===9)a+=q*1.8+(.75+sin(q*2))*u*1.2;
    const y=-20-H*cos(b)+u**5*(2.7*cos(12*a)+1.3*sin(a*24))+(m===12?(6+11*e)*sin(6*a-q*7)*u:0);
    return project(r*cos(a),y,r*sin(a));
  };
  const bell=project(0,-45,0);
  glow(bell,69,.38,-.24);
  for(let j=0;j<(mini?36:72);j++){
    const a=j*tau/(mini?36:72)+.21*t, rib=[];
    const bright=j%(mini?3:6)===0;
    for(let i=1;i<=24;i++){
      const u=i/24, v=shell(a,u);
      rib.push(v);
      if(i%2===0)dot(v,.23+.33*rand(),.16+.39*rand(),.29);
    }
    line(rib,bright?.65:.3,bright?.64:.19,bright?.12:-.35);
    if(bright){
      const v=shell(a,(t*.43+j/12)%1);
      glow(v,7,.51);dot(v,1.1,.87,.74);
    }
  }
  for(let j=0;j<=12;j++){
    const ring=[];
    for(let i=0;i<=96;i++){
      const v=shell(tau*i/96+.21*t,1-.065*j);
      ring.push(v);
      if(!j&&i%4===0){glow(v,5,.28);dot(v,.82,.85,.8)}
    }
    if(m===14){
      ring.length=2+Math.floor(95*((q*.8+.06*j)%1));
      const tip=ring.at(-1);dot(tip,1.6,.92,.61);glow(tip,6,.61);
    }
    line(ring,j===0?.93:.33,j===0?.68:m===14?.68:.19,.14);
  }
  for(let i=0;i<(mini?190:900);i++){
    const a=rand()*tau+t*.21, u=rand()**.68;
    dot(shell(a,u),.1+.6*rand(),.15+rand()*.49,.25);
  }
  for(let i=0;i<7;i++){
    const a=t*.4+i*tau/7+(m===8?q*2:0);
    const rr=m===8?33+15*sin(q*4+i):24;
    const jewel=project(rr*cos(a),-35+(m===8?18:3)*sin(3*t+a),rr*sin(a));
    glow(jewel,13,.49);glow(jewel,4,.89,.37);
    dot(jewel,1.68,.95,.81);
  }
  const tentacles=mini?22:38;
  for(let i=0;i<tentacles;i++){
    const a=i*2.39996+.21*t, inner=i<8;
    const r=(inner?.12+.32*rand():.54+.43*rand())*R;
    const length=inner?99+18*rand():50+46*rand();
    const wave=rand()*5, omega=6+rand()*6;
    const trail=(u,d=0)=>{
      let b=a+.34*u*sin(wave+3*u-t), curl=omega*u+wave-2*t;
      let radius=r*(1-.26*u)+sin(curl)*(3+6*u)+d*cos(curl*1.88);
      if(m===7){b+=u*6-q*1.75;radius*=1-.8*u}
      if(m===4)radius+=u*24*(.6+.4*cos(q*3));
      let x=radius*cos(b)+u*16*sin(u*5-1.6*t)+u*6*sin(curl);
      let y=-23+u*length+3*sin(curl)*u;
      if(m===2)x+=u*26*sin(q-3*u);
      if(m===3){x+=u*15*cos(13*u-2*q);y+=u*(14*sin(13*u-2*q)-25)}
      if(m===6){x+=u*43*cos(q*2+a);y-=u*16}
      if(m===10)y-=u*30*e;
      if(m===11)x+=u*(12+20*e)*sin(q*8-u*8);
      if(m===13||m===15){
        const f=(q*.58+.12*i)%1;
        x=x*(1-u)+u*(m===13?125*(f-.5):13*(i%9-4));
        y=y*(1-u)+u*(m===13?68+12*sin(28*f):54+20*Math.cos(f*tau));
      }
      return project(x,y,radius*sin(b)+u*9*cos(curl)+d*sin(curl*2));
    };
    for(let j=0;j<(inner&&!mini?4:1);j++){
      const path=[];
      for(let k=0;k<=40;k++){
        const u=k/40, v=trail(u,j*1.25);
        path.push(v);
        if(k%3===0)dot(v,.18+rand()*.43,.32,.52);
      }
      line(path,inner?.51:.34,j?.18:inner?.58:.35,inner?.08:-.21);
    }
    const spark=trail(m===4?1-((q*.7+i*.12)%1):(t*.35+i*.292)%1);
    dot(spark,m===4?1.43:.93,.95,.78);glow(spark,6,.54);
    if(m===13||m===15){
      const f=(q*.58+.12*i)%1;
      const mark=trail(1);
      if(m===13){const path=[];for(let k=0;k<12;k++){const a=Math.max(0,f-.012*k);path.push(project(125*(a-.5),68+12*sin(28*a),0))}line(path,.72,.5,.28)}
      else{mark[1]+=30*f;dot(mark,2*(1-f),1-f,.72)}
      glow(mark,7,.58);
    }
    dot(trail(1),.76,.5,.6);
  }
}

// 앞날개와 뒷날개를 각각 매개 곡면으로 만들고 뿌리에서 가장자리까지 날개맥을 잇습니다.
function morpho({t,e,p,rand,dot,line,glow,mini,mode,motion=1,phase:q=t}){
  const {PI,cos,sin,pow}=Math;
  const m=mini?0:3*['idle','listening','thinking','speaking','writing'].indexOf(mode)+motion;
  let flap=.37+.32*sin(t*2.18+.57)+e*.24;
  let yaw=.15*cos(t*.69), float=3*sin(t*1.8);
  switch(m){
    case 2:flap=1.16+.14*sin(q*1.42);yaw=.34;break;
    case 3:flap=.13+.08*sin(q);float=10*sin(q*1.3);yaw=.38*sin(q*.84);break;
    case 4:flap=.68+.08*sin(3*q);break;
    case 5:yaw=.55*sin(q*2);break;
    case 6:flap=.24+.11*sin(2*q);break;
    case 7:flap=.68;break;
    case 8:flap=.35+.08*sin(3*q);break;
    case 9:yaw=.71*Math.tanh(2*sin(2*q));flap=.42;break;
    case 10:flap=.22+(1+sin(7*q))*(.23+.34*e);break;
    case 11:flap=.21+e*.42;break;
    case 12:flap=.56;break;
    case 13:case 14:case 15:flap=.33+.1*sin(2*q);break;
  }
  const project=(x,y,z)=>{
    const scale=Math.min(1,110/Math.hypot(x,y+float,z));
    return p(scale*(x*cos(yaw)+z*sin(yaw)),scale*(y+float),scale*(z*cos(yaw)-x*sin(yaw)));
  };
  for(const side of [-1,1]){
    for(const upper of [false,true]){
      const edge=upper ?
        [[6,-20],[24,-46],[56,-66],[84,-71],[92,-60],[87,-33],[76,-12],[57,2],[8,5]]:
        [[6,-1],[47,-5],[72,8],[72,28],[58,53],[37,67],[32,79],[26,59],[13,41],[6,12]];
      const section=(side+1)*.5+(upper?0:2);
      let angle=flap+(upper?0:.13);
      if(m===5)angle=.56+.48*side*cos(2*q);
      if(m===7)angle+=(upper?1:-1)*.49*sin(3*q+side*.67);
      if(m===12&&upper)angle+=(.21+.37*e)*sin(q*11);
      const wing=(u,v)=>{
        const a=u*(edge.length-1), j=Math.min(edge.length-2,Math.floor(a)), f=a-j;
        const prev=edge[j-1]||edge[j], next=edge[j+2]||edge[j+1];
        const sample=k=>{
          const b=edge[j][k], c=edge[j+1][k];
          return b+(c-b)*f*f*(3-2*f)+.5*f*(1-f)*((c-prev[k])*(1-f)-(next[k]-b)*f);
        };
        const x=3+(sample(0)-3)*v, y=(upper?-12:7)*(1-v)+sample(1)*v;
        const a1=angle+.16*sin(u*6-t*2)*v;
        const z=x*sin(a1)+sin(PI*v)*(7*cos(PI*u)+4);
        return project(side*x*cos(a1)*.94,y*.96,z);
      };
      const contour=(v,alpha,width,tint)=>{
        const path=[];
        for(let i=0;i<=94;i++) {
          const u=i/94;
          path.push(wing(u,v+.012*sin(PI*u*26)*v));
        }
        line(path,width,alpha,tint);
      };
      contour(1,.85,.67,.32);contour(.96,.49,.33,.3);
      contour(.82,.4,.4,.07);contour(.74,.24,.44,.22);
      if(m===11||m===6){
        const f=(q*1.3+section*.24)%1;
        contour(m===11?f:1-f,1,1.5+e,.63);
      }
      if(m===15){
        const path=[],end=(q*.68+section*.13)%1;
        for(let j=0;j<=60;j++){
          const u=j/60*end;
          path.push(wing(u,.69+.13*sin(44*u)));
        }
        line(path,1,.98,.48);glow(path.at(-1),9,.83);
      }
      for(let i=0;i<=24;i++){
        const path=[],u=i/24;
        for(let k=0;k<=18;k++) {
          const v=k/18, q=wing(u+.037*sin(PI*v)*sin(u*13),v);
          path.push(q);
          if(i%2===0&&k%2===0)dot(q,.28+.23*rand(),.49,.36);
        }
        if(m===13){
          path.length=1+Math.floor(18*((q*.7+.94*u+section*.12)%1));
          if(i%2===0)glow(path.at(-1),6,.52);
        }
        line(path,m===13?.64:.35,i%2?.22:.58,i%2?-.42:.08);
        if(i%2===0){
          const spark=wing(u,m===6?1-((q*1.3+section*.24)%1):(t*.43+i*.12)%1);
          dot(spark,.76,.92,.83);glow(spark,5,.42);
        }
        if(i>1&&i<23&&i%2===0){
          const q=wing(u,.898);
          glow(q,4,.43);dot(q,1.35,.8,.55);
        }
      }
      const focus=m===8?.5+.5*sin(4*q+section*1.57):0;
      const spot=wing(upper?.442:.429,.67);
      glow(spot,18+18*focus,.48+.35*focus,-.32);
      for(let k=0;k<3;k++){
        const ring=[];
        for(let j=0;j<=40;j++){
          const a=j*PI/20+(m===14?q*2:0),s=(1-k*.29)*(1+.62*focus+(m===14?.5:0));
          ring.push(wing((upper?.442:.429)+.066*s*cos(a),.67+.104*s*sin(a)));
        }
        if(m===14){ring.length=2+Math.floor(39*((q*.87+k*.3+section*.12)%1));glow(ring.at(-1),8,.88)}
        line(ring,k===1?1.1:.42,k===1?.86:.56,k===1?.58:.12);
      }
      for(let i=0;i<(mini?220:850);i++){
        const u=rand(),v=.08+.92*rand()**.66;
        const hot=pow(.5+.5*cos(u*64+v*6),3);
        dot(wing(u,v),.16+.41*rand(),(.15+.42*hot)*(.62+v),.34*v-.18);
      }
    }
    const antenna=[];
    for(let i=0;i<=18;i++){
      const a=m===4?i*.14*sin(q*4+side)*.45:m===9?.42*sin(2*q):0;
      antenna.push(project(side*(2+.046*i*i)+a*i,-21-(m===4?2.6:1.5)*i,4));
    }
    line(antenna,m===4?1.1:.68,.82,.26);dot(antenna.at(-1),m===4?2.4:1.45,.95,.61);glow(antenna.at(-1),m===4?16:5,.5);
  }
  for(let i=0;i<=24;i++){
    const v=project(0,-24+i*2.38,4),r=2.85+1.1*cos(i*.41)-.056*i;
    dot(v,r,.86,.63);glow(v,9,.27);
  }
}

// 나뭇가지와 뿌리가 나뉘는 지점마다 신호가 다음 분기로 이어집니다.
function banyan({t,e,p,rand,dot,line,glow,mini,mode,motion=1,phase:q=t}){
  const {cos,sin,PI,sqrt}=Math;
  const action=mini?0:3*['idle','listening','thinking','speaking','writing'].indexOf(mode)+motion;
  const yaw=.19*t;
  const at=([x,y,z])=>{
    if(action===2&&y<0)x+=.24*y*sin(1.7*q+y*.04);
    if(action===6)x+=.39*Math.min(y,0)*cos(q*1.85);
    if(action===10)y+=(y<0?1:-1)*(3+8*e)*Math.min(1,Math.abs(y)/50)*sin(q*8+y*.13);
    const scale=Math.min(1,108/Math.hypot(x,y,z));
    return p(scale*(x*cos(yaw)-z*sin(yaw)+.046*y*sin(t+y*.03)),scale*y,scale*(z*cos(yaw)+x*sin(yaw)));
  };
  const center=at([0,12,0]);
  glow(center,23,.39);glow(center,7,.71,.6);
  for(const sign of [-1,1]){
    const up=sign<0;
    const limbs=up?13:10;
    for(let j=0;j<limbs;j++){
      const a=2.39996*j;
      let terminal=up?35+55*sqrt((j+.5)/limbs):26+58*(j+.5)/limbs;
      const height=up?101-.0049*terminal*terminal:78-.0044*terminal*terminal;
      const bend=.32+.16*sin(a*7);
      let twist=0, rise=1;
      const delay=(q*.53+.13*j)%1;
      switch(action){
        case 3:rise=.9+.09*cos(q*1.4+a);break;
        case 4:terminal*=up?.74:1.11+.11*cos(q*3);break;
        case 5:if(up)terminal*=.54+.27*cos(q*2);break;
        case 7:twist=sign*(2.2+1.7*sin(q*2.1));terminal*=.84;break;
        case 8:terminal*=.73+.34*Math.cos(q*3+j*.83);break;
        case 9:twist=(up?1:-1)*(q+.38)*1.8;terminal*=1+sign*.27*sin(q*3+.32);break;
        case 11:rise=.89+.16*sin(6*q+a*1.5);break;
        case 12:terminal*=1+.21*e;break;
        case 13:rise=.51+.49*delay;terminal*=rise;break;
        case 15:if(!up){twist=1.65*sin(q*2+j*.16);rise=.76}break;
      }
      const stem=u=>{
        const angle=a+bend*sin(PI*2*u)+.52*sin(5*u)*sign+twist*u;
        const r=terminal*u**1.64+3.3*sin(9*u+a);
        const h=12+sign*height*rise*(1-(1-u)**1.42);
        return [r*cos(angle),h,r*sin(angle)];
      };
      const path=[];
      for(let k=0;k<=32;k++){
        const v=at(stem(k/32));path.push(v);
        if(k%5===0)dot(v,.78,.76,.44);
      }
      line(path,.67,up?.53:.36,.09);line(path,2.1,.078,-.11);
      const pulse=at(stem(action===4||action===5?1-delay:(t*.37+j*.17)%1));
      const power=action===4&&!up||action===5&&up;
      glow(pulse,power?14:7,.65);dot(pulse,power?2.14:1.19,.96,.86);
      if(action===15&&!up){
        const ink=[];
        for(let i=0;i<=32;i++){
          const f=delay*i/32;
          ink.push(at([132*(f-.5),81+11*sin(f*24+j*.19),12*sin(a)]));
        }
        line([path.at(-1),ink.at(-1)],.63,.48);
        line(ink,.76,.61,.24);glow(ink.at(-1),8,.73);
      }
      for(let m=0;m<7;m++){
        const start=.37+.098*m;
        const [x,y,z]=stem(start), phi=a+(m%2?1:-1)*(.93+.46*sin(13*j+3*m));
        let length=(29-12*start)*(1+.36*cos(47*j+19*m));
        const grow=(q*.83+j*.23+m*.06)%1;
        if(action===3||action===13)length*=.28+.88*grow;
        if(action===8)length*=1.38;
        const extent=(up?26:18)+7*sin(j*3+m*5);
        const top=up?-94:89;
        const h=sign*Math.min(Math.abs(top-y),extent*(1.37-start));
        const branch=(u,k=0)=>{
          const b=phi+.35*sin(5*u+m)+k*u*(action===8?1.32+.6*cos(3*q):.7);
          const d=length*u*.84;
          return [x+d*cos(b),y+u*h+sin(u*PI)*(k*3+sign*1.7),z+d*sin(b)];
        };
        for(let k=-1;k<=1;k++){
          if(mini&&k===-1)continue;
          const wire=[];
          for(let i=0;i<=8;i++)wire.push(at(branch(i/8,k)));
          line(wire,k?.28:.49,(up?.48:.37)*(k?.65:1),k?-.3:.03);
          const bud=wire[8];
          let light=.43+.57*(.5+.5*sin(t*3+j*1.54+4*m+k))**4;
          if(action===11)light=.12+1.2*(.5+.5*cos(8*q-m*.7))**4;
          if(action===14)light=.08+1.15*Math.max(0,1-6*Math.abs(grow-.5));
          if(action===11||action===14)dot(bud,light*2,.79,.63);
          if(k===0||light>.74)glow(bud,3+3*light,light*(up?.56:.33));
          dot(bud,.4+.55*light,light+.15,.66);
        }
        const [tx,ty,tz]=branch(1);
        for(let i=0;i<(mini?5:up?22:11);i++){
          const b=rand()*2*PI;
          let v=rand()*11*(up?1:.68);
          if(action===3)v*=grow*2;
          if(action===12)v+=(18+15*e)*((q*.8+i*.114)%1);
          if(action===14)v*=.24+.85*grow;
          const leaf=at([tx+v*cos(b),ty+v*sin(b)*.78,tz+v*cos(4*b)]);
          const hot=rand()**4;
          dot(leaf,.15+.64*hot,.21+.46*rand()+e*.22,hot*.91);
        }
      }
    }
  }
}
