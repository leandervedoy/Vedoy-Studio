import { scanProject, createPlan, runInstall, type ShieldModule } from '@vedoy/shield';
import { scanLicenses, scanLicenseSnapshot } from '@vedoy/shield/licenses';
import { installCommand } from '@vedoy/shield/toolkit';
import { PROFILES } from '@vedoy/shield/catalog';

const inventory: ShieldModule = {
  id: 'inventory',
  async scan() { return { module: 'inventory', status: 'pass', findings: [] }; },
};
const report = await scanProject({ target: '.', modules: [inventory] });
const version: 1 = report.schemaVersion;
const license = await scanLicenses('.');
const count: number = license.dependencies.length;
scanLicenseSnapshot({ files: [{ path: 'LICENSE', text: 'example' }] });
const plan = createPlan('nextjs', '.');
installCommand(plan);
runInstall(plan, { apply: false });
const label: string = PROFILES.nextjs.label;
void [version, count, label];
// @ts-expect-error A hash must be a string.
scanProject({ expectedLicenseSha256: 123 });
// @ts-expect-error A scan target must be a path string.
scanLicenses(42);
