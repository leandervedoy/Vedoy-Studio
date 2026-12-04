import { createHash } from 'node:crypto';
import { readdir, realpath } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { readInput } from './files.mjs';

const licenseName = /^(?:licen[cs]e|copying)(?:\.(?:md|txt|rst))?$/i;
const sha256 = text => createHash('sha256').update(text, 'utf8').digest('hex');
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function identify(text) {
  const normalized = text.replace(/\s+/g, ' ').toLowerCase();
  if (/\bmit license\b/.test(normalized) || normalized.includes('permission is hereby granted, free of charge')) {
    const complete = ['permission is hereby granted, free of charge', 'the above copyright notice', 'the software is provided', 'without warranty', 'in no event'].every(part => normalized.includes(part));
    return { candidate: 'MIT', incomplete: !complete };
  }
  if (normalized.includes('apache license') && /version 2\.0/.test(normalized)) return { candidate: 'Apache-2.0', incomplete: false };
  if (normalized.includes('all rights reserved')) return { candidate: 'Restricted', incomplete: false };
  return { candidate: null, incomplete: text.trim().length < 80 };
}

/** Inspect supplied text without executing project code or contacting a service.
 * Candidates are hints, never legal approval. A matching approved hash verifies text only.
 */
export function scanLicenseSnapshot({ files = [], manifest = null, lockfile = null, expectedLicenseSha256 } = {}) {
  if (expectedLicenseSha256 !== undefined && !/^[a-f0-9]{64}$/i.test(expectedLicenseSha256)) throw new TypeError('expectedLicenseSha256 must be a SHA-256 hex string');
  if (!Array.isArray(files) || files.some(file => !object(file) || typeof file.path !== 'string' || !licenseName.test(file.path) || typeof file.text !== 'string')) throw new TypeError('files must contain root license filenames and text');
  if (manifest !== null && !object(manifest)) throw new TypeError('package.json must contain an object');
  if (lockfile !== null && !object(lockfile)) throw new TypeError('package-lock.json must contain an object');
  const findings = [];
  const add = (code, severity, message, path) => findings.push({ code, severity, message, ...(path ? { path } : {}) });
  const licenses = files.map(({ path, text }) => ({ path, sha256: sha256(text), ...identify(text) }));
  if (!licenses.length) add('LICENSE_MISSING', 'error', 'No root LICENSE, LICENCE or COPYING file was found.');
  for (const file of licenses) {
    if (file.incomplete) add('LICENSE_INCOMPLETE', 'error', 'License text appears empty or incomplete; review the original file.', file.path);
  }
  if (licenses.length > 1) add('LICENSE_MULTIPLE', 'warning', 'Multiple root license files require a review of their scope.');
  const matched = expectedLicenseSha256 ? licenses.find(file => file.sha256 === expectedLicenseSha256.toLowerCase()) : undefined;
  if (expectedLicenseSha256 && !matched) add('LICENSE_HASH_MISMATCH', 'error', 'No root license file matches the approved SHA-256.');
  if (!expectedLicenseSha256 && licenses.length) add('LICENSE_BASELINE_MISSING', 'warning', 'No approved license hash was supplied; file presence is not approval.');
  const declaredLicense = typeof manifest?.license === 'string' ? manifest.license : null;
  if (manifest && !declaredLicense) add('MANIFEST_LICENSE_MISSING', 'warning', 'package.json has no string license declaration.', 'package.json');
  const single = licenses.length === 1 ? licenses[0] : null;
  // Only flag unambiguous mismatches. Complex SPDX expressions require review.
  if (single?.candidate && ['MIT', 'Apache-2.0', 'UNLICENSED'].includes(declaredLicense)) {
    const expected = single.candidate === 'Restricted' ? 'UNLICENSED' : single.candidate;
    if (declaredLicense !== expected) add('MANIFEST_LICENSE_MISMATCH', 'warning', 'The manifest declaration differs from the license text candidate.', 'package.json');
  }
  const dependencies = [];
  let dependencyCoverage = 'not-scanned';
  if (lockfile) {
    if (![2, 3].includes(lockfile.lockfileVersion) || !object(lockfile.packages)) {
      add('LOCKFILE_UNSUPPORTED', 'warning', 'Dependency inventory supports npm lockfile versions 2 and 3 only.', 'package-lock.json');
    } else {
      dependencyCoverage = 'npm-lockfile-metadata';
      for (const [path, entry] of Object.entries(lockfile.packages)) {
        if (!path || !object(entry) || entry.link) continue;
        dependencies.push({ path, name: typeof entry.name === 'string' ? entry.name : path.split('node_modules/').at(-1), version: typeof entry.version === 'string' ? entry.version : null, declaredLicense: typeof entry.license === 'string' ? entry.license : null });
      }
      dependencies.sort((a, b) => a.path.localeCompare(b.path));
      const missing = dependencies.filter(entry => !entry.declaredLicense).length;
      if (missing) add('DEPENDENCY_LICENSE_UNKNOWN', 'warning', `${missing} dependency entries have no license metadata.`, 'package-lock.json');
    }
  }
  return {
    module: 'licenses',
    status: findings.some(item => item.severity === 'error') ? 'fail' : findings.length ? 'review' : 'pass',
    verification: matched ? 'approved-text-match' : 'unverified',
    licenses, declaredLicense, dependencies, dependencyCoverage,
    limitations: ['Root license files only; nested and per-file terms are not evaluated.', 'License candidates and dependency metadata are not legal compatibility checks.', 'An approved-text match does not establish ownership or remove earlier grants.'],
    findings,
  };
}

export async function scanLicenses(target = '.', options = {}) {
  const directory = await realpath(resolve(target));
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries.filter(entry => licenseName.test(entry.name)).sort((a, b) => a.name.localeCompare(b.name))) {
    files.push({ path: entry.name, text: await readInput(join(directory, entry.name)) });
  }
  const json = async (name, maxBytes) => entries.some(entry => entry.name === name) ? JSON.parse(await readInput(join(directory, name), maxBytes)) : null;
  const manifest = await json('package.json', 1024 * 1024);
  const lockfile = options.dependencies === false ? null : await json('package-lock.json', 8 * 1024 * 1024);
  return scanLicenseSnapshot({ files, manifest, lockfile, expectedLicenseSha256: options.expectedLicenseSha256 });
}

export const licenseModule = Object.freeze({ id: 'licenses', scan: scanLicenses });
