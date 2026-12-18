#!/usr/bin/env node
import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { main as dispatch } from '../../packages/shield/src/cli.mjs';
export { main, parseArgs } from '../../packages/shield/src/toolkit-cli.mjs';

if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url) {
  try { process.exitCode = await dispatch(); }
  catch (error) { console.error(`Vedoy Shield: ${error.message}`); process.exitCode = 2; }
}
