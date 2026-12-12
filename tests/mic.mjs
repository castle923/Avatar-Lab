// Isolate the stringified player code. No browser APIs or real input devices.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source = readFileSync(new URL('../src/microphone.js', import.meta.url), 'utf8');
const standalone = '(' + runInNewContext('(' + source + ')').toString() + ')';
const tick = () => new Promise(resolve => setImmediate(resolve));

function mockStream() {
  const tracks = Array.from({length:2}, () => Object.assign(new EventTarget(), {
    readyState:'live', stop() { this.readyState = 'ended'; }
  }));
  return {getTracks:() => tracks, getAudioTracks:() => tracks};
}

function fixture() {
  const requests = [], states = [], levels = [], contexts = [];
  const frames = new Set(), timers = new Set();
  const document = Object.assign(new EventTarget(), {hidden:false});
  const window = Object.assign(new EventTarget(), {
    document, sample:0.05, suspended:false,
    navigator:{mediaDevices:{getUserMedia(options) {
      return new Promise((resolve, reject) => requests.push({options, resolve, reject}));
    }}},
    requestAnimationFrame(fn) { frames.add(fn); return fn; },
    cancelAnimationFrame(fn) { frames.delete(fn); },
    setTimeout(fn) { timers.add(fn); return fn; },
    clearTimeout(fn) { timers.delete(fn); },
    AudioContext:class extends EventTarget {
      constructor() { super(); contexts.push(this); this.state = window.suspended ? 'suspended' : 'running'; }
      resume() { return new Promise(() => {}); }
      async close() { this.state = 'closed'; }
      createAnalyser() { return {getFloatTimeDomainData(samples) {
        assert.equal(samples.length, 512);
        assert.equal(this.fftSize, 512);
        samples.fill(window.sample);
      }}; }
      createMediaStreamSource() { return {connect(){}}; }
    }
  });
  const createMicrophone = runInNewContext(standalone, {window});
  const mic = createMicrophone(level => levels.push(level), (status, message) => {
    assert.match(message, /[가-힣]/);
    states.push(status);
  });
  function checkClosed(stream) {
    assert.equal(frames.size + timers.size, 0);
    assert.equal(mic.active || mic.pending, false);
    assert.equal(levels.at(-1), null);
    for (const context of contexts) assert.equal(context.state, 'closed');
    for (const track of stream?.getTracks() ?? []) assert.equal(track.readyState, 'ended');
  }
  return {mic, requests, window, contexts, levels, states, frames, timers, checkClosed};
}

test('no browser window or document, no effects before explicit connection', async () => {
  const events = [];
  const mic = runInNewContext(standalone)(undefined, state => events.push(state));
  assert.deepEqual(events, []);
  assert.equal(await mic.connect(), false);
  assert.deepEqual(events, ['connecting', 'blocked']);
});

test('duplicate connect, RMS, clipping, disconnect and destroy', async () => {
  const {mic, requests, contexts, levels, window, frames, states, checkClosed} = fixture();
  assert.equal(requests.length + contexts.length + levels.length + states.length, 0);
  const ready = mic.connect();
  assert.equal(mic.connect(), ready);
  assert.equal(mic.pending, true);
  assert.equal(requests.length, 1);
  assert.equal(requests[0].options.audio, true);
  assert.equal(requests[0].options.video, false);
  const stream = mockStream();
  requests[0].resolve(stream);
  assert.equal(await ready, true);
  assert.equal(mic.active, true);
  assert.equal(mic.pending, false);
  assert.ok(Math.abs(levels[0] - 0.45) < 1e-6);
  window.sample = 0.9;
  [...frames][0]();
  assert.equal(levels[1], 1);
  mic.disconnect();
  mic.destroy();
  assert.equal(await mic.connect(), false);
  assert.deepEqual(states, ['connecting', 'live', 'off']);
  checkClosed(stream);
});

test('permission denied', async () => {
  const {mic, requests, states, checkClosed} = fixture();
  const ready = mic.connect();
  requests[0].reject({name:'NotAllowedError'});
  assert.equal(await ready, false);
  assert.deepEqual(states, ['connecting', 'blocked']);
  checkClosed();
});

test('cancel before permission, discard late grant without affecting retry', async () => {
  const {mic, requests, states, checkClosed} = fixture();
  const first = mic.connect();
  mic.disconnect();
  assert.equal(await first, false);
  const retry = mic.connect(), late = mockStream(), fresh = mockStream();
  requests[1].resolve(fresh);
  assert.equal(await retry, true);
  requests[0].resolve(late);
  await tick();
  assert.equal(mic.active, true);
  assert.deepEqual(states, ['connecting', 'off', 'connecting', 'live']);
  for (const track of late.getTracks()) assert.equal(track.readyState, 'ended');
  mic.destroy();
  checkClosed(fresh);
});

test('automatic start suspended, timeout, then manual retry', async () => {
  const {mic, requests, window, timers, states, checkClosed} = fixture();
  window.suspended = true;
  const ready = mic.connect();
  [...timers][0]();
  assert.equal(await ready, false);
  assert.equal(requests.length, 0);
  checkClosed();
  window.suspended = false;
  const retry = mic.connect(), stream = mockStream();
  requests[0].resolve(stream);
  assert.equal(await retry, true);
  assert.deepEqual(states, ['connecting', 'blocked', 'connecting', 'live']);
  mic.destroy();
  checkClosed(stream);
});

for (const reason of ['ended', 'pagehide', 'visibilitychange', 'statechange']) {
  test('release all resources on ' + reason, async () => {
    const {mic, requests, contexts, window, states, checkClosed} = fixture();
    const ready = mic.connect(), stream = mockStream();
    requests[0].resolve(stream);
    assert.equal(await ready, true);
    const targets = {ended:stream.getTracks()[0], pagehide:window, visibilitychange:window.document, statechange:contexts[0]};
    if (reason === 'visibilitychange') window.document.hidden = true;
    if (reason === 'statechange') contexts[0].state = 'interrupted';
    targets[reason].dispatchEvent(new Event(reason));
    assert.deepEqual(states, ['connecting', 'live', reason === 'statechange' ? 'blocked' : 'off']);
    checkClosed(stream);
  });
}
