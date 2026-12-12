// Canvas에 3차원 점과 곡선을 투영합니다. 각 인스턴스는 독립적으로 작동합니다.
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
