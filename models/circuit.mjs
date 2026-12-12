// import { mountAvatar, mountPlayer } from './circuit.mjs';
// const avatar = mountAvatar(document.querySelector('canvas'));
// const panel = mountPlayer(document.getElementById('player'));
// avatar.set({mode:'speaking',level:0.8}); // level 0~1, 자동 반응으로 복귀할 때 null
// avatar.set({mode:'writing',motion:2,level:null}); // 열별 기록
// avatar.set({labels:true,layers:{inputs:0.5,state:0.6,outputs:1}});
// avatar.set({speed:1.2,color:'#6efbcd'});
// avatar.pause(); avatar.play(); avatar.resetView();
// await avatar.connectMic(); avatar.disconnectMic(); // 브라우저 권한 필요
// avatar.destroy(); // 화면에서 제거할 때 호출

// Avatar Lab · 12 CIRCUIT
// 상태마다 왼쪽부터 motion 1, 2, 3
export const motionLabels = {
  "idle": [
    "회로 대기",
    "저전력 순환",
    "축 선회"
  ],
  "listening": [
    "안테나 탐색",
    "중앙 집선",
    "극성 교대"
  ],
  "thinking": [
    "역방향 연산",
    "셀 교차",
    "사중 분기"
  ],
  "speaking": [
    "행별 출력",
    "다중 송신",
    "회로 팽창"
  ],
  "writing": [
    "행별 기록",
    "열별 기록",
    "양극 기록"
  ]
};
const modelInfo = {"id":"12","name":"CIRCUIT","desc":"구면을 감싼 회로의 직각 배선을 따라 신호가 움직입니다. 각 층의 경로가 중심을 가로질러 이어집니다.","color":"#ff9746"};
const initialState = {
  "color": "#ff9746",
  "speed": 1,
  "mode": "idle",
  "motion": 1,
  "motions": {},
  "labels": false,
  "time": 2.4,
  "phase": 0,
  "yaw": 0,
  "pitch": 0,
  "boost": 0,
  "autoplay": true,
  "autoMic": false
};
export function mountAvatar(canvas, options = {}) {
  return createPlayer(canvas, circuit, initialState, options);
}

function circuit(g) {
  const {ctx,t,e,mini,rand,p,dot,line,glow,rgb}=g;
  const {PI,sin,cos,sqrt,abs,floor}=Math, tau=PI*2;
  const q=g.phase??t,m=mini?0:Math.max(0,['idle','listening','thinking','speaking','writing'].indexOf(g.mode))*3+(g.motion??1)-1;
  const scan=(q*.33)%1;
  const R=86+2*e, lean=.24+.08*sin(.5*t)+(m===2?.57*sin(q*.88+.94):m===5?.66:m===11?-.45:0), turn=.14*t;
  // Map stepped copper traces to longitude and latitude before tilting the board.
  function project(a,b,r=R,tilt=lean) {
    const loc=sin(b);
    if(r===R) switch(m){
      case 1:r*=.91+.07*cos(q*1.4+4*loc);break;
      case 2:a+=loc*.3*sin(q);break;
      case 3:a+=.4*loc*cos(1.72*q);break;
      case 4:r-=18*(.5+.5*sin(7*abs(b)-q*4));break;
      case 5:b*=.63+.17*sin(q*2);break;
      case 6:a+=q*(b>0?1:-1);break;
      case 7:a+=1.8*sin(3*b+q*2);r=71+15*cos(b*5);break;
      case 8:r=72+18*cos(a*4+q*2);break;
      case 9:r=75+17*sin(10*abs(b)-q*7);break;
      case 10:r=83+10*sin(9*a-q*6);break;
      case 11:b*=.79+.21*cos(q*5);a+=.41*sin(2*b+q*5);break;
      case 12:a-=.13*q;break;
      case 13:a+=b*.6;break;
      case 14:b*=.86;break;
    }
    const x=cos(a+turn)*cos(b)*r, y=sin(b)*r, z=sin(a+turn)*cos(b)*r;
    const v=.28*y+.96*z, h=.96*y-.28*z;
    return p(x*cos(tilt)-h*sin(tilt),x*sin(tilt)+h*cos(tilt),v);
  }
  glow([0,0],115,.31,-.32);
  glow([0,0],65,.32);
  glow([0,0],22,.41+e*.36,.22);
  const tracks=mini?4:5;
  for(let side=-1;side<=1;side+=2) for(let row=0;row<5;row++) {
    const sectors=8-row, length=tau/sectors, lat=.18+.262*row;
    for(let cell=0;cell<sectors;cell++) {
      const x=length*(cell+.29*row+.13*side);
      const drift=rand()>.5?1:-1, first=.22+.19*rand(), last=.62+.15*rand();
      const phase=rand(), hot=(cell*3+row)%4===1;
      const coord=m===12?(row+.5)/10*side+.5:m===13?cell/sectors:m===14?row/5:0;
      let signal=1;
      switch(m){
        case 3:signal=.21+1.6*(.5+.5*cos(x-.93*q))**6;break;
        case 4:signal=.32+1.4*(.5+.5*sin(row*1.6+q*4))**4;break;
        case 5:signal=.64+.54*side*sin(q*3);break;
        case 6:signal=.53+.71*((cell+row)%2);break;
        case 7:signal=.28+1.22*((cell+row+floor(q*6))%3===0);break;
        case 8:signal=.29+1.32*(.5+.5*cos(4*x+q*2))**3;break;
        case 9:signal=.25+1.65*(.5+.5*cos(row*1.23-6*q))**3;break;
        case 10:signal=.38+1.54*(.5+.5*cos(8*x-6*q))**3;break;
        case 11:signal=.74+.62*sin(q*5+x*2);break;
        case 12:case 13:case 14:signal=coord>scan?.09:scan-coord<.12?1.95:.9;break;
      }
      for(let i=0;i<tracks;i++) {
        const lane=(i+.5)/tracks-.5, u=x+.02+.054*rand(), v=x+length-.018-.081*rand();
        const a=x+length*(first-lane*drift*.18), b=x+length*(last+lane*drift*.18);
        const y=side*(lat+.164*lane), y2=y+side*drift*.074;
        const corners=[[u,y],[a,y],[a,y2],[b,y2],[b,y],[v,y]];
        const path=[];
        for(let j=0;j<5;j++) {
          const A=corners[j], B=corners[j+1], samples=j%2?1:3;
          for(let k=0;k<samples;k++) path.push(project(A[0]+(B[0]-A[0])*k/samples,A[1]));
        }
        path.push(project(v,y));
        const z=path[6][2]/R, front=.49+.42*z;
        const bright=hot && i===1 || i===0 && row%2===0;
        const width=bright?.79:.39, alpha=front*(bright?1.09:.50+.39*rand())*signal;
        line(path,width,alpha,bright?.28:-.18);
        if(bright) line(path,2.4,front*.13*signal);
        for(const q of [path[0],path.at(-1)]) {
          if(bright && z>-.1) {
            ctx.beginPath();
            ctx.arc(q[0],q[1],1.1,0,tau);
            ctx.lineWidth=.48;
            ctx.strokeStyle=rgb(.46);
            ctx.globalAlpha=Math.min(1,front*signal);
            ctx.stroke();
            ctx.globalAlpha=1;
          } else dot(q,.57,alpha,.26);
        }
        // A packet moves segment by segment without cutting across a bend.
        if(((cell+i+row)%4===0&&signal>.33)||signal>1.8) {
          const speed=m===1?.18:m===6?1.12:.36+phase*.25;
          const f0=m>=12?(q*1.84+i*.03)%1:(t*speed+phase+.073*i)%1;
          const s=(m===3 || (m===6&&side===1)?.999999*(1-f0):f0)*(path.length-1);
          const k=floor(s), f=s-k, A=path[k], B=path[k+1];
          const head=[A[0]+f*(B[0]-A[0]),A[1]+f*(B[1]-A[1])];
          line([...path.slice(Math.max(0,k-2),k+1),head],.97,front,.7);
          glow(head,signal>1.8?8:5,front*.62*signal,.1);
          dot(head,1.04,front*1.15,.94);
        }
      }
    }
  }
  // Two counter-rotating bands and the inclined relay beam.
  for(let belt=0;belt<3;belt++) {
    const count=belt===2?38:76, angle=belt===2?(m===3?q*.93:m===7?-q*1.4:-.95):0;
    function orbital(a,r) {
      return project(a,belt===2?0:belt?.032:-.032,r,lean+angle);
    }
    for(let i=0;i<count;i++) {
      const a=i*tau/count+(belt===1?-.38:.24)*t;
      const r=belt===2?103:91.5;
      const A=orbital(a,r), B=orbital(a+tau/count*(belt===2?1:.85),r);
      const light=.54+A[2]/233, signal=(.5+.5*cos(a*4-3*t))**5;
      line([A,B],belt===2?.48:1.48,light*(.63+.4*signal),.3);
      line([A,B],belt===2?2.5:5,.13*light);
      if(i%9===0 || signal>.9) {
        glow(A,7,light*.43);
        dot(A,.92,light,.89);
      }
    }
  }
  for(let i=0;i<(mini?390:1830);i++) {
    const a=rand()*tau, b=Math.asin(2*rand()-1);
    const r=i%9===0?94+rand()*16:70+rand()*9;
    const q=project(a-.33*t,b,r), f=.51+q[2]/228;
    dot(q,.2+.33*rand(),f*(.27+.55*rand()),abs(sin(a*8)));
    if(i%52===0) line([q,project(a-.075,b,r)],.37,.45*f,.39);
  }
}

function createAvatar(canvas, draw, options = {}) {
  const ctx = canvas.getContext('2d');
  const { sin, cos, PI, sqrt, min, max, hypot } = Math;
  const TAU = PI * 2, mini = !!options.mini;
  const bounded = (x, lo, hi, fallback = 0) => Number.isFinite(x) ? min(hi,max(lo,x)) : fallback;
  const seconds = (x, fallback) => bounded(x,0,1e10,fallback);
  const angle = x => bounded(x,-1e10,1e10);
  let t = seconds(options.time,2.4), last = null, raf = 0, paused = false, gone = false;
  let yaw = angle(options.yaw), pitch = angle(options.pitch), drag = null;
  let boost = bounded(options.boost,0,1), energy, signal = null;
  let mode = 'idle', speed = 1, palette, labels = false, layers = {};
  const choices = {...options.motions};
  let motion = [1,2,3].includes(choices.idle) ? choices.idle : 1, phase = 0;
  let seed, cy, sy, cx, sx;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function recolor(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return;
    const [r, g, b] = hex.slice(1).match(/../g).map(v => parseInt(v, 16));
    const shade = [r*.38 + b*.16, g*.32, b*.58 + r*.18 + g*.17];
    palette = Array.from({length: 65}, (_, i) => {
      const a = (i - 32) / 32;
      const channels = [r,g,b].map((n,j) => Math.round(n + Math.abs(a)*((a < 0 ? shade[j] : 255)-n)));
      return 'rgb(' + channels.join(',') + ')';
    });
  }
  const rgb = (tint = 0) => palette[max(0,min(64,Math.round(32+tint*32)))];
  function p(x, y, z = 0) {
    const x1 = cy*x + sy*z, z1 = cy*z - sy*x;
    const depth = sx*y + cx*z1, lens = 540/(540-depth);
    return [x1*lens,(cx*y-sx*z1)*lens,depth];
  }
  function dot(a, radius = .6, alpha = 1, tint = 0) {
    if (alpha <= 0 || radius <= 0) return;
    if (mini) { radius = max(radius*1.16,.62); alpha *= .92; }
    ctx.globalAlpha = min(1,alpha);
    ctx.fillStyle = rgb(tint);
    if (radius < .61) ctx.fillRect(a[0]-radius,a[1]-radius,2*radius,2*radius);
    else {
      ctx.beginPath();
      ctx.arc(a[0],a[1],radius,0,TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function line(points, width = .35, alpha = .5, tint = 0, close = false) {
    if (points.length < 2 || alpha <= 0) return;
    ctx.globalAlpha = min(1,alpha);
    ctx.lineWidth = mini ? max(.55,width*1.22) : width;
    ctx.strokeStyle = rgb(tint);
    ctx.beginPath();
    ctx.moveTo(points[0][0],points[0][1]);
    for (let i=1; i<points.length; i++) ctx.lineTo(points[i][0],points[i][1]);
    if (close) ctx.closePath();
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  function glow([x,y], radius, alpha, tint = 0) {
    if (alpha <= 0 || radius <= 0) return;
    const grad = ctx.createRadialGradient(x,y,0,x,y,radius);
    const solid = rgb(tint);
    grad.addColorStop(0,solid);
    grad.addColorStop(.35,solid.replace('rgb(','rgba(').replace(')',',0.36)'));
    grad.addColorStop(1,solid.replace('rgb(','rgba(').replace(')',',0)'));
    ctx.globalAlpha = min(1,alpha);
    ctx.fillStyle = grad;
    ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
    ctx.globalAlpha = 1;
  }
  function core(radius) {
    const R = radius*(1+.07*sin(2.3*t)+energy*.12);
    glow([0,0],R*2.7,.38); glow([0,0],R*1.28,.47,.08);
    const nodes = [];
    for (let j=0; j<94; j++) {
      const a = j*2.399963 + t*.62, b = 1-2*j/93;
      const r = R*(.84+.16*sin(9*a+t*4+2*b));
      const u = r*sqrt(1-b*b);
      const v = p(cos(a)*u,b*r,sin(a)*u);
      nodes.push(v);
      for (const k of [5,8,13]) if (j>=k) line([nodes[j-k],v],.3,.25,.54);
      dot(v,.5+.38*sin(8*j+t),.85,.95);
    }
    glow([0,0],R*.59,.86,.5);
    glow([0,0],R*.27,.98,1);
  }
  const kit = { ctx, mini, rand, p, dot, line, glow, rgb, core };
  // 일곱 신호는 각각 0~1의 실측값을 받을 수 있습니다. 비어 있으면 예시 파동을 사용합니다.
  const channels = ['inputs','appraisal','clocks','state','schedulers','stack','outputs'];
  function dataFlow() {
    ctx.font = 'bold 6.2px monospace';
    const points = channels.map((key,i) => {
      const theta = i*2.48 + t*.18;
      const r = 78 - 6*i;
      return p(r*cos(theta),(i-3)*19,r*sin(theta));
    });
    channels.forEach((key,i)=>{
      const value = Number.isFinite(layers[key]) ? min(1,max(0,layers[key])) : .18+.76*(.5+.5*sin(2.6*t-i));
      const a = points[i], b = points[i+1];
      if (b) {
        line([a,b],.45,.22+value*.47,.5);
        const u = (t*1.3+i*.5)%1;
        dot([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],1.25,value,.95);
      }
      glow(a,4+value*12,value*.9,.4); dot(a,1+value,.98,.97);
      const side = a[0]<0 ? -1:1, x=side*113, y=(i-3)*23;
      line([a,[side*72,y],[x,y]],.45,.6,.85);
      ctx.textAlign=side<0?'left':'right';
      ctx.save();
      ctx.globalCompositeOperation='source-over';
      ctx.strokeStyle='#04101c';ctx.lineWidth=1.9;
      ctx.strokeText(key.toUpperCase(),x,y-2);
      ctx.fillStyle='#efffff';ctx.fillText(key.toUpperCase(),x,y-2);
      ctx.restore();
    });
  }
  function response() {
    if (signal !== null) return signal;
    const pulse = (.5 + .5*sin(8*phase))*(.45 + .55*Math.abs(cos(14.17*phase)));
    const stroke = (.5+.5*sin(29*phase))**3;
    return {idle:.055, listening:.24+.14*sin(3.3*phase), thinking:.46+.18*sin(phase*5),
      speaking:.22+.78*pulse, writing:.24+.28*stroke}[mode];
  }
  function snapshot() {
    return {time:t, phase, yaw, pitch, energy, boost, autoplay:!paused};
  }
  function paint(dt = 0) {
    if (gone) return;
    const w = canvas.width, h = canvas.height;
    // 초기 표시, 크기 변경, 재생 재개는 같은 프레임을 그대로 다시 그립니다.
    if (dt > 0) {
      phase = seconds(phase+dt*speed);
      energy += (response()-energy)*(1-Math.exp(-dt*16));
      energy = min(1,energy + boost*.07);
      boost *= Math.exp(-dt*8);
      const rate={idle:.83, listening:.73, thinking:1.68, speaking:1.06, writing:.86};
      t = seconds(t+dt*speed*(rate[mode]+energy*.54));
    }
    cy = cos(yaw); sy = sin(yaw); cx = cos(pitch); sx = sin(pitch);
    seed = 37219;
    const zoom = min(w,h)/258;
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.translate(w*.5,h*.5);
    ctx.scale(zoom,zoom);
    ctx.globalCompositeOperation = 'lighter';
    ctx.save();
    // 모션은 각 모델의 렌더러에서 자체 형상과 신호 경로를 사용해 그립니다.
    glow([0,0],122,.11+energy*.09,-.28);
    draw(Object.assign(kit,{t,mode,motion,phase,e:energy}));
    ctx.restore();
    if (labels && !mini) dataFlow();
    ctx.restore();
  }
  function loop(now) {
    if (paused || gone) return;
    if (last === null || now-last >= 1000/50-1) {
      paint(last === null ? 0 : min(.075,(now-last)*.001));
      last = now;
    }
    raf = requestAnimationFrame(loop);
  }
  function set(next={}) {
    const oldMode=mode, oldMotion=motion, oldSignal=signal;
    if (next.color) recolor(next.color);
    if (typeof next.labels === 'boolean') labels = next.labels;
    if (next.layers && typeof next.layers === 'object') layers = {...next.layers};
    if (['idle','listening','thinking','speaking','writing'].includes(next.mode) && next.mode!==mode) {
      mode = next.mode; motion = [1,2,3].includes(choices[mode]) ? choices[mode] : 1; phase = 0;
    }
    if ([1,2,3].includes(next.motion)) {
      if (next.motion!==motion) phase = 0;
      motion = next.motion; choices[mode]=motion;
    }
    if (Number.isFinite(next.speed)) speed = min(4,max(0,next.speed));
    const hasLevel = Object.hasOwn(next,'level');
    if (hasLevel) signal = bounded(next.level,0,1,null);
    if (paused) {
      if (mode!==oldMode || motion!==oldMotion || (hasLevel && (signal!==null || oldSignal!==null))) {
        energy = response();
      }
      paint();
    }
  }
  function resize() {
    if (mini) { canvas.width = canvas.height = 272; }
    else {
      const ratio = min(2.5,window.devicePixelRatio || 1);
      const cw=canvas.clientWidth, ch=canvas.clientHeight;
      if (!cw || !ch) return;
      canvas.width = max(1,Math.round(cw*ratio));
      canvas.height = max(1,Math.round(ch*ratio));
      // 별도 CSS가 없는 캔버스에서는 해상도 변경이 레이아웃으로 되돌아오지 않게 합니다.
      if (canvas.clientWidth !== cw) canvas.style.width = cw+'px';
      if (canvas.clientHeight !== ch) canvas.style.height = ch+'px';
    }
    paint();
  }
  function pause() { paused = true; cancelAnimationFrame(raf); }
  function play() {
    if (!paused || gone) return;
    last = null; paused = false; raf = requestAnimationFrame(loop);
  }
  function down(ev) {
    if (ev.button !== 0) return;
    drag = [ev.pointerId,ev.clientX,ev.clientY,yaw,pitch];
    canvas.setPointerCapture(ev.pointerId); boost = paused ? 0 : 1;
  }
  function move(ev) {
    if (!drag || drag[0] !== ev.pointerId) return;
    yaw = angle(drag[3]+(ev.clientX-drag[1])*.012);
    pitch = angle(drag[4]+(ev.clientY-drag[2])*.012);
    if (paused) paint();
  }
  function up() { drag = null; }
  function resetView() { yaw = pitch = boost = 0; paint(); }
  const events = { pointerdown:down, pointermove:move, lostpointercapture:up };
  let observer;
  function destroy() {
    pause(); gone = true; observer?.disconnect();
    for (const [event,fn] of Object.entries(events)) canvas.removeEventListener(event,fn);
  }
  recolor('#3beaff');
  set(options);
  // set은 상태나 모션이 바뀌면 phase를 초기화하므로 복원은 그 다음에 합니다.
  phase = seconds(options.phase);
  energy = bounded(options.energy,0,1,response());
  paused = true;
  if (!mini) {
    for (const [event,fn] of Object.entries(events)) canvas.addEventListener(event,fn);
    observer = new ResizeObserver(resize);
    observer.observe(canvas);
  }
  resize();
  if (!mini && options.autoplay !== false) play();
  return { set, pause, play, resetView, snapshot, destroy };
}

function createMicrophone(onLevel = () => {}, onState = () => {}) {
  let current = null, destroyed = false;
  const stopTracks = stream => {
    for (const track of stream?.getTracks() ?? []) track.stop();
  };
  const retry = '오디오가 일시 정지됐습니다. 마이크 연결을 직접 눌러 주세요.';
  function finish(session, status = 'off', message = '마이크 연결을 해제했습니다.') {
    if (!session || current !== session) return;
    current = null;
    session.resolve(false);
    for (const remove of session.listeners) remove();
    if (session.frame != null) session.win.cancelAnimationFrame(session.frame);
    if (session.timer != null) session.win.clearTimeout(session.timer);
    session.source?.disconnect?.();
    session.analyser?.disconnect?.();
    stopTracks(session.stream);
    if (session.audio && session.audio.state !== 'closed') {
      Promise.resolve(session.audio.close()).catch(() => {});
    }
    onLevel(null);
    onState(status, message);
  }
  async function start(session) {
    const {win} = session;
    const doc = win.document ?? globalThis.document;
    const listen = (target, name, handler) => {
      if (!target?.addEventListener) return;
      target.addEventListener(name, handler);
      session.listeners.push(() => target.removeEventListener(name, handler));
    };
    const off = () => finish(session);
    const blocked = message => finish(session, 'blocked', message);
    try {
      const media = (win.navigator ?? globalThis.navigator)?.mediaDevices;
      const Audio = win.AudioContext ?? win.webkitAudioContext;
      if (!media?.getUserMedia || !Audio || !win.requestAnimationFrame) {
        return blocked('마이크를 사용할 수 없습니다. 지원 브라우저에서 HTTPS 또는 localhost로 열어 주세요.');
      }
      if (doc?.hidden) return off();
      listen(doc, 'visibilitychange', () => { if (doc.hidden) off(); });
      listen(win, 'pagehide', off);
      // 클릭 시점에 오디오를 시작해 브라우저의 사용자 동작 요건을 충족합니다.
      const audio = session.audio = new Audio();
      if (audio.state !== 'running') {
        // 사용자 동작이 필요한 브라우저에서는 resume()이 계속 대기할 수 있습니다.
        session.timer = win.setTimeout(() => blocked(retry), 1600);
        let started;
        try {
          started = await Promise.race([audio.resume().then(() => true), session.ready]);
        } catch { return blocked(retry); }
        if (!started || current !== session) return;
        win.clearTimeout(session.timer);
        session.timer = null;
        if (audio.state !== 'running') return blocked(retry);
      }
      listen(audio, 'statechange', () => {
        if (audio.state !== 'running') blocked(retry);
      });
      const stream = await media.getUserMedia({audio:true, video:false});
      // 권한 창에서 취소한 이전 요청이 뒤늦게 승인되어도 다시 켜지지 않습니다.
      if (current !== session) return stopTracks(stream);
      session.stream = stream;
      if (doc?.hidden) return off();
      const tracks = stream.getAudioTracks();
      if (!tracks.length || tracks.some(track => track.readyState === 'ended')) {
        return blocked('사용 가능한 마이크가 없습니다. 입력 장치를 확인해 주세요.');
      }
      for (const track of tracks) listen(track, 'ended', off);
      const analyser = session.analyser = audio.createAnalyser();
      const source = session.source = audio.createMediaStreamSource(stream);
      source.connect(analyser);
      const samples = new Float32Array(512);
      analyser.fftSize = samples.length;
      function meter() {
        if (current !== session) return;
        analyser.getFloatTimeDomainData(samples);
        let sum = 0;
        for (const value of samples) sum += value*value;
        onLevel(Math.min(1, 9*Math.sqrt(sum/samples.length)));
        if (current === session) session.frame = win.requestAnimationFrame(meter);
      }
      session.live = true;
      onState('live', '마이크 음량에 반응합니다.');
      meter();
      session.resolve(true);
    } catch (error) {
      if (error?.name === 'NotAllowedError' || error?.name === 'SecurityError') {
        blocked('마이크 권한을 확인한 뒤 마이크 연결을 다시 눌러 주세요.');
      } else {
        blocked('마이크를 연결하지 못했습니다. 입력 장치와 권한을 확인해 주세요.');
      }
    }
  }
  function connect() {
    if (destroyed) return Promise.resolve(false);
    if (current) return current.ready;
    const session = current = {win:globalThis.window ?? globalThis, live:false, listeners:[]};
    session.ready = new Promise(resolve => { session.resolve = resolve; });
    onState('connecting', '마이크 연결 중…');
    if (current === session) start(session);
    return session.ready;
  }
  return {
    connect,
    disconnect() { finish(current); },
    destroy() { destroyed = true; finish(current); },
    get active() { return !!current?.live; },
    get pending() { return !!current && !current.live; }
  };
}

function createPlayer(canvas, draw, defaults, options) {
  const choices={...defaults.motions,...options.motions};
  const mode=options.mode??defaults.mode;
  const motion=options.motion??choices[mode]??(mode===defaults.mode?defaults.motion:1);
  const initial={...defaults,...options,mode,motion,motions:choices};
  if(mode!==defaults.mode || motion!==defaults.motion){
    if(options.phase===undefined)initial.phase=0;
    if(options.energy===undefined)delete initial.energy;
  }
  if(Number.isFinite(options.level) && options.energy===undefined)delete initial.energy;
  const engine=createAvatar(canvas,draw,initial);
  const vm={mode,motion,color:initial.color,speed:initial.speed,labels:initial.labels,motions:choices,
    playing:initial.autoplay!==false,mic:'off',message:''};
  choices[mode]=motion;
  let deferred=!!initial.autoMic, dead=false;
  const handlers=new Set();
  const notify=()=>{if(!dead)for(const handler of handlers)handler(vm)};
  const mic=createMicrophone(level=>engine.set({level}), (status,message)=>{
    vm.mic=status;
    vm.message=status==='blocked'?message:'';
    if(status==='live' && !vm.playing){vm.playing=true;engine.play()}
    options.onMicState?.(status,message);
    notify();
  });
  function connectMic(){
    deferred=false;
    return mic.connect();
  }
  function disconnectMic(){deferred=false;mic.disconnect()}
  function set(next={}){
    if(dead)return;
    if(['idle','listening','thinking','speaking','writing'].includes(next.mode) && next.mode!==vm.mode){
      vm.mode=next.mode;vm.motion=choices[vm.mode]??1;
    }
    if([1,2,3].includes(next.motion)) vm.motion=choices[vm.mode]=next.motion;
    if(/^#[0-9a-f]{6}$/i.test(next.color))vm.color=next.color;
    if(typeof next.labels==='boolean')vm.labels=next.labels;
    if(Number.isFinite(next.speed))vm.speed=Math.min(4,Math.max(0,next.speed));
    engine.set(next);
    if(Object.keys(next).some(k=>k!=='level'&&k!=='layers'))notify();
  }
  function play(){
    if(dead)return;
    vm.playing=true;engine.play();notify();
    if(deferred)connectMic();
  }
  function pause(){
    vm.playing=false;mic.disconnect();engine.pause();notify();
  }
  function destroy(){
    if(dead)return;
    dead=true;handlers.clear();mic.destroy();engine.destroy();
  }
  const player={
    set,play,pause,resetView:engine.resetView,snapshot:engine.snapshot,destroy,
    connectMic,disconnectMic,
    subscribe(handler){handlers.add(handler);handler(vm);return ()=>handlers.delete(handler)}
  };
  if(deferred && vm.playing)connectMic();
  return player;
}

function modelPalette(id,color){
  const palette=['#ff537e','#ffa257','#ffda66','#42f0ca','#47dfff','#618cff','#ae89ff'];
  if(!palette.includes(color)){
    const distance=value=>[1,3,5].reduce((d,k)=>d+(parseInt(value.slice(k,k+2),16)-parseInt(color.slice(k,k+2),16))**2,0);
    const closest=palette.filter(v=>Number(id)>9||v!==palette[0]).reduce((a,b)=>distance(a)<distance(b)?a:b);
    palette[palette.indexOf(closest)]=color;
  }
  return palette;
}

function bindPlayer(root,player,info,labels){
  const id=key=>root.querySelector('#'+key);
  const all=sel=>[...root.querySelectorAll(sel)];
  const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
  const title=(el,name)=>{el.title=name;el.setAttribute('aria-label',name)};
  const icon=name=>'<svg class="icon" aria-hidden="true"><use href="#i'+name+'"></use></svg>';
  const full=!!id('stage');
  const mic=id('mic'), play=id('play');
  let state;
  if(!mic||!play)return player;
  if(full){
    all('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));
    id('name').textContent=info.name;
    id('bigName').textContent=info.name;
    id('capId').textContent='CAPSULE '+info.id;
    id('description').textContent=info.desc;
    id('reelColor').hidden=+info.id<2||+info.id>9;
    id('reelColor').onclick=()=>player.set({color:'#ff537e'});
    const palette=modelPalette(info.id,info.color);
    for(const color of palette){
      const b=document.createElement('button');
      title(b,color.toUpperCase()+(color===info.color?' 기본색':''));
      b.dataset.color=color;
      b.style.setProperty('--swatch',color);
      b.onclick=()=>player.set({color});
      id('swatches').append(b);
    }
    id('speed').oninput=e=>player.set({speed:Number(e.target.value)});
    id('custom').oninput=e=>player.set({color:e.target.value});
    id('home').onclick=player.resetView;
    id('signals').onclick=()=>player.set({labels:!state.labels});
    id('restore').onclick=()=>{
      player.disconnectMic();player.resetView();
      for(const k of Object.keys(labels))state.motions[k]=1;
      player.set({mode:'idle',motion:1,speed:1,color:info.color,labels:false,level:null});
    };
    id('expand').onclick=()=>{
      const big=id('workspace').classList.toggle('focused');
      id('settings').inert=big;
      title(id('expand'),big?'축소하기':'크게 보기');
      id('expand').innerHTML=icon(big?'Minimize':'Maximize');
    };
  }
  for(const btn of all('[data-mode]'))btn.onclick=()=>{
    player.disconnectMic();
    const mode=btn.dataset.mode;
    player.set({mode,motion:state.motions[mode]??1,level:null});
    player.play();
  };
  for(const btn of all('[data-motion]'))btn.onclick=()=>{
    player.set({motion:Number(btn.dataset.motion)});player.play();
  };
  play.onclick=()=>state.playing?player.pause():player.play();
  mic.onclick=async()=>{
    if(state.mic==='live'||state.mic==='connecting')player.disconnectMic();
    else if(await player.connectMic())player.set({mode:'listening',motion:state.motions.listening??1});
  };
  const keydown=ev=>{
    if(ev.key==='Escape'&&id('workspace')?.classList.contains('focused'))id('expand').click();
    if(ev.code==='Space'&&!['INPUT','BUTTON'].includes(ev.target.tagName)){ev.preventDefault();play.click()}
  };
  root.addEventListener('keydown',keydown);
  player.subscribe(s=>{
    state=s;
    const active=s.mic==='live', pending=s.mic==='connecting';
    const action=s.playing?'일시 정지':'재생';
    const micLabel=active?'연결 해제':pending?'연결 취소':'마이크 연결';
    title(play,action);title(mic,micLabel);pressed(mic,active);
    play.innerHTML=full?icon(s.playing?'Pause':'Play'):action;
    mic.innerHTML=(full?icon(active?'MicOff':'Mic'):'')+micLabel;
    id('feedback').textContent=s.message;
    for(const b of all('[data-mode]'))pressed(b,b.dataset.mode===s.mode);
    for(const b of all('[data-motion]')){
      b.textContent=labels[s.mode][Number(b.dataset.motion)-1];pressed(b,+b.dataset.motion===s.motion);
    }
    if(!full){
      id('miniBar').classList.toggle('keep',!s.playing||pending||active||!!s.message);
      return;
    }
    id('stage').style.setProperty('--tint',s.color);
    id('live').classList.toggle('still',!s.playing);
    id('live').querySelector('b').textContent=!s.playing?'PAUSED':active?'MIC LIVE':'LIVE';
    id('speed').value=s.speed;id('rate').textContent=s.speed.toFixed(1)+'×';
    id('speed').style.setProperty('--pos',Math.max(0,Math.min(100,(s.speed-.2)*100/1.8))+'%');
    id('custom').value=s.color;id('hex').textContent=s.color.toUpperCase();
    all('[data-color]').forEach(b=>pressed(b,b.dataset.color===s.color));
    pressed(id('signals'),s.labels);
    title(id('signals'),s.labels?'데이터 경로 숨기기':'데이터 경로 표시');
  });
  const dispose=player.destroy;
  player.destroy=()=>{root.removeEventListener('keydown',keydown);dispose()};
  return player;
}

export function mountPlayer(container, options = {}) {
  const host=document.createElement('div');
  host.style.width='100%';
  container.append(host);
  const root=host.attachShadow({mode:'open'});
  const style=document.createElement('style');
  style.textContent=playerCSS;
  root.innerHTML=playerHTML;
  root.prepend(style);
  const avatar=mountAvatar(root.getElementById('avatar'),options);
  bindPlayer(root,avatar,modelInfo,motionLabels);
  const release=avatar.destroy;
  avatar.destroy=()=>{release();host.remove()};
  return avatar;
}

const playerHTML="<div class=\"solo\"><canvas id=\"avatar\" width=\"640\" height=\"640\" aria-label=\"CIRCUIT 데이터 아바타\"></canvas>\n    <div><button data-mode=\"idle\">대기</button><button data-mode=\"listening\">듣기</button><button data-mode=\"thinking\">생각</button><button data-mode=\"speaking\">말하기</button><button data-mode=\"writing\">글 작성</button></div>\n    <div><button data-motion=\"1\"></button><button data-motion=\"2\"></button><button data-motion=\"3\"></button></div>\n    <div id=\"miniBar\"><button id=\"play\">재생</button><button id=\"mic\">마이크 연결</button><span id=\"feedback\" role=\"status\"></span></div></div>";
const playerCSS="\n    *{box-sizing:border-box}\n    .solo{display:grid;justify-items:center;gap:12px;width:100%;font:14px system-ui;color:#d5ecff;text-align:center}\n    #avatar{display:block;width:min(94%,86vh);width:min(94%,86dvh);height:auto;aspect-ratio:1;cursor:grab;touch-action:none}\n    #avatar:active{cursor:grabbing}\n    #miniBar{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap}\n    .bare #miniBar{position:fixed;bottom:10px;left:0;right:0;opacity:.25}\n    .bare #miniBar:hover,.bare #miniBar:focus-within,.bare #miniBar.keep{opacity:1}\n    button{cursor:pointer;border:1px solid #2d455b;border-radius:8px;background:#0e1d2b;color:#c8deec;padding:8px 13px;margin:2px}\n    button:hover,button[aria-pressed=true]{background:#53ebfc;color:#031520}\n    #feedback{width:100%;color:#ffdb98}\n    @media(hover:none){.bare #miniBar{opacity:1}}";
