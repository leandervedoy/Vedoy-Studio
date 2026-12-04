import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = mkdtempSync(join(tmpdir(), 'shield-package-'));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
try {
  // npm pack deliberately works with private:true; registry publish remains blocked.
  const [packed] = JSON.parse(execFileSync(npm, ['pack', '--json', '--ignore-scripts', '--workspaces=false', '--pack-destination', directory], { cwd: join(root, 'packages/shield'), encoding: 'utf8' }));
  const paths = packed.files.map(file => file.path);
  assert.ok(paths.includes('src/index.d.mts'));
  assert.ok(paths.includes('bin/vedoy-shield.mjs'));
  assert.ok(paths.every(path => path === 'package.json' || path === 'README.md' || path.startsWith('src/') || path.startsWith('bin/')));
  const project = join(directory, 'consumer');
  mkdirSync(project);
  writeFileSync(join(project, 'package.json'), JSON.stringify({ name: 'shield-consumer', private: true, type: 'module' }));
  execFileSync(npm, ['install', join(directory, packed.filename), '--offline', '--ignore-scripts', '--no-audit', '--no-fund', '--workspaces=false'], { cwd: project, stdio: 'pipe' });
  const source = `
    import assert from 'node:assert/strict';
    import { scanProject, createPlan, PROFILES } from '@vedoy/shield';
    import { scanLicenseSnapshot } from '@vedoy/shield/licenses';
    import { createPlan as plan } from '@vedoy/shield/toolkit';
    import { LIBRARIES } from '@vedoy/shield/catalog';
    assert.equal(typeof createPlan, 'function');
    assert.equal(plan, createPlan);
    assert.ok(PROFILES.nextjs && LIBRARIES.zod);
    assert.equal(scanLicenseSnapshot().status, 'fail');
    assert.equal((await scanProject({ target: '.' })).status, 'fail');
  `;
  writeFileSync(join(project, 'consumer.mjs'), source);
  execFileSync(process.execPath, ['consumer.mjs'], { cwd: project, stdio: 'inherit' });
  const bin = resolve(project, 'node_modules/.bin/vedoy-shield');
  const result = spawnSync(bin, ['licenses', '--target', project, '--json'], { cwd: project, encoding: 'utf8' });
  if (result.error) throw result.error;
  assert.equal(result.status, 1);
  assert.equal(JSON.parse(result.stdout).status, 'fail');
  assert.equal(result.stderr, '');
  const invalid = spawnSync(bin, ['scan', '--json', '--apply'], { cwd: project, encoding: 'utf8' });
  assert.equal(invalid.status, 2);
  assert.equal(JSON.parse(invalid.stdout).status, 'error');
  const help = execFileSync(bin, ['--help'], { cwd: project, encoding: 'utf8' });
  assert.match(help, /standalone security toolkit/);
  const manifest = JSON.parse(readFileSync(join(project, 'node_modules/@vedoy/shield/package.json'), 'utf8'));
  assert.equal(manifest.private, true);
  assert.equal(manifest.dependencies, undefined);
  console.log(`Shield package verified: ${packed.filename}; ${paths.length} packaged files; external imports and installed CLI passed.`);
} finally {
  rmSync(directory, { recursive: true, force: true });
}
