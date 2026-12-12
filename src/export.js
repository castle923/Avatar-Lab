// 세 형식 모두 탭을 열기 직전의 같은 설정과 프레임을 사용합니다.
function renderSource(model, settings, type) {
  const {color,speed,mode,motion,motions,labels,time=2.4,phase=0,yaw=0,pitch=0,
         energy,boost=0,autoplay=true,autoMic=false,capsule=false}=settings;
  const config=JSON.stringify({color,speed,mode,motion,motions,labels,time,phase,yaw,pitch,energy,boost,autoplay,autoMic},null,2);
  const info=JSON.stringify({id:model.id,name:model.name,desc:model.desc,color:model.color});
  const prefix=type==='js'?'export ':'';
  const api=`// Avatar Lab · ${model.id} ${model.name}
// 상태마다 왼쪽부터 motion 1, 2, 3
${prefix}const motionLabels = ${JSON.stringify(model.motions,null,2)};
const modelInfo = ${info};
const initialState = ${config};
${prefix}function mountAvatar(canvas, options = {}) {
  return createPlayer(canvas, ${model.slug}, initialState, options);
}

${[model.draw,createAvatar,createMicrophone,createPlayer,modelPalette,bindPlayer].map(fn=>fn.toString()).join('\n\n')}`;
  const skin=capsule?capsuleSkin:null;
  const controls='<div id="miniBar"><button id="play">재생</button><button id="mic">마이크 연결</button><span id="feedback" role="status"></span></div>';
  const canvas=`<canvas id="avatar" width="640" height="640" aria-label="${model.name} 데이터 아바타"></canvas>`;
  const smallCSS=`
    *{box-sizing:border-box}
    .solo{display:grid;justify-items:center;gap:12px;width:100%;font:14px system-ui;color:#d5ecff;text-align:center}
    #avatar{display:block;width:min(94%,86vh);width:min(94%,86dvh);height:auto;aspect-ratio:1;cursor:grab;touch-action:none}
    #avatar:active{cursor:grabbing}
    #miniBar{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap}
    .bare #miniBar{position:fixed;bottom:10px;left:0;right:0;opacity:.25}
    .bare #miniBar:hover,.bare #miniBar:focus-within,.bare #miniBar.keep{opacity:1}
    button{cursor:pointer;border:1px solid #2d455b;border-radius:8px;background:#0e1d2b;color:#c8deec;padding:8px 13px;margin:2px}
    button:hover,button[aria-pressed=true]{background:#53ebfc;color:#031520}
    #feedback{width:100%;color:#ffdb98}
    @media(hover:none){.bare #miniBar{opacity:1}}`;
  const pageCSS='html{color-scheme:dark}body{margin:0;min-height:100vh;min-height:100dvh;background:#060b12;display:grid;align-items:center;justify-items:center}#player{width:min(96%,1500px);margin:2vh auto}';
  const notes=`// avatar.set({mode:'speaking',level:0.8}); // level 0~1, 자동 반응으로 복귀할 때 null
// avatar.set({mode:'writing',motion:2,level:null}); // ${model.motions.writing[1]}
// avatar.set({labels:true,layers:{inputs:0.5,state:0.6,outputs:1}});
// avatar.set({speed:1.2,color:'#6efbcd'});
// avatar.pause(); avatar.play(); avatar.resetView();
// await avatar.connectMic(); avatar.disconnectMic(); // 브라우저 권한 필요
// avatar.destroy(); // 화면에서 제거할 때 호출`;
  const start=`<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${model.name} · Avatar Lab</title>
<style>${pageCSS}</style>
</head>`;
  if(type==='use')return `${start}
<body>
<div id="player"></div>
<script type="module">
import { mountPlayer, mountAvatar, motionLabels } from './${model.slug}.mjs';
// 버튼이 있는 플레이어를 연결합니다. 설정은 같은 시점에 저장한 모듈에 있습니다.
const avatar = mountPlayer(document.getElementById('player'));
// 캔버스만 필요한 경우 위 한 줄을 다음으로 교체하고 canvas 요소를 준비하세요.
// const avatar = mountAvatar(document.querySelector('canvas'));
${notes}
<\/script>
</body>
</html>
`;
  const panel=skin?skin.html:`<div class="solo">${canvas}
    <div>${['대기','듣기','생각','말하기','글 작성'].map((name,i)=>'<button data-mode="'+Object.keys(model.motions)[i]+'">'+name+'</button>').join('')}</div>
    <div><button data-motion="1"></button><button data-motion="2"></button><button data-motion="3"></button></div>
    ${controls}</div>`;
  const player=`${prefix}function mountPlayer(container, options = {}) {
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

const playerHTML=${JSON.stringify(panel)};
const playerCSS=${JSON.stringify(skin?skin.css:smallCSS)};${skin?'\n/*\n'+skin.license.replaceAll('*/','* /')+'\n*/':''}`;
  if(type==='js')return `// import { mountAvatar, mountPlayer } from './${model.slug}.mjs';
// const avatar = mountAvatar(document.querySelector('canvas'));
// const panel = mountPlayer(document.getElementById('player'));
${notes}

${api}

${player}
`;
  return `${start}
<body>
${skin?'<div id="player"></div>':'<style>'+smallCSS+'</style><div class="solo bare">'+canvas+controls+'</div>'}
<script>
${api}

${skin?player:''}
${skin?"const avatar = mountPlayer(document.getElementById('player'));":"const avatar = mountAvatar(document.getElementById('avatar'));\nif (document.querySelector) bindPlayer(document,avatar,modelInfo,motionLabels);"}
${notes}
<\/script>
</body>
</html>
`;
}
function defaults(model) {
  return {color:model.color,speed:1,mode:'idle',motion:1,motions:{},labels:false};
}
