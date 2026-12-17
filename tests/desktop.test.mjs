import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext, Script } from 'node:vm';
import '../scripts/build.mjs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const runtime = { localStorage: { getItem: () => null } };
runInNewContext(read('src/core.js'), runtime);

test('工作时段扣除午休，下班后收入封顶', () => {
  const at = (h, m = 0) => runtime.stats(new Date(2026, 0, 5, h, m));
  assert.equal(at(8).earned, 0);
  assert.equal(at(12, 45).phase, '午休中');
  assert.equal(at(12).earned, at(13).earned);
  assert.equal(at(14).ratio, 0.5);
  assert.equal(at(17, 59).left, 60);
  assert.equal(at(19).ratio, 1);
  assert.equal(at(20).earned, at(18).earned);
  assert.equal(runtime.duration(at(20).left), '00:00:00');
});

test('自定义工时和零午休', () => {
  const config = { salary: 3000, days: 20, start: '08:30', end: '16:30', pause: '12:00', resume: '12:00' };
  const result = runtime.stats(new Date(2026, 0, 5, 12, 30), config);
  assert.equal(result.earned, 75);
  assert.equal(result.work, 28800);
});

test('单文件版包含完整资源，脚本顺序与源码一致', () => {
  const page = read('dist/MoyuOS.html');
  assert.ok(page.includes('data:image/png;base64,iVBOR'));
  // Sprite helpers create <img> strings inside JS, so inspect only the markup here.
  const markup = page.replace(/<script>[\s\S]*?<\/script>/g, '');
  assert.equal(/<(script|img)[^>]+src=|<link[^>]+stylesheet/i.test(markup), false);
  const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  const paths = [...read('index.html').matchAll(/<script src="([^"]+)"/g)];
  assert.ok(paths.length > 0);
  assert.equal(scripts.length, paths.length);
  paths.forEach(([, path], index) => {
    assert.equal(scripts[index][1].trim() === read(path).trim(), true, path);
    new Script(scripts[index][1], { filename: path });
  });
});
