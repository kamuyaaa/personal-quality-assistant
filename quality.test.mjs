import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { runCases, evaluateLine } from './quality.mjs';

const examples = fileURLToPath(new URL('./examples/', import.meta.url));
const json = name => JSON.parse(readFileSync(new URL('./examples/' + name, import.meta.url)));
const limits = { width: { min: 1, max: 2, unit: 'mm' } };
test('functional boundary suite passes', () => {
  assert.equal(runCases(json('quantity-suite.json'), examples).status, 'PASS');
});
test('functional mismatch fails', () => {
  const suite = json('quantity-suite.json');
  suite.cases = [{ id: 'wrong', input: 1, expected: { valid: false } }];
  assert.equal(runCases(suite, examples).status, 'FAIL');
});
test('manufacturing limits include endpoints and flag defects', () => {
  const report = evaluateLine(json('line-batch.json'), json('line-limits.json'));
  assert.deepEqual(report.counts, { PASS: 2, FAIL: 1, INVALID: 0 });
});
test('missing measurements and duplicate IDs cannot pass', () => {
  const report = evaluateLine([
    { id: 'a', lot: 'l', measurements: { width: 1 } },
    { id: 'a', lot: 'l', measurements: { width: 2 } },
    { id: 'b', lot: 'l', measurements: {} }
  ], limits);
  assert.equal(report.counts.INVALID, 3);
});
test('empty batches and invalid limits are rejected', () => {
  assert.throws(() => evaluateLine([], limits));
  assert.throws(() => evaluateLine([{}], { width: { min: 2, max: 1, unit: 'mm' } }));
});
test('CLI writes a new report and refuses to overwrite it', () => {
  const dir = mkdtempSync(join(tmpdir(), 'quality-test-'));
  try {
    const suite = join(dir, 'suite.json');
    const report = join(dir, 'report.json');
    writeFileSync(suite, JSON.stringify({
      command: [process.execPath, '-e', 'process.stdin.pipe(process.stdout)'],
      cases: [{ id: 'echo', input: 42, expected: 42 }]
    }));
    const cli = fileURLToPath(new URL('./quality.mjs', import.meta.url));
    const args = [cli, 'cases', suite, '--report', report];
    assert.equal(spawnSync(process.execPath, args).status, 0);
    assert.equal(JSON.parse(readFileSync(report, 'utf8')).status, 'PASS');
    assert.equal(spawnSync(process.execPath, args).status, 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
