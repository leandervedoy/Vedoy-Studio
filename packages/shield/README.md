# Vedoy Shield

Standalone, modular security **tool**, distributed as a Node.js library and CLI.
Growth and the optional Shield Center desktop client can consume the same API.
Neither Growth, a database, an account nor a Shield server is needed for local scans.

This first npm package contains the existing dependency toolkit and a new read-only
license module. It is not a complete security scanner. Shield Center's UI, GitHub PR
creation and Growth's license assignments are separate integrations, not included here.

## Install the local package

Node.js 22 or newer is required. There are no runtime dependencies or install scripts.
The package is **not published to npm**; the `@vedoy` scope has not been verified.
From the repository root:

```sh
npm pack ./packages/shield --ignore-scripts
```

Install the resulting file in the consuming project:

```sh
npm install /absolute/path/vedoy-shield-0.1.0.tgz --ignore-scripts
npx --no-install vedoy-shield licenses --target . --json
```

The package currently has `private: true` and `license: UNLICENSED`. Registry
publication is intentionally disabled pending the final package license and registry
setup. This does not change any existing project or third-party license.

## CLI

```sh
vedoy-shield licenses --target ./project --json
vedoy-shield scan --target ./project --no-dependencies
vedoy-shield scan --target ./project --expected-sha256 APPROVED_64_CHARACTER_SHA256 --json
vedoy-shield list --json
vedoy-shield plan nextjs --target ./project
vedoy-shield install nextjs --target ./project --apply
vedoy-shield audit --target ./project
```

`scan` currently runs only the license module. Both `scan` and `licenses` are
offline/read-only; neither executes project code nor loads project configuration.
They work on non-Node projects too. The optional dependency inventory reads npm
package-lock.json v2/v3 metadata. It does not contact registries, inspect installed
dependencies, or assess license compatibility. Other ecosystems are not inventoried.

For scan commands, exit code **0** means the configured checks passed, **1** means
findings need correction/review, and **2** means the scan could not complete.
Without an approved hash, finding a LICENSE produces `review`, never approval.
The hash must come from an independently approved version; hashing the current file
merely to make a scan pass defeats this check. Hash comparison is exact, including
newlines and UTF-8 BOMs. Recognition of MIT/Apache/Restricted text is only a hint.

Root LICENSE, LICENCE and COPYING files (also .md, .txt, .rst, case-insensitive)
are checked. Multiple files are flagged for review. Nested/per-file terms and
ownership are outside this scan. Full legal text remains in the project; reports
contain hashes and findings. File size limits: 1 MiB per license/manifest, 8 MiB
for a lockfile. Symlinks, special files and invalid UTF-8 are refused.

`plan` and `install` reuse the existing vetted dependency catalogue. Install is
a dry run without `--apply` and requires an explicit target when applying changes.
Installing libraries does not configure protection. `audit` uses npm and contacts
the configured registry. The inherited installation/audit commands require npm
(or the target's local Expo CLI where applicable); native profiles remain manual.

## Library API

```js
import { scanProject } from '@vedoy/shield';
import { scanLicenses } from '@vedoy/shield/licenses';

const report = await scanProject({
  target: '/trusted/project/checkout',
  expectedLicenseSha256: approvedLicenseHash,
});
console.log(report.status, report.findings);
const licenseDetails = await scanLicenses('/trusted/project/checkout');
```

ES modules and TypeScript declarations are included. Subpath exports `./toolkit`
and `./catalog` expose installation planning and profiles without CLI side effects.
No HTTP server is started by importing Shield.

For GitHub integration, the caller can supply fetched text without checking out
or executing a repository:

```js
import { scanLicenseSnapshot } from '@vedoy/shield/licenses';
const result = scanLicenseSnapshot({
  files: [{ path: 'LICENSE', text: githubLicenseText }],
  manifest: parsedPackageJson,
  expectedLicenseSha256: approvedLicenseHash,
});
```

The adapter must verify repository access, pin the source commit, and distinguish
a missing file from an API/permission error. Do not map GitHub failures to empty
successful snapshots. The library does not fetch GitHub data or create PRs.

On a server, resolve project IDs to administrator-controlled checkout paths after
authorization. Do not accept arbitrary filesystem paths or module implementations
from API callers. Reports include the resolved target path and should only be
returned to authorized users. For highly untrusted repositories use an isolated
checkout with no secrets, especially when running existing install/audit commands.

## Extension modules

```js
const inventory = {
  id: 'inventory',
  async scan(target, options) {
    return { module: 'inventory', status: 'pass', findings: [] };
  },
};
await scanProject({ target: '/trusted/project', modules: [inventory] });
```

Modules are trusted application code, not project-supplied executable plugins.
IDs must be unique; module errors are reported as `error` and cannot become a pass.
Reports use `schemaVersion: 1`, a top-level status, module results and flat findings.
Growth may turn findings into tasks; Center may render them. Those UI workflows
must preserve `review`, `fail` and `error` as distinct states.

## Development

```sh
node --test packages/shield/test/*.test.mjs tools/vedoy-shield/test/*.test.mjs
node scripts/verify-shield-package.mjs
```

The packaging check installs the actual tarball into a fresh offline project and
tests exports, the installed executable, machine-readable output and exit codes.
The legacy `tools/vedoy-shield/` entry points forward to this package, keeping one
implementation. CI runs the offline checks on Linux with Node 22 and 24.
