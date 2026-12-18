import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { mkdtemp, writeFile, readFile, rm, symlink, mkdir, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scanLicenseSnapshot, scanLicenses } from '../src/licenses.mjs';
import { scanProject } from '../src/index.mjs';
import { main } from '../src/cli.mjs';

const text = 'Copyright (c) 2026 Example. All rights reserved. No permission is granted to use, reproduce, modify or distribute this work without prior written permission.';
const hash = createHash('sha256').update(text).digest('hex');
const files = [{ path: 'LICENSE', text }];
const has = (result, code) => result.findings.some(finding => finding.code === code);
async function fixture(t, contents = {}) {
  const directory = await mkdtemp(join(tmpdir(), 'vedoy-shield-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  for (const [name, value] of Object.entries(contents)) await writeFile(join(directory, name), value);
  return directory;
}

test('missing license is a failure even with a manifest declaration', () => {
  const result = scanLicenseSnapshot({ manifest: { license: 'MIT' } });
  assert.equal(result.status, 'fail');
  assert.ok(has(result, 'LICENSE_MISSING'));
});
test('file presence is not approval; matching the approved text is explicit', () => {
  const pending = scanLicenseSnapshot({ files });
  assert.equal(pending.status, 'review');
  assert.equal(pending.verification, 'unverified');
  const approved = scanLicenseSnapshot({ files, expectedLicenseSha256: hash });
  assert.equal(approved.status, 'pass');
  assert.equal(approved.verification, 'approved-text-match');
  assert.equal(approved.licenses[0].sha256, hash);
});
test('even whitespace changes are detected against the approved bytes', () => {
  const changed = scanLicenseSnapshot({ files: [{ path: 'LICENSE', text: text + '\n' }], expectedLicenseSha256: hash });
  assert.ok(has(changed, 'LICENSE_HASH_MISMATCH'));
  assert.equal(changed.status, 'fail');
});
test('MIT heading alone remains incomplete even if its hash matches', () => {
  const body = 'MIT License\n\nCopyright (c) 2026 Vedoy';
  const result = scanLicenseSnapshot({ files: [{ path: 'LICENSE', text: body }], expectedLicenseSha256: createHash('sha256').update(body).digest('hex') });
  assert.equal(result.status, 'fail');
  assert.ok(has(result, 'LICENSE_INCOMPLETE'));
});
test('manifest disagreement and additional license files require review', () => {
  assert.ok(has(scanLicenseSnapshot({ files, manifest: { license: 'MIT' }, expectedLicenseSha256: hash }), 'MANIFEST_LICENSE_MISMATCH'));
  assert.ok(has(scanLicenseSnapshot({ files: [...files, { path: 'COPYING', text }], expectedLicenseSha256: hash }), 'LICENSE_MULTIPLE'));
});
test('inventory preserves unknown dependency metadata and does not claim compatibility', () => {
  const result = scanLicenseSnapshot({ files, expectedLicenseSha256: hash, lockfile: { lockfileVersion: 3, packages: {
    '': { name: 'root' }, 'node_modules/a': { version: '1.0.0', license: 'MIT' },
    'node_modules/b': { version: '2.0.0' }, 'node_modules/local': { link: true },
  } } });
  assert.equal(result.dependencies.length, 2);
  assert.equal(result.dependencies[1].declaredLicense, null);
  assert.ok(has(result, 'DEPENDENCY_LICENSE_UNKNOWN'));
  assert.equal(result.dependencyCoverage, 'npm-lockfile-metadata');
});
test('unsupported lockfile format is visible', () => {
  assert.ok(has(scanLicenseSnapshot({ files, lockfile: { lockfileVersion: 1, dependencies: {} } }), 'LOCKFILE_UNSUPPORTED'));
});
test('malformed snapshots and hashes are rejected', () => {
  assert.throws(() => scanLicenseSnapshot({ files, expectedLicenseSha256: 'MIT' }), /SHA-256/);
  assert.throws(() => scanLicenseSnapshot({ files: [{ path: '../LICENSE', text }] }), /root license/);
  assert.throws(() => scanLicenseSnapshot({ manifest: [] }), /object/);
  assert.throws(() => scanLicenseSnapshot({ lockfile: 'invalid' }), /object/);
});
test('non-Node projects scan without package.json; lowercase licence is recognized', async t => {
  const directory = await fixture(t, { 'licence.txt': text });
  assert.equal((await scanLicenses(directory, { expectedLicenseSha256: hash })).status, 'pass');
});
test('file hash includes a UTF-8 BOM rather than silently stripping it', async t => {
  const body = '\uFEFF' + text;
  const directory = await fixture(t, { LICENSE: body });
  const expectedLicenseSha256 = createHash('sha256').update(body).digest('hex');
  assert.equal((await scanLicenses(directory, { expectedLicenseSha256 })).verification, 'approved-text-match');
});
test('invalid UTF-8 cannot silently change the text being verified', async t => {
  const directory = await fixture(t, { LICENSE: Buffer.from([0xc3, 0x28]) });
  assert.equal((await scanProject({ target: directory })).status, 'error');
});
test('scanner does not write files or execute target scripts/config', async t => {
  const manifest = JSON.stringify({ license: 'UNLICENSED', scripts: { preinstall: 'exit 99' } });
  const directory = await fixture(t, { LICENSE: text, 'package.json': manifest, 'shield.config.mjs': 'throw Error("must not execute")' });
  const before = await readdir(directory);
  const result = await scanProject({ target: directory, expectedLicenseSha256: hash });
  assert.equal(result.status, 'pass');
  assert.deepEqual(await readdir(directory), before);
  assert.equal(await readFile(join(directory, 'package.json'), 'utf8'), manifest);
});
test('symlinked LICENSE and metadata are refused, not reported as a pass', async t => {
  const directory = await fixture(t, { outside: text });
  await symlink(join(directory, 'outside'), join(directory, 'LICENSE'));
  const result = await scanProject({ target: directory });
  assert.equal(result.status, 'error');
  assert.ok(has(result, 'MODULE_ERROR'));
  await rm(join(directory, 'LICENSE'));
  await writeFile(join(directory, 'LICENSE'), text);
  await symlink(join(directory, 'outside'), join(directory, 'package.json'));
  assert.equal((await scanProject({ target: directory })).status, 'error');
});
test('oversized and non-regular license inputs stop the scan', async t => {
  const directory = await fixture(t, { LICENSE: 'x'.repeat(1024 * 1024 + 1) });
  assert.equal((await scanProject({ target: directory })).status, 'error');
  await rm(join(directory, 'LICENSE'));
  await mkdir(join(directory, 'LICENSE'));
  assert.equal((await scanProject({ target: directory })).status, 'error');
});
test('invalid JSON is an execution error, with optional dependency inventory', async t => {
  const directory = await fixture(t, { LICENSE: text, 'package-lock.json': 'not JSON' });
  assert.equal((await scanProject({ target: directory })).status, 'error');
  assert.equal((await scanProject({ target: directory, expectedLicenseSha256: hash, dependencies: false })).status, 'pass');
});
test('trusted modules are isolated; invalid module results cannot pass', async t => {
  const target = await fixture(t);
  const result = await scanProject({ target, modules: [
    { id: 'first', scan() { throw Error('failure'); } },
    { id: 'second', scan() { return { module: 'second', status: 'pass', findings: [] }; } },
  ] });
  assert.equal(result.status, 'error');
  assert.equal(result.results[1].status, 'pass');
  assert.equal((await scanProject({ target, modules: [{ id: 'invalid', scan: () => ({ status: 'pass' }) }] })).status, 'error');
  await assert.rejects(scanProject({ target, modules: [] }), /unique IDs/);
});
test('JSON CLI exit codes distinguish findings, approved match and execution errors', async t => {
  const target = await fixture(t, { LICENSE: text });
  let output;
  assert.equal(await main(['licenses', '--target', target, '--json'], line => { output = line; }), 1);
  assert.equal(JSON.parse(output).schemaVersion, 1);
  assert.equal(await main(['scan', '--target', target, '--json', '--expected-sha256', hash], line => { output = line; }), 0);
  await writeFile(join(target, 'package.json'), 'broken');
  assert.equal(await main(['scan', '--target', target, '--json'], line => { output = line; }), 2);
  assert.equal(JSON.parse(output).status, 'error');
});
test('scan rejects mutation flags and ambiguous options', async () => {
  await assert.rejects(main(['scan', '--apply']), /Unknown scan/);
  await assert.rejects(main(['scan', '--target']), /requires a value/);
  await assert.rejects(main(['scan', '--json', '--json']), /Repeated flag/);
});
