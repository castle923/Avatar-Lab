// node tests/player-mic.mjs · 배포된 내보내기 함수를 사용하며 장치와 브라우저가 필요 없습니다.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setImmediate as flush} from 'node:timers/promises';

const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const start = index.indexOf('const motionLabels='), end = index.indexOf('const $=id=>', start);
assert.ok(start > 0 && end > start);
const {catalog, defaults, renderSource} = new Function(
  '"use strict";\n' + index.slice(start, end) + '\nreturn {catalog,defaults,renderSource};'
)();
const model = catalog.find(item => item.slug === 'ribbon');
async function exported(settings) {
  const source = renderSource(model, {
    ...defaults(model), mode:'listening', motion:3, capsule:false, autoMic:true, ...settings
  }, 'js');
  return import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
}

async function mount(t, settings = {}, options = {}) {
  const events = [], requests = [], tracks = [], audio = [], frames = new Map();
  let frameID = 0, time = 0, state;
  const win = Object.assign(new EventTarget(), {
    devicePixelRatio:1, document:new EventTarget(), sample:0.2,
    requestAnimationFrame(fn) { frames.set(++frameID, fn); return frameID; },
    cancelAnimationFrame(id) { frames.delete(id); },
    navigator:{mediaDevices:{getUserMedia(constraints) {
      assert.deepEqual(constraints, {audio:true, video:false});
      return new Promise((resolve, reject) => requests.push({
        grant() {
          const track = Object.assign(new EventTarget(), {
            readyState:'live', stop() { this.readyState = 'ended'; }
          });
          tracks.push(track);
          resolve({getTracks:() => [track], getAudioTracks:() => [track]});
        },
        deny() { reject({name:'NotAllowedError'}); }
      }));
    }}},
    AudioContext:class extends EventTarget {
      constructor() { super(); audio.push(this); this.state = 'running'; }
      createMediaStreamSource() { return {connect(){}, disconnect(){}}; }
      createAnalyser() { return {getFloatTimeDomainData(data) { data.fill(win.sample); }, disconnect(){}}; }
      async close() { this.state = 'closed'; }
    }
  });
  const env = {
    window:win, ResizeObserver:class { observe() {} disconnect() {} },
    requestAnimationFrame:win.requestAnimationFrame, cancelAnimationFrame:win.cancelAnimationFrame
  };
  const saved = Object.getOwnPropertyDescriptors(globalThis);
  Object.assign(globalThis, env);
  t.after(() => {
    for (const key in env) {
      if (saved[key]) Object.defineProperty(globalThis, key, saved[key]);
      else delete globalThis[key];
    }
    assert.equal(frames.size, 0);
    for (const track of tracks) assert.equal(track.readyState, 'ended');
    for (const context of audio) assert.equal(context.state, 'closed');
  });
  // 픽셀 비교는 parity.mjs에서 수행하고, 여기서는 실제 엔진의 음량 반응을 측정합니다.
  const ctx = {
    createRadialGradient() { return {addColorStop(){}}; },
    save(){}, restore(){}, translate(){}, scale(){}, clearRect(){}, fillRect(){},
    beginPath(){}, closePath(){}, moveTo(){}, lineTo(){}, stroke(){}, arc(){}, fill(){}
  };
  const canvas = Object.assign(new EventTarget(), {clientWidth:160, clientHeight:160, getContext:() => ctx});
  const {mountAvatar} = await exported(settings);
  const player = mountAvatar(canvas, {...options, onMicState:status => events.push(status)});
  player.subscribe(vm => { state = {...vm}; });
  function advance(count) {
    for (let i = 0; i < count; i++) {
      time += 75;
      const queue = [...frames.values()];
      frames.clear();
      for (const fn of queue) fn(time);
    }
  }
  return {player, win, requests, tracks, events, frames, audio, advance, state:() => state};
}

test('automatic connection drives energy and survives programmatic mode changes', async t => {
  const {player, win, requests, tracks, events, advance, state} = await mount(t);
  assert.deepEqual(events, ['connecting']);
  requests[0].grant();
  await flush();
  assert.deepEqual(events, ['connecting','live']);
  assert.equal(state().motion, 3);
  advance(5);
  assert.ok(player.snapshot().energy > 0.95);
  win.sample = 0;
  for (const mode of ['thinking','speaking','writing','idle','listening']) {
    player.set({mode});
    assert.equal(state().mode, mode);
    assert.equal(state().mic, 'live');
    advance(1);
  }
  assert.ok(player.snapshot().energy < 0.05);
  assert.equal(state().motion, 3);
  player.disconnectMic();
  assert.equal(tracks[0].readyState, 'ended');
  assert.equal(state().mic, 'off');
  advance(3);
  assert.ok(player.snapshot().energy > 0.2);
  player.pause();
  player.play();
  assert.equal(requests.length, 1);
  player.destroy();
});

test('paused export waits for play and pause releases the stream', async t => {
  const {player, requests, tracks, events, frames, audio} = await mount(t, {autoplay:false});
  assert.equal(events.length + requests.length + frames.size + audio.length, 0);
  player.play();
  player.play();
  assert.equal(requests.length, 1);
  requests[0].grant();
  await flush();
  player.pause();
  assert.deepEqual(events, ['connecting','live','off']);
  assert.equal(tracks[0].readyState, 'ended');
  assert.equal(frames.size, 0);
  player.destroy();
});

test('permission denial allows explicit retry and destroy releases live input', async t => {
  const {player, requests, events, state} = await mount(t);
  requests[0].deny();
  await flush();
  assert.equal(state().mic, 'blocked');
  assert.match(state().message, /권한/);
  const retry = player.connectMic();
  requests[1].grant();
  assert.equal(await retry, true);
  assert.equal(state().message, '');
  assert.equal(state().mic, 'live');
  player.destroy();
  assert.deepEqual(events, ['connecting','blocked','connecting','live','off']);
  assert.equal(await player.connectMic(), false);
  assert.equal(requests.length, 2);
});

for (const where of ['export','mount']) {
  test('opting out at ' + where + ' prevents automatic requests', async t => {
    const optOut = {autoMic:false};
    const {player, requests, events, audio} = await mount(t,
      where === 'export' ? optOut : {}, where === 'mount' ? optOut : {});
    player.set({mode:'listening'});
    player.pause();
    player.play();
    await flush();
    assert.equal(events.length + requests.length + audio.length, 0);
    player.destroy();
  });
}

test('destroy while waiting discards a late grant', async t => {
  const {player, requests, events, tracks} = await mount(t);
  player.destroy();
  requests[0].grant();
  await flush();
  assert.equal(tracks[0].readyState, 'ended');
  assert.deepEqual(events, ['connecting','off']);
});
