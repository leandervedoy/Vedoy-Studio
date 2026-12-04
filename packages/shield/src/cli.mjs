import { scanProject } from './index.mjs';
import { main as toolkitMain } from './toolkit-cli.mjs';

const usage = `Vedoy Shield — standalone security toolkit

  vedoy-shield scan [--target DIR] [--json] [--expected-sha256 HASH] [--no-dependencies]
  vedoy-shield licenses [same options]
  vedoy-shield list [--json]
  vedoy-shield plan PROFILE [--target DIR] [--json]
  vedoy-shield install PROFILE --target DIR [--apply]
  vedoy-shield audit --target DIR

scan/ licenses are read-only, offline and currently run the license module.
Exit codes for scans: 0 = passed configured checks, 1 = findings/review, 2 = execution error.
Installation stays a dry run until --apply. audit contacts the configured npm registry.
`;

export async function main(argv = process.argv.slice(2), write = console.log) {
  const [command = 'help', ...args] = argv;
  if (['help', '--help', '-h'].includes(command)) { write(usage); return 0; }
  if (command === '--version') { write('0.1.0'); return 0; }
  if (!['scan', 'licenses'].includes(command)) return toolkitMain(argv, write);
  const options = {};
  let json = false;
  const seen = new Set();
  for (let i = 0; i < args.length; i++) {
    const flag = args[i];
    if (seen.has(flag)) throw new Error(`Repeated flag: ${flag}`);
    seen.add(flag);
    if (flag === '--json') json = true;
    else if (flag === '--no-dependencies') options.dependencies = false;
    else if (['--target', '--expected-sha256'].includes(flag)) {
      const value = args[++i];
      if (!value || value.startsWith('--')) throw new Error(`${flag} requires a value`);
      options[flag === '--target' ? 'target' : 'expectedLicenseSha256'] = value;
    } else throw new Error(`Unknown scan argument: ${flag}`);
  }
  const report = await scanProject(options);
  if (json) write(JSON.stringify(report, null, 2));
  else {
    write(`Vedoy Shield | ${report.status} | ${report.target}`);
    for (const result of report.results) {
      for (const file of result.licenses ?? []) write(`  ${file.path}: ${file.candidate ?? 'unidentified'} (candidate), SHA-256 ${file.sha256}`);
      if (result.dependencies) write(`  Dependency entries: ${result.dependencies.length} (${result.dependencyCoverage})`);
    }
    for (const finding of report.findings) write(`  ${finding.severity.toUpperCase()} ${finding.code}: ${finding.message}`);
    write('Checks cover root license text and npm lockfile metadata, not legal approval or complete project security.');
  }
  return report.status === 'error' ? 2 : report.status === 'pass' ? 0 : 1;
}
