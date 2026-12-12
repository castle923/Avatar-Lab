// 배포용 index.html에 포함된 엔진과 내보내기 함수를 그대로 사용합니다.
// node tests/parity.mjs · 별도 빌드 또는 결과 파일 생성 없이 실행합니다.
import assert from 'node:assert/strict';
import {fork} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const index = new URL('../index.html', import.meta.url);
const page = readFileSync(index, 'utf8');
const digest = data => createHash('sha256').update(data).digest('hex');
const version = digest(page);
const start = page.indexOf('const motionLabels=');
const end = page.indexOf('const $=id=>', start);
assert.ok(start > 0 && end > start, 'index.html에서 아바타 라이브러리를 찾지 못했습니다.');
const {createAvatar, catalog, renderSource, defaults} = new Function(
  '"use strict";\n' + page.slice(start, end) + '\nreturn {createAvatar,catalog,renderSource,defaults};'
)();
const modes = ['idle','listening','thinking','speaking','writing'];
const size = 200, workers = 3;
assert.equal(catalog.length, 30);
assert.equal(new Set(catalog.map(model => model.slug)).size, 30);

function harness() {
  const {createCanvas} = createRequire(import.meta.url)('@napi-rs/canvas');
  const callbacks = new Map(), observers = new Set();
  let id = 0;
  Object.assign(globalThis, {
    window:{devicePixelRatio:1},
    ResizeObserver:class {
      observe() { observers.add(this); }
      disconnect() { observers.delete(this); }
    },
    requestAnimationFrame(fn) { callbacks.set(++id, fn); return id; },
    cancelAnimationFrame(key) { callbacks.delete(key); }
  });
  function tick(ms, count) {
    assert.equal(callbacks.size, count, '예약된 프레임 수가 재생 상태와 다릅니다.');
    const queue = [...callbacks.values()];
    callbacks.clear();
    for (const fn of queue) fn(ms);
  }
  function surface() {
    const listeners = new Map();
    const canvas = Object.assign(createCanvas(size, size), {
      clientWidth:size, clientHeight:size,
      addEventListener(key, fn) { listeners.set(key, fn); },
      removeEventListener(key, fn) { if (listeners.get(key) === fn) listeners.delete(key); },
      setPointerCapture() {}
    });
    const ctx = canvas.getContext('2d');
    function pixels() {
      const bytes = ctx.getImageData(0, 0, size, size).data;
      return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    }
    return {canvas, listeners, pixels};
  }
  const surfaces = [surface(), surface(), surface()];
  function checkCleanup() {
    assert.equal(callbacks.size, 0, 'destroy 이후에도 재생 중입니다.');
    assert.equal(observers.size, 0, 'destroy 이후에도 크기 변화를 감지합니다.');
    for (const {listeners} of surfaces) assert.equal(listeners.size, 0, '포인터 이벤트가 남았습니다.');
  }
  return {tick, surfaces, checkCleanup};
}

function settingsFor(model, mode, motion) {
  const motions = Object.fromEntries(modes.map((name, n) => [name, 1 + (motion + n) % 3]));
  motions[mode] = motion;
  return {
    ...defaults(model), mode, motion, motions,
    color:[model.color, '#42f0ca', '#ff537e'][motion-1],
    speed:[1, .7, 1.9][motion-1],
    labels:motion === 2 || mode === 'speaking' && motion === 3,
    capsule:false, autoMic:false
  };
}

async function runCombination(env, model, mode, motion, pauseBeforeExport) {
  const {tick, surfaces:[original, html, js]} = env;
  const settings = settingsFor(model, mode, motion);
  const live = createAvatar(original.canvas, model.draw, {...settings, time:2.4, autoplay:true});
  const widgets = [live];
  try {
    assert.equal(live.snapshot().time, 2.4);
    // 저장소에서 실제로 재생한 뒤 포인터를 움직여 각도, 위상, 잔여 반응을 만듭니다.
    tick(100, 1);
    original.listeners.get('pointerdown')({button:0, pointerId:7, clientX:62, clientY:99});
    original.listeners.get('pointermove')({pointerId:7, clientX:92+motion*9, clientY:51+motion*6});
    original.listeners.get('lostpointercapture')({pointerId:7});
    tick(168, 1);
    if (pauseBeforeExport) live.pause();
    const snapshot = live.snapshot();
    for (const key of ['time','phase','yaw','pitch','energy','boost']) {
      assert.ok(Number.isFinite(snapshot[key]) && snapshot[key] !== 0, '저장할 값 확인 필요 · '+key);
    }
    assert.ok(snapshot.time > 2.4);
    assert.ok(Math.abs(snapshot.phase - .068*settings.speed) < 1e-9, '초기 위상 또는 속도 오류');
    assert.equal(snapshot.autoplay, !pauseBeforeExport);
    const options = {...settings, ...snapshot, capsule:false, autoMic:false};
    const documentText = renderSource(model, options, 'html');
    const scripts = [...documentText.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    assert.equal(scripts.length, 1);
    const standalone = new Function('document', scripts[0][1]+'\nreturn {avatar,motionLabels};')({
      getElementById(key) { assert.equal(key, 'avatar'); return html.canvas; }
    });
    widgets.push(standalone.avatar);
    assert.deepEqual(standalone.motionLabels, model.motions);
    const source = renderSource(model, options, 'js');
    const module = await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
    assert.deepEqual(module.motionLabels, model.motions);
    widgets.push(module.mountAvatar(js.canvas));

    function compare(stage) {
      const expected = original.pixels(), current = live.snapshot();
      assert.ok(expected.some(byte => byte !== 0), stage+' · 빈 원본 화면');
      for (const [kind, output, widget] of [['HTML', html, widgets[1]], ['JS', js, widgets[2]]]) {
        assert.deepEqual(widget.snapshot(), current, stage+' · '+kind+' 상태 불일치');
        const actual = output.pixels();
        if (!expected.equals(actual)) {
          const i = expected.findIndex((byte, j) => byte !== actual[j]);
          const x = Math.floor(i/4) % size, y = Math.floor(i/(size*4));
          assert.fail(stage+' · '+kind+' 첫 불일치 픽셀 ('+x+', '+y+'), RGBA 채널 '+i%4+
            ' · '+expected[i]+' ≠ '+actual[i]);
        }
      }
      return digest(expected);
    }
    const initial = compare('내보낸 직후');
    // 새 인스턴스의 첫 RAF를 원본의 마지막 시각과 일치시켜 같은 시간 간격으로 재생합니다.
    if (pauseBeforeExport) {
      tick(220, 0);
      assert.deepEqual(live.snapshot(), snapshot, '일시 정지 중 상태가 바뀌었습니다.');
      for (const widget of widgets) widget.play();
    }
    const origin = pauseBeforeExport ? 280 : 168;
    tick(origin, 3);
    assert.equal(compare('첫 프레임'), initial, '경과 시간이 없는데 화면이 바뀌었습니다.');
    tick(origin+65, 3);
    const advanced = compare('재생 후');
    assert.notEqual(initial, advanced, '재생 후 움직임이 없습니다.');
    assert.ok(Math.abs(live.snapshot().phase - snapshot.phase - .065*settings.speed) < 1e-9);
  } finally {
    for (const widget of widgets) widget.destroy();
    env.checkCleanup();
  }
}

async function runBatch(worker) {
  const env = harness();
  let total = 0, paused = 0;
  for (const [i, model] of catalog.entries()) {
    if (i % workers !== worker) continue;
    for (const [j, mode] of modes.entries()) for (const motion of [1,2,3]) {
      const pause = (i+j+motion) % 2 === 0;
      try {
        await runCombination(env, model, mode, motion, pause);
      } catch (err) {
        console.error(model.slug, mode, 'motion '+motion, pause?'paused':'playing');
        throw err;
      }
      total++;
      if (pause) paused++;
    }
    console.log(model.slug+' · 15/15');
  }
  process.send({version, total, paused});
}

async function main() {
  const started = Date.now();
  const batches = await Promise.all(Array.from({length:workers}, (_, i) =>
    new Promise((resolve, reject) => {
      const job = fork(fileURLToPath(import.meta.url), [String(i)]);
      let result;
      job.once('message', data => result = data);
      job.once('error', reject);
      job.once('exit', code => {
        if (code === 0 && result?.version === version) resolve(result);
        else reject(Error('검사 프로세스 '+i+' 실패 또는 index.html 변경'));
      });
    })));
  assert.equal(version, digest(readFileSync(index)), '검사 중 index.html이 변경되었습니다.');
  const cases = batches.reduce((sum, batch) => sum + batch.total, 0);
  const paused = batches.reduce((sum, batch) => sum + batch.paused, 0);
  assert.equal(cases, 450);
  assert.equal(paused, 225);
  console.log({result:'PASS', sha256:version, size, models:catalog.length, cases, paused,
    playing:cases-paused, frames:cases*3, htmlPixelChecks:cases*3, jsPixelChecks:cases*3,
    elapsedMs:Date.now()-started});
}

try {
  if (process.send && process.argv[2] !== undefined) await runBatch(Number(process.argv[2]));
  else await main();
} catch (err) {
  // data: 모듈의 전체 Base64 문자열이 실패 로그를 덮지 않도록 제한합니다.
  console.error(String(err.stack ?? err).replace(/data:text\/javascript;base64,[\w+/=]+/g, '<export.mjs>').slice(0, 1500));
  process.exitCode = 1;
}
