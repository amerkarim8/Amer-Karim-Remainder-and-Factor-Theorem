import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import R from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');

const p = [1, -6, 11, -6];

test('the polynomial is evaluated by Horner', () => {
  assert.equal(R.evaluate(p, 2), 0);
  assert.equal(R.evaluate(p, 4), 6);
  assert.equal(R.evaluate([2, 0, -3], 2), 5);
});

test('the roots one two and three all give remainder zero', () => {
  [1, 2, 3].forEach((k) => {
    const t = R.theorem(p, k);
    assert.ok(Math.abs(t.remainder) < 1e-12, String(k));
    assert.equal(t.isFactor, true);
  });
});

test('four is not a root and leaves a remainder of six', () => {
  const t = R.theorem(p, 4);
  assert.equal(t.remainder, 6);
  assert.equal(t.isFactor, false);
});

test('the quotient from synthetic division is right at each root', () => {
  assert.equal(R.format(R.theorem(p, 1).quotient), 'x² − 5x + 6');
  assert.equal(R.format(R.theorem(p, 2).quotient), 'x² − 4x + 3');
  assert.equal(R.format(R.theorem(p, 3).quotient), 'x² − 3x + 2');
});

test('the remainder always equals the direct value', () => {
  [-3, -1, 0, 5, 7.5].forEach((k) => {
    const t = R.theorem(p, k);
    assert.ok(Math.abs(t.remainder - R.evaluate(p, k)) < 1e-9, String(k));
  });
});

test('a quadratic divides the same way', () => {
  const d = R.divideByLinear([1, 0, -9], 3);
  assert.deepEqual(d.quotient, [1, 3]);
  assert.equal(d.remainder, 0);
});

test('the polynomial is written out with its signs', () => {
  assert.equal(R.format(p), 'x³ − 6x² + 11x − 6');
  assert.equal(R.format([1, 0, 0, -8]), 'x³ − 8');
  assert.equal(R.format([-1, 2]), '−x + 2');
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => R.evaluate([], 1), /لازم تدخل معاملات/);
  assert.throws(() => R.evaluate([0, 1], 1), /معامل أعلى أس مش ممكن يكون صفر/);
  assert.throws(() => R.evaluate(['a', 1], 1), /كل المعاملات لازم تكون أرقام/);
  assert.throws(() => R.evaluate(p, 'x'), /القيمة لازم تكون رقم/);
  assert.throws(() => R.divideByLinear(p, 'k'), /القيمة k لازم تكون رقم/);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.RemainderTheorem);
  assert.equal(sandbox.RemainderTheorem.evaluate(p, 1), 0);
});

test('the page loads the same library the tests run', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  assert.ok(pageSource.includes('RemainderTheorem.theorem'));
  assert.ok(pageSource.includes('RemainderTheorem.format'));
  assert.ok(!/quotient\.push/.test(pageSource), 'the page must not do its own synthetic division');
  assert.ok(!/quotient\.push\(/.test(pageSource), 'the page must not divide the polynomial itself');
  assert.ok(/[\u0600-\u06FF]/.test(libSource), 'the messages the page shows are Arabic');
});
