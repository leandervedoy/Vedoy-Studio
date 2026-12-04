import { realpath, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { licenseModule } from './licenses.mjs';

export { scanLicenses, scanLicenseSnapshot, licenseModule } from './licenses.mjs';
export { createPlan, installCommand, loadTarget, inspectProject, runInstall } from './installer.mjs';
export { LIBRARIES, PROFILES } from './catalog.mjs';

/** Modules are trusted caller-supplied code. Never load executable project config. */
export async function scanProject({ target = '.', modules = [licenseModule], expectedLicenseSha256, dependencies = true } = {}) {
  if (!Array.isArray(modules) || !modules.length || modules.some(module => !module || !/^[a-z][a-z0-9-]*$/.test(module.id) || typeof module.scan !== 'function') || new Set(modules.map(module => module.id)).size !== modules.length) throw new TypeError('Supply one or more modules with unique IDs and scan functions');
  const directory = await realpath(resolve(target));
  if (!(await stat(directory)).isDirectory()) throw new Error('Target must be a directory');
  const results = [];
  for (const module of modules) {
    try {
      const result = await module.scan(directory, { expectedLicenseSha256, dependencies });
      if (!result || result.module !== module.id || !['pass', 'review', 'fail', 'error'].includes(result.status) || !Array.isArray(result.findings) || result.findings.some(f => !f || typeof f.code !== 'string' || typeof f.message !== 'string' || !['info', 'warning', 'error'].includes(f.severity))) throw new Error('Module returned an invalid result');
      results.push(result);
    } catch (error) {
      results.push({ module: module.id, status: 'error', findings: [{ code: 'MODULE_ERROR', severity: 'error', message: error instanceof Error ? error.message : 'Module could not complete' }] });
    }
  }
  const findings = results.flatMap(result => result.findings.map(finding => ({ ...finding, module: result.module })));
  const status = results.some(result => result.status === 'error') ? 'error' : results.some(result => result.status === 'fail') || findings.some(f => f.severity === 'error') ? 'fail' : results.some(result => result.status === 'review') || findings.some(f => f.severity === 'warning') ? 'review' : 'pass';
  return { schemaVersion: 1, tool: '@vedoy/shield', version: '0.1.0', target: directory, status, results, findings };
}
