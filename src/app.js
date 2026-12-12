const $=id=>document.getElementById(id);
const $$=selector=>[...document.querySelectorAll(selector)];
const icon=name=>'<svg class="icon" aria-hidden="true"><use href="#i'+name+'"></use></svg>';
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pressed=(button,on)=>button.setAttribute('aria-pressed',String(on));
const setTitle=(button,text)=>{button.title=text;button.setAttribute('aria-label',text)};
const storageKey='avatar-lab.v1';
let stored={};
try { stored=JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
let favorites=new Set(Array.isArray(stored.favorites)?stored.favorites:[]);
let filtered=false,addedOnly=false,showAll=false,paused=reduced,active=0,avatar,toastTimer,format,captured;
const microphone=createMicrophone(level=>avatar?.set({level}), (status,message)=>{
  const live=status==='live', connecting=status==='connecting';
  pressed($('mic'),live);
  $('mic').innerHTML=icon(live?'MicOff':'Mic')+(live?'연결 해제':connecting?'연결 취소':'마이크 연결');
  if(status==='blocked')notice(message);
  if(live){
    chooseMode('listening');
    if(paused)toggle();else sync();
  }else if(avatar)sync();
});
const settings=catalog.map(defaults);
const current=()=>catalog[active], options=()=>settings[active];
const persist=()=>{
  try {localStorage.setItem(storageKey,JSON.stringify({favorites:[...favorites]}));}
  catch {notice('브라우저 저장이 차단되어 이 창에서만 즐겨찾기를 유지합니다.');}
};
const notice=text=>{
  clearTimeout(toastTimer);$('notice').textContent=text;
  toastTimer=setTimeout(()=>$('notice').textContent='',3500);
};
$$('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));
const rail=$('rail');
const cards=catalog.map((model,index)=>{
  const button=document.createElement('button');
  button.className='tile';
  button.style.setProperty('--c',model.color);
  button.innerHTML='<span class="idx">'+model.id+'</span><span class="mark"></span><canvas aria-hidden="true"></canvas><strong>'+model.name+'</strong>';
  button.onclick=()=>{
    select(index);
    if(matchMedia('(max-width:840px)').matches) $('stage').scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'});
  };
  rail.append(button);
  const picture=button.querySelector('canvas');
  createAvatar(picture,model.draw,{mini:true,time:2.4,color:model.color}).destroy();
  return button;
});
function visibleIndices() {
  return cards.flatMap((el,i)=>el.hidden ? [] : [i]);
}
function updatePaging() {
  const end=rail.scrollWidth-rail.clientWidth;
  $('rewind').disabled=rail.scrollLeft<=2;
  $('forward').disabled=rail.scrollLeft>=end-2;
  document.querySelector('.paging').hidden=showAll||end<2;
}
rail.addEventListener('scroll',updatePaging,{passive:true});
new ResizeObserver(updatePaging).observe(rail);
function reveal(){
  const tile=cards[active];
  if(showAll||tile.hidden) return;
  const a=tile.getBoundingClientRect(),r=rail.getBoundingClientRect();
  const diff=a.left<r.left-1?a.left-r.left:(a.right>r.right+1?a.right-r.right:0);
  if(diff)rail.scrollBy({left:diff,behavior:reduced?'instant':'smooth'});
}
function page(dir){
  const tiles=visibleIndices();
  if(!tiles.length)return;
  const step=tiles.length>1 ? cards[tiles[1]].offsetLeft-cards[tiles[0]].offsetLeft : 0;
  rail.scrollBy({left:dir*step*Math.max(1,Math.floor((rail.clientWidth+16)/step)),behavior:reduced?'instant':'smooth'});
}
$('forward').onclick=()=>page(1);
$('rewind').onclick=()=>page(-1);
rail.addEventListener('wheel',ev=>{
  if(showAll||ev.ctrlKey||Math.abs(ev.deltaX)>=Math.abs(ev.deltaY))return;
  if((ev.deltaY>0&&rail.scrollLeft+rail.clientWidth<rail.scrollWidth-1)||(ev.deltaY<0&&rail.scrollLeft>1)){
    ev.preventDefault();rail.scrollBy({left:ev.deltaY*2,behavior:'smooth'});
  }
},{passive:false});
function browse(){
  cards.forEach((button,i)=>{
    const fav=favorites.has(catalog[i].slug);
    button.hidden=(filtered&&!fav)||(addedOnly&&!catalog[i].added);
    button.querySelector('.mark').innerHTML=fav?icon('Star'):'';
    pressed(button,i===active);
  });
  const count=visibleIndices().length;
  $('count').textContent=count;
  rail.hidden=!count;$('empty').hidden=!!count;
  pressed($('stars'),filtered);
  pressed($('added'),addedOnly);
  pressed($('grid'),showAll);
  $('grid').innerHTML=icon(showAll?'Rows3':'LayoutGrid')+(showAll?'한 줄 보기':'전체 보기');
  rail.classList.toggle('all',showAll);
  const fav=favorites.has(current().slug);
  pressed($('favorite'),fav);
  setTitle($('favorite'),fav?'즐겨찾기에서 제거':'즐겨찾기에 추가');
  updatePaging();
}
$('favorite').onclick=()=>{
  const id=current().slug;
  if(favorites.has(id))favorites.delete(id);else favorites.add(id);
  persist();browse();
};
function applyFilter(stars,added){
  filtered=stars;addedOnly=added;browse();
  const ids=visibleIndices();
  if(ids.length && !ids.includes(active))select(ids[0]);
  reveal();
}
$('added').onclick=()=>applyFilter(false,!addedOnly);
$('stars').onclick=()=>applyFilter(!filtered,false);
$('resetFilter').onclick=()=>applyFilter(false,false);
$('grid').onclick=()=>{showAll=!showAll;browse();reveal()};
function navigate(step){
  const choices=visibleIndices();
  if(!choices.length){filtered=false;browse();return navigate(step);}
  const from=choices.indexOf(active);
  select(choices[from===-1?(step>0?0:choices.length-1):(from+step+choices.length)%choices.length]);
}
$('prev').onclick=()=>navigate(-1);$('next').onclick=()=>navigate(1);
function select(index){
  const state=options().mode;
  active=index;
  chooseMode(microphone.active?'listening':state);
  const m=current();
  avatar?.destroy();
  $('name').textContent=m.name;
  $('name').style.fontSize='';
  $('capId').textContent='CAPSULE '+m.id;
  $('description').textContent=m.desc;
  $('bigName').textContent=m.name;
  $('hero').setAttribute('aria-label',m.name+' 아바타, 드래그로 회전');
  avatar=createAvatar($('hero'),m.draw,{...options(),time:2.4,autoplay:!paused&&!document.hidden});
  $('screen').classList.remove('enter');void $('screen').offsetWidth;$('screen').classList.add('enter');
  $('reelColor').hidden=index===0||index>=9;
  drawSwatches();sync();browse();reveal();fitName();
}
function fitName(){
  const h=$('name');h.style.fontSize='';
  const size=parseFloat(getComputedStyle(h).fontSize);
  if(h.scrollWidth>h.clientWidth) h.style.fontSize=(size*h.clientWidth/h.scrollWidth*.98)+'px';
}
window.addEventListener('resize',fitName);
function drawSwatches() {
  const c=current().color,palette=modelPalette(current().id,c);
  $('swatches').replaceChildren(...palette.map(value=>{
    const el=document.createElement('button');setTitle(el,value.toUpperCase()+(value===c?' 기본색':''));
    el.style.setProperty('--swatch',value);el.dataset.color=value;
    el.onclick=()=>{options().color=value;sync()};return el;
  }));
}
function sync(){
  const o=options();
  avatar.set(o);
  $('stage').style.setProperty('--tint',o.color);
  $$('[data-mode]').forEach(el=>pressed(el,el.dataset.mode===o.mode));
  $$('[data-motion]').forEach((el,i)=>{
    el.textContent=current().motions[o.mode][i];
    pressed(el,i+1===o.motion);
  });
  $$('[data-color]').forEach(el=>pressed(el,el.dataset.color===o.color));
  $('custom').value=o.color;$('hex').textContent=o.color.toUpperCase();
  $('speed').value=o.speed;$('rate').textContent=o.speed.toFixed(1)+'×';
  $('speed').style.setProperty('--pos',((o.speed-.2)/1.8*100)+'%');
  pressed($('signals'),o.labels);
  setTitle($('signals'),o.labels?'데이터 경로 숨기기':'데이터 경로 표시');
  $('play').innerHTML=icon(paused?'Play':'Pause');setTitle($('play'),paused?'재생':'일시 정지');
  $('live').classList.toggle('still',paused);
  $('live').querySelector('b').textContent=paused?'PAUSED':microphone.active?'MIC LIVE':'LIVE';
}
$('speed').oninput=ev=>{options().speed=Number(ev.target.value);sync()};
$('custom').oninput=ev=>{options().color=ev.target.value;sync()};
$('reelColor').onclick=()=>{options().color='#ff537e';sync();};
$('signals').onclick=()=>{options().labels=!options().labels;sync()};
$('restore').onclick=()=>{
  stopMic();settings[active]=defaults(current());avatar.resetView();sync();notice('이 모델의 설정을 초기화했습니다.');
};
$('home').onclick=()=>avatar.resetView();
function toggle(){
  paused=!paused;
  if(paused){avatar.pause();stopMic()}else avatar.play();
  sync();
}
$('play').onclick=toggle;
function expand() {
  const big=document.body.classList.toggle('focused');
  setTitle($('expand'),big?'축소하기':'크게 보기');$('expand').innerHTML=icon(big?'Minimize':'Maximize');
  $('expand').focus({preventScroll:true});
  document.querySelector('.settings').inert=big;
  document.querySelector('.library').inert=big;
  document.querySelector('header').inert=big;
}
$('expand').onclick=expand;
document.addEventListener('keydown',ev=>{
  if(document.querySelector('dialog[open]')||ev.altKey||ev.metaKey||ev.ctrlKey||ev.target.tagName==='INPUT')return;
  if(ev.key==='Escape' && document.body.classList.contains('focused'))expand();
  if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){ev.preventDefault();navigate(ev.key==='ArrowLeft'?-1:1)}
  if(ev.code==='Space'&&ev.target.tagName!=='BUTTON'){ev.preventDefault();toggle()}
});
function chooseMode(name){
  const o=options();o.mode=name;o.motion=o.motions[name]??1;
}
$$('[data-mode]').forEach(el=>el.onclick=()=>{
  stopMic();chooseMode(el.dataset.mode);
  if(paused)toggle();else sync();
});
$$('[data-motion]').forEach(el=>el.onclick=()=>{
  const o=options();
  o.motions[o.mode]=o.motion=Number(el.dataset.motion);
  if(paused)toggle();else sync();
});
function stopMic(){microphone.disconnect()}
$('mic').onclick=()=>{
  if(microphone.active||microphone.pending)stopMic();
  else microphone.connect();
};
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){stopMic();avatar.pause();sync()}
  else if(!paused&&!$('source').open)avatar.play();
});
window.addEventListener('pagehide',stopMic);
function save(name,text) {
  const url=URL.createObjectURL(new Blob([text],{type:name.endsWith('.html')?'text/html;charset=utf-8':'text/javascript;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=name;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
// 대화창을 열기 전에 한 번만 읽습니다. 탭이나 포함 옵션을 바꿔도 같은 프레임을 내보냅니다.
function captureSettings(){
  const o=options();
  return {...o,motions:{...o.motions},...avatar.snapshot(),autoplay:!paused};
}
$('download').onclick=()=>{
  const settings={...captureSettings(),capsule:true,autoMic:microphone.active};
  save(current().slug+'.html',renderSource(current(),settings,'html'));
};
function showFormat(key){
  format=key;
  const m=current(), preview=key==='preview';
  const config={...captured,capsule:$('capsule').checked,autoMic:$('autoMic').checked};
  $$('[data-type]').forEach(b=>pressed(b,b.dataset.type===key));
  $('filename').textContent=m.slug+({html:'.html',js:'.mjs',use:'-example.html',preview:'.html'})[key];
  $('savedView').textContent=(captured.autoplay?'재생':'일시 정지')+' · 현재 장면';
  $('micNote').hidden=!config.autoMic;
  $('instructions').textContent={
    html:'현재 장면과 설정이 들어 있는 단독 파일입니다. 저장 후 브라우저에서 열어 보세요.',
    js:'mountAvatar는 캔버스에, mountPlayer는 제어판이 있는 영역에 연결합니다. 연결 예제와 함께 저장하세요.',
    use:'선택한 옵션은 '+m.slug+'.mjs에 저장됩니다. 같은 설정으로 JS 모듈과 예제를 저장한 뒤 웹 서버에서 여세요.',
    preview:'새 파일의 시작 장면입니다. 여기서 바꾼 설정은 저장할 코드에 영향을 주지 않습니다.'
  }[key];
  const exported=renderSource(m,config,preview?'html':key);
  $('code').textContent=exported;
  $('lines').textContent=exported.split('\n').length+' lines';
  document.querySelector('.codewrap').hidden=preview;
  $('standalone').hidden=!preview;
  if(preview){
    $('standalone').srcdoc=config.autoMic?renderSource(m,{...config,autoMic:false},'html'):exported;
  }else $('standalone').removeAttribute('srcdoc');
  $('code').parentElement.scrollTop=0;
  $('code').parentElement.scrollLeft=0;
  document.querySelector('.result').textContent='';
}
$('getCode').onclick=()=>{
  captured=captureSettings();
  $('autoMic').checked=microphone.active;
  stopMic();
  avatar.pause();
  $('srcTitle').textContent=current().name+' 코드';
  $('srcId').textContent='CAPSULE '+current().id;
  showFormat('html');$('source').showModal();
};
$('source').addEventListener('close',()=>{
  $('standalone').removeAttribute('srcdoc');
  captured=null;
  if(!paused&&!document.hidden)avatar.play();
});
$('capsule').onchange=$('autoMic').onchange=()=>showFormat(format);
$$('[data-type]').forEach(b=>b.onclick=()=>showFormat(b.dataset.type));
$('saveCode').onclick=()=>save($('filename').textContent,$('code').textContent);
$('copy').onclick=async()=>{
  const msg=document.querySelector('.result');
  try {
    await navigator.clipboard.writeText($('code').textContent);
  }catch{
    if(format==='preview')showFormat('html');
    const range=document.createRange();range.selectNodeContents($('code'));
    const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);
    try{if(!document.execCommand('copy'))throw Error();sel.removeAllRanges()}
    catch {msg.textContent='전체 코드를 선택했습니다. Ctrl+C 또는 ⌘C를 누르세요.';return}
  }
  msg.textContent=$('filename').textContent+' 코드를 복사했습니다.';
};
$('guide').onclick=()=>$('help').showModal();
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$$('dialog').forEach(el=>el.onclick=e=>{
  const box=el.getBoundingClientRect();
  if(e.target===el&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))el.close();
});
select(0);
document.fonts.ready.then(fitName);
