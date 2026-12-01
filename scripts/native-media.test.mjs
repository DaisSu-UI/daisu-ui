import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { resolveElementBackend } from '../packages/daisu-ui/dist/nativeElementBackend.js';
import { playableVideoUrl } from '../packages/daisu-ui/dist/nativeElementModel.js';
import { registerVideoElement } from '../packages/daisu-ui/dist/web/videoElement.js';

test('平台、能力声明和显式配置决定地图/视频后端', () => {
  for (const name of ['daisu-map', 'daisu-video']) {
    assert.equal(resolveElementBackend(name, undefined, 'web'), 'browser');
    assert.equal(resolveElementBackend(name, undefined, 'web-ssr'), 'browser');
    for (const platform of ['Android', 'iOS', 'Harmony', 'windows', 'macOS']) {
      assert.equal(resolveElementBackend(name, undefined, platform, { nativeElements: { [name]: true } }), 'native');
      assert.equal(resolveElementBackend(name, undefined, platform, { browserMedia: true, nativeElements: { [name]: false } }), 'none');
    }
    assert.equal(resolveElementBackend(name, undefined, '', { browserMedia: true }), 'browser');
    assert.equal(resolveElementBackend(name, undefined, '', { nativeElements: { [name]: true } }), 'native');
    assert.equal(resolveElementBackend(name, undefined, '', null), 'none');
    assert.equal(resolveElementBackend(name, 'none', 'web'), 'none');
    assert.equal(resolveElementBackend(name, 'native', 'web'), 'native');
  }
  assert.equal(resolveElementBackend('daisu-map', 'auto', 'Android', { nativeElements: { 'daisu-video': true } }), 'none');
});

test('视频 URL 保留浏览器相对资源，并拒绝脚本、文件和原生相对路径', () => {
  assert.equal(playableVideoUrl('/demo.mp4', true), '/demo.mp4');
  assert.equal(playableVideoUrl('/demo.mp4'), '');
  for (const url of ['javascript:alert(1)', 'file:///tmp/a.mp4', 'data:video/mp4;base64,AA', 'https://user:pass@example.com/a.mp4', '\\evil.test/a', '//evil.test/a']) assert.equal(playableVideoUrl(url, true), '');
});

test('共享浏览器播放器保留封面、独立 Escape 目标、暂停与资源释放', async () => {
  const dom = new JSDOM('<html><body></body></html>', { url: 'http://localhost/', pretendToBeVisual: true });
  const saved = new Map();
  for (const name of ['window', 'document', 'HTMLElement', 'CustomEvent', 'customElements', 'AbortController', 'getComputedStyle', 'IntersectionObserver']) {
    saved.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value: name === 'IntersectionObserver' ? class { observe() {} disconnect() {} } : dom.window[name] });
  }
  try {
    let loads = 0, pauses = 0;
    dom.window.HTMLMediaElement.prototype.load = function () { loads++; };
    dom.window.HTMLMediaElement.prototype.pause = function () { pauses++; };
    dom.window.HTMLMediaElement.prototype.play = async function () {};
    registerVideoElement();
    const make = () => {
      const node = document.createElement('daisu-video'), events = [];
      node.addEventListener('videoevent', event => events.push(event.detail));
      node.setAttribute('video-config', JSON.stringify({ src: '/clip.mp4', poster: '/cover.jpg', paused: true, controls: true, escapeClosable: true }));
      document.body.append(node);
      return { node, events, player: node.shadowRoot.querySelector('video') };
    };
    const a = make(), b = make();
    assert.equal(a.player.poster, 'http://localhost/cover.jpg');
    assert.equal(a.player.src, 'http://localhost/clip.mp4');
    assert.equal(a.events.length, 0);
    document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape' }));
    assert.equal(a.events.length, 0);
    assert.equal(b.events.at(-1).type, 'escape');
    b.node.remove(); await Promise.resolve();
    assert.equal(b.player.hasAttribute('src'), false);
    document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape' }));
    assert.equal(a.events.at(-1).type, 'escape');
    a.node.remove(); await Promise.resolve();
    assert.equal(a.player.hasAttribute('src'), false);
    assert.ok(pauses >= 2 && loads >= 4);
  } finally {
    dom.window.close();
    for (const [name, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  }
});
