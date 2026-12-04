#!/usr/bin/env node
import { main } from '../src/cli.mjs';

try { process.exitCode = await main(); }
catch (error) {
  const message = error instanceof Error ? error.message : 'Command failed';
  if (process.argv.includes('--json')) console.log(JSON.stringify({ schemaVersion: 1, tool: '@vedoy/shield', status: 'error', findings: [{ code: 'COMMAND_ERROR', severity: 'error', message }] }));
  else console.error(`Vedoy Shield: ${message}`);
  process.exitCode = 2;
}
