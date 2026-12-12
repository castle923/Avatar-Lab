// 하나의 신호 경로를 원뿔 둘레에 감고 각 층의 신경절을 이어 준다.
function helix(g) {
  const {t,e,p,rand,line,dot,glow,mini} = g;
  const {sin,cos,PI,pow} = Math;
  const q=g.phase??t, m=mini?0:Math.max(0,['idle','listening','thinking','speaking','writing'].indexOf(g.mode))*3+(g.motion??1)-1;
  const tilt = .275 + .085*sin(.44*t)+(m===3?.57+.14*sin(q*1.6):m===7?.58*sin(q*1.8):0);
  const roll = -.19 + .10*sin(.31*t)+(m===2?.47*sin(.92*q):m===5?.62*sin(1.6*q):0);
  const travel=(q*.29)%1, crest=.5+.5*cos(q*4.8);
  const point = (u,dr=0,dy=0) => {
    let angle = 13*PI*u - .45*t;
    const wave = sin(12*u - t*2.6);
    let r = (85*pow(1-u,.78)+3)*(1+.04*wave+.07*e);
    let h=u*149-64, offset=0;
    switch(m) {
      case 1: h*=.8+.19*cos(q*1.2); r*=.91-.085*cos(q*1.2);break;
      case 2: offset=14*sin(PI*u)*sin(5*u+q);break;
      case 3: r=78*(1-u*u)+4; h*=.74;break;
      case 4: r*=.65+.4*pow(.5+.5*cos(17*u-q*4),3);break;
      case 5: offset=21*sin(u*PI)*sin(q*1.6);r*=.82;break;
      case 6: angle+=4*sin(q*1.8)*sin(u*PI);r=28+36*sin(PI*u);break;
      case 7: r=25+43*cos(PI*u)**2;angle+=6*q*(u-.5);break;
      case 8: h+=8*sin(u*PI*13-q*3);r*=.82+.16*cos(u*PI*6+q*3);break;
      case 9: r*=.65+.39*pow(.5+.5*cos(19*u+q*6),2);h+=6*sin(19*u+q*6);break;
      case 10:r=20+42*(1-u)+20*crest;h*=.96-.24*crest;break;
      case 11:r*=.83+.14*sin(5*angle+q*3);h+=7*cos(5*angle+q*3);break;
      case 12:angle+=.5;break;
      case 13:r=48+18*cos(PI*u*2);h*=.91;break;
      case 14:r=72-48*u;angle+=.25*sin(q+31*u);h+=3*sin(PI*13*u);break;
    }
    r+=dr;
    const x = r*cos(angle)+offset;
    h+=dy;
    const y = h*cos(tilt) - r*sin(angle)*sin(tilt);
    return p(x*cos(roll)-y*sin(roll), y*cos(roll)+x*sin(roll),
      h*sin(tilt) + r*sin(angle)*cos(tilt));
  };
  const count = mini ? 310 : 492;
  const lanes = mini ? 5 : 9;
  const strands = Array.from({length:lanes},()=>[]);
  const packet = t*.58;
  for(let i=0;i<=count;i++){
    const u = i/count, center = point(u);
    const front = .58+.4*sin(13*PI*u-.45*t);
    const light = pow(.5+.5*cos(u*24-packet*11),16);
    const cursor=m===12?travel:m===13?1-travel:Math.floor(travel*7)/7;
    const step=m===14?Math.floor(u*7)/7:u;
    const trace=m<12?1:Math.abs(step-cursor)<.027?1.95:(m===13?u>cursor:u<cursor)?.96:.16;
    const power = (.48+.45*front+.35*light)*(.77+.4*u)*trace;
    const tint = .78*u-.30;
    let last;
    for(let j=0;j<lanes;j++){
      const w = 2*PI*j/lanes + 32*u + .62*t;
      const tube = (4.3+e*2+1.5*sin(u*55-2*t))*(1-.42*u);
      const a = point(u,cos(w)*tube + (rand()-.5)*3,sin(w)*tube+(rand()-.5)*3);
      const strand = strands[j];
      if(j && i%3===0) line([last,a],.32,power*.6,tint);
      if(i && j && (i+j)%4===0) line([strand[strand.length-1],last],.29,power*.52,tint);
      if((i+j)%2===0) dot(a,.16+.45*rand(),power*(.26+.52*rand()),tint);
      strand.push(a);
      if(i===count || strand.length===9){
        line(strand,.38,power*.46,tint);
        strand.length=0;
        strand.push(a);
      }
      last=a;
    }
    if(i%4===0) glow(center,12,power*(.09+.17*light),-.27);
    if(i%8===0){
      glow(center,6+8*light,.26*power);
      dot(center,.9+light*.9,power,.5+u*.4);
      if(u<.835 && i%16===0){
        const next = point(u+2/13);
        line([center,next],.31,.24*power);
        const f = (t*.63+i*.23)%1;
        dot(center.map((x,j)=>x+(next[j]-x)*f),.57,.7*power,.65);
      }
    }
  }
  for(let i=0;i<(mini?310:960);i++){
    const u=rand(), r = rand()**3;
    const a=point(u,(rand()-.5)*(14+30*r),(rand()-.5)*(16+47*r));
    dot(a,.15+rand()*.6,(.14+.53*rand())*(m>=12?.32:1),.54*u);
  }
  const pulse = m===12?travel:m===13?1-travel:m===14?Math.floor(travel*7)/7:(packet*.36)%1;
  const bead = point(pulse);
  glow(bead,20,m>=12?.87:.39);
  glow(bead,6,.72,.4);
  dot(bead,1.6,.96,1);
  glow(point(1),21,.46+.3*e,.13);
  glow(point(1),8,.75,.62);
}

// 별 구름은 서로 다른 깊이의 필라멘트를 따라 휘어진다.
function nebula(g) {
  const {t,e,p,rand,line,dot,glow,mini,core} = g;
  const {sin,cos,PI,pow} = Math;
  const s=g.phase??t, m=mini?0:Math.max(0,['idle','listening','thinking','speaking','writing'].indexOf(g.mode))*3+(g.motion??1)-1;
  const phase=t*.097, tilt=.47+.14*sin(t*.22)+(m===2?.7+.3*sin(.64*s):0);
  const progress=(s*.28)%1;
  function luminosity(arm,u){
    if(m===12) return .14+1.12*(u<progress);
    if(m===13) return .12+1.36*((arm+u)<9*progress);
    if(m===14) return .14+1.3*(Math.floor(u*8)<=Math.floor(progress*8));
    return 1;
  }
  const filament = (arm,u,v=0,h=0) => {
    const a=arm*2.4;
    let r=6+u*(83+15*cos(a*4)+4*e);
    let q=a + phase + 1.65*u + .35*sin(7*u+a+t*.22) + v;
    let z=(17+u*22)*sin(3*q+a+u*3+t*.23)+h;
    switch(m){
      case 1:r=41+u*(41+9*sin(a+s*.8));q+=.33*sin(s*.7+3*u);break;
      case 2:z*=.35; q+=1.4*u;break;
      case 3:r*=.79+.21*sin(u*20+s*4); q+=2.2*u-s*.35;break;
      case 4:q=(arm%2?PI:0)+v+sin(a)*.43+.57*sin(s*1.32)+u*.52;break;
      case 5:q=-PI/2+v+(arm-4)*.36+.53*sin(s*1.1);z*=.7;break;
      case 6:q+=(arm%2?-1:1)*(s*.83+3*u);r=20+u*68;break;
      case 7:q=(arm%3)*2*PI/3+v+1.3*sin(3*u+s*.83)+s*.33+.12*arm;z*=.65;break;
      case 8:q+=3.4*u;z=26*sin(7*u-s*2+a)+h*.7;r=40+u*42;break;
      case 9:r=9+u*(72+16*sin(17*u-s*6));q=a+phase+v*.81;break;
      case 10:r*=.74+.26*cos(s*5+arm%2*PI);q=a+phase+.35*cos(a+s*2)+v;break;
      case 11:q=a+phase+v+.22*sin(18*u-s*7);z*=.4;break;
      case 12:q+=2.5*u;z*=.65;break;
      case 13:q=a+phase+v+.58*u;break;
      case 14:r=17+Math.floor(u*8)*10;q=a+phase+v+u*9;z*=.35;break;
    }
    const y=r*sin(q);
    return p(r*cos(q),y*cos(tilt)-z*sin(tilt),z*cos(tilt)+y*sin(tilt));
  };
  glow([0,0],111,.17+.12*e,-.53);
  for(let arm=0;arm<9;arm++){
    for(let layer=mini?3:0;layer<(mini?4:7);layer++){
      const path=[];
      for(let j=0;j<=58;j++){
        const u=j/58;
        const v=(layer-3)*.023*(1+.88*sin(14*u+t*.33+arm));
        const a=filament(arm,u,v,(layer-3)*.92*cos(11*u+arm));
        const al=(1-.56*u)*(.6+.37*cos(13*u+t*.37+arm))*luminosity(arm,u);
        path.push(a);
        if(!mini && (j===58 || path.length===7)){
          line(path,.28,.33*al,-.06);
          path.length=0;
          path.push(a);
        }
        if(layer===3 && j%3===0) glow(a,12+rand()*26,.055*luminosity(arm,u)+.095*al,-.4);
      }
    }
    for(let i=0;i<(mini?144:410);i++){
      const u=pow(rand(),.82), dust=pow(rand(),2), spread=rand()+rand()+rand()-1.5;
      const a=filament(arm,u,spread*(.12+.8*dust),spread*11+(rand()-.5)*(9+68*dust));
      const twinkle=.7+.3*sin(t*1.5+i*313+arm);
      const strength=(.34+.65*rand())*twinkle*(1-.44*u)*luminosity(arm,u);
      const size=pow(rand(),4);
      dot(a,.21+size*.73,strength,.38*size);
      if(i%26===0) glow(a,6+12*rand(),.26*strength,-.2);
    }
    if(m>=12 && (m!==13||arm===Math.floor(progress*9))){
      const tip=filament(arm,m===13?(progress*9)%1:progress);
      glow(tip,14,.85,.38);dot(tip,1.6,1,.94);
    }
  }
  for(let i=0;i<42;i++){
    const a=rand()*2*PI+phase*.59, d=rand()-.5;
    const start=rand()*48+31, end=rand()*27+89;
    let previous;
    for(let j=0;j<18;j++){
      const r=start+(end-start)*j/18, w=a+.08*sin(j*.19+t*.28+2*i);
      const pos=p(cos(w)*r,sin(w)*r,r*d);
      if(j && j%3) line([previous,pos],.25,.28,-.04);
      if(j%4===0) dot(pos,.47,.53,.22);
      if(j===17 && i%4===0){
        glow(pos,6,.42);
        dot(pos,1,.83,.88);
      }
      previous=pos;
    }
  }
  core(13+e*3);
  glow([0,0],47,.34+.16*sin(t*1.5),.07);
}

// 두 반구의 주름진 표면과 그 사이를 왕복하는 신호.
function cortex(g) {
  const {t,e,p,rand,line,dot,glow,mini} = g;
  const {sin,cos,PI,pow} = Math;
  const s=g.phase??t,m=mini?0:Math.max(0,['idle','listening','thinking','speaking','writing'].indexOf(g.mode))*3+(g.motion??1)-1;
  const turn=.59*sin(t*.29)+.08+(m===2?.5*sin(s*.78+1.1):m===7?s*.69:0);
  const scan=(s*.36)%1, beat=.5+.5*sin(5.4*s);
  const intensity=(side,u,v)=>{
    if(m===3)return .6+.5*side*sin(s*2.2);
    if(m===4)return .42+1.36*pow(.5+.5*cos(11*u+4*s),5);
    if(m===5)return .53+1.36*pow(.5+.5*cos(2*PI*v-2*s),6);
    if(m===6)return .32+1.47*pow(.5+.5*cos(10*u+side*2.8*s),3);
    if(m===8)return .28+1.83*pow(.5+.5*cos(32*u+side*PI*v*6-6*s),3);
    if(m===9)return .34+1.24*pow(.5+.5*cos(17*u-6*s),3);
    if(m===10)return .76+.56*side*sin(5*s);
    if(m===11)return .35+1.44*pow(.5+.5*cos(6*PI*v+5*s),5);
    if(m===12)return u<scan?1:.15;
    if(m===13)return (side<0?u:1-u)<scan?1:.17;
    if(m===14)return (v+1)%1<scan?1:.14;
    return 1;
  };
  const lobe = (side,u,v,offset=0) => {
    const a=PI*u, b=PI*v*2+.16*side*sin(t*.44)+(m===7?side*2*sin(s+4*u):0);
    const gate=sin(a);
    const ripple=sin(a*10+1.9*sin(3*b+side+3*a)+.2*t);
    const wrinkle=cos(7*b+1.9*cos(8*a+2*b)+side+.21*t);
    const ridge=1+.075*ripple+.075*wrinkle+.047*sin(17*a+3*b)+offset;
    const rad=gate*ridge*(1+.11*cos(a)+.04*e);
    let x=side*(44+e*3 + rad*38*cos(b) + 1.7*sin(5*a+side) - 15*cos(a)**2);
    let y=-cos(a)*(86+4*sin(3*b)*gate) + 3*wrinkle*gate;
    const z=rad*60*sin(b)+4*sin(a*4+side);
    switch(m){
      case 1:x+=side*(6+5*sin(s*1.41))*gate;y*=.92+.08*cos(s*1.41);break;
      case 2:y+=side*6*sin(s*.78);break;
      case 3:x*=.88+.12*side*sin(s*2.2);y-=7*side*sin(s*2.2);break;
      case 4:x+=side*(1-u)*(9+5*cos(11*u+4*s));break;
      case 5:x+=side*9*cos(a)*sin(s*2);y*=.9;break;
      case 6:y+=side*8*sin(2.8*s);x+=side*6*sin(a*3+s);break;
      case 8:x+=side*6*cos(a*10-5*s);break;
      case 9:x+=side*7*gate*sin(17*u-6*s);break;
      case 10:x+=side*6+6*sin(5*s);y*=.88+.1*side*sin(5*s);break;
      case 11:x+=side*16*u*beat;y*=1-.19*beat;break;
      case 12:x+=side*4;break;
      case 13:y+=side*8*cos(s*2);break;
      case 14:x+=side*9*gate;break;
    }
    return p(x*cos(turn)-z*sin(turn),y+z*.095,z*cos(turn)+x*sin(turn));
  };
  for(const side of [-1,1]){
    const cursor=m===13&&side>0?1-scan:scan;
    const rows=mini?32:52, columns=mini?42:66;
    const meridians=Array.from({length:columns},()=>[]);
    let previous=[];
    glow(lobe(side,.5,.25),77,.16,-.2);
    for(let i=0;i<=rows;i++){
      const row=[];
      for(let j=0;j<columns;j++){
        const u=i/rows,v=j/columns;
        const pt=lobe(side,u,v);
        const k=sin(PI*u);
        const pulse=pow(.5+.5*cos(16*u+side*7*v-t*2.3),12);
        const alpha=k*(.22+.26*pow(cos(v*PI*2),6)+.24*pulse)*intensity(side,u,v);
        row.push(pt);
        meridians[j].push(pt);
        if(i && j && (i+j)%7===0) line([previous[j-1],pt],.32,alpha*.83);
        if(i%2===0 && j%2===0) dot(pt,.32+.26*rand(),alpha+.08*k,.18);
      }
      const mark=m>=12&&m!==14&&Math.abs(i/rows-cursor)<.014;
      if(i && i<rows) line(row,mark?1.45:.33,mark?.95:.29*sin(i*PI/rows)*intensity(side,i/rows,.5),mark?.87:.03,true);
      previous=row;
    }
    for(const [j,path] of meridians.entries()) {
      const mark=m===14 && Math.abs(j/columns-scan)<.018;
      line(path,mark?1.34:.32,mark?1:.15*intensity(side,.5,j/columns),mark?.72:-.19);
    }
    for(let n=0;n<15;n++){
      const path=[];
      for(let j=0;j<=90;j++){
        const u=.03+.94*j/90;
        const v=n/15+.044*sin(21*u+n*1.13+.14*t)+.014*cos(47*u+n*1.88);
        const pt=lobe(side,u,v,.03);
        path.push(pt);
        if(j%4===0){
          const strength=pow(.5+.5*sin(11*u-t*2.6+side*n),6)*intensity(side,u,v);
          dot(pt,.49+.6*strength,.47*intensity(side,u,v)+.33*strength,.43);
          if(strength>.52) glow(pt,6,strength*.22,.04);
        }
        if(j>0 && j%6===0){
          line(path,.48,.46*intensity(side,u,v),.16);
          path.length=0;path.push(pt);
        }
      }
    }
    for(let i=0;i<(mini?230:740);i++){
      const a=lobe(side,rand(),rand(),rand()*.32-.20);
      dot(a,.15+rand()*.59,.15+.4*rand(),.23);
    }
  }
  for(let i=0;i<24;i++){
    const u=.24+.52*i/24;
    const a=lobe(-1,u,.5+.16*sin(i*3)), b=lobe(1,u+.052*sin(i*5),.5+.16*cos(7*i));
    const f=(t*.54+i*.32)%1;
    const pos=a.map((x,j)=>x+(b[j]-x)*(i%2?f:1-f));
    const firing=m===7||m===6?(.5+.5*cos(15*u-7*s))**4:m===11?beat:0;
    line([a,b],.34+1.1*firing,.32+.57*firing,.15);
    dot(pos,.69,.87,.54);
    glow(pos,5+6*firing,.21+.5*firing);
  }
}

// 네 개의 얇은 띠가 각각 회전하며 면과 모서리를 번갈아 드러낸다.
function ribbon(g) {
  const {t,e,p,rand,line,dot,glow,mini,core} = g;
  const {sin,cos,PI,pow} = Math;
  const tau=PI*2;
  const s=g.phase??t,m=mini?0:Math.max(0,['idle','listening','thinking','speaking','writing'].indexOf(g.mode))*3+(g.motion??1)-1;
  const spin=t*.16,progress=(s*.37)%1;
  for(let band=0;band<4;band++){
    const offset=band*PI*.5, tilt=.56*sin(offset+.27*t)+(m===2?.72:m===7?sin(offset+s*2):0);
    const mark=m===13&&band%2?1-progress:m===14?Math.min(1,Math.max(0,4*progress-band)):progress;
    const ink=u=>m<12?1:(m===13&&band%2?u>mark:u<mark)?1.15:.11;
    const sheet = (u,v) => {
      let a=tau*u+spin;
      if(m===3)a=(u-.5)*2.5+offset*.3+s*.45;
      if(m===6)a+=s*(band%2?-1:1);
      const fold=2*a-.54*t+offset;
      let twist=3*a+.29*t+offset+.54*sin(fold);
      let r=74 + (12+5*e)*sin(fold)+6*cos(3*a+offset);
      let h=22*cos(fold),width=11;
      switch(m){
        case 1:r=59+9*band+6*sin(a*3+s*.83);width=6;break;
        case 2:h=29*sin(2*a+offset+s);r=68+13*cos(a+offset);break;
        case 3:r=50+band*13;h=26*sin(a*2+offset);break;
        case 4:r=65+20*sin(3*a+offset+s*2);twist+=s;break;
        case 5:h=36*sin(a+s*1.7);width=14+3*cos(s*2);r=76-6*band;break;
        case 6:r=64+22*cos(fold);break;
        case 7:r=70+11*sin(4*a+offset);h*=.5;break;
        case 8:r=62+25*cos(3*a+s+offset*.2);twist+=a*4;break;
        case 9:r=47+41*((s*.64+band*.25)%1);width=7;h*=.4;break;
        case 10:r=72+15*sin(8*a-5*s+offset);width=7+5*e;break;
        case 11:h=33*sin(3*a+s*5+offset);r=60+19*sin(5*s+offset);break;
        case 12:r=57+10*band+5*sin(4*a+s);width=5;break;
        case 13:r=69+16*cos(fold);break;
        case 14:h*=1.3;r=74+10*cos(fold);break;
      }
      r+=v*width*cos(twist);h+=v*width*sin(twist);
      const x=r*cos(a), y=r*sin(a);
      return p(x, y*cos(tilt)-h*sin(tilt), y*sin(tilt)+h*cos(tilt));
    };
    const steps=mini?88:158, edges=mini?7:13;
    for(let j=0;j<=edges;j++){
      const path=[], v=j*2/edges-1;
      const rim=j===0 || j===edges;
      for(let i=0;i<=steps;i++){
        const u=i/steps, a=sheet(u,v);
        path.push(a);
        if(j===0 && i%6===0) glow(a,13,.059*ink(u),-.28);
        if((i && i%8===0)||i===steps){
          line(path,rim ? .57 : .62,(rim ? .41 : .23)*ink(u),rim ? .09 : -.28);
          path.length=0;path.push(a);
        }
      }
    }
    if(m>=12&&mark>0&&mark<1){
      line([sheet(mark,-1),sheet(mark,1)],1.7,.9,.83);
      glow(sheet(mark,0),19,.72,.17);
    }
    for(let i=0;i<(mini?380:1230);i++){
      const u=(rand()+t*.035*(1+band*.15))%1;
      const v=(rand()*2-1)*(i%11===0?1.57:1);
      const a=sheet(u,v);
      const flash=pow(.5+.5*sin(u*19+offset-1.6*t),8);
      const r=.16+.35*rand()+.31*flash;
      dot(a,r,(.23+rand()*.46+.22*flash)*ink(u),.07+.49*flash);
      if(i%36===0) glow(a,5,(.08+.17*flash)*ink(u));
    }
  }
  for(let i=0;i<(mini?150:600);i++){
    const a=rand()*tau-spin, r=rand()**2*41+14;
    const z=(rand()-.5)*r;
    dot(p(r*cos(a),r*sin(a),z),.12+rand()*.53,.18+.46*rand(),.22);
  }
  core(21+3*e);
  glow([0,0],54,.19,-.32);
}
