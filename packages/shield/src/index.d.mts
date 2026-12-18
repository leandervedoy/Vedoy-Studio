import type { LicenseOptions, ModuleResult, Finding } from './licenses.mjs';
export * from './licenses.mjs';
export interface ShieldModule {
  id: string;
  scan(target: string, options: LicenseOptions): ModuleResult | Promise<ModuleResult>;
}
export interface ScanReport {
  schemaVersion: 1;
  tool: '@vedoy/shield';
  version: string;
  target: string;
  status: ModuleResult['status'];
  results: ModuleResult[];
  findings: Array<Finding & { module: string }>;
}
export function scanProject(options?: LicenseOptions & { target?: string; modules?: ShieldModule[] }): Promise<ScanReport>;
export interface InstallPlan {
  profileId: string;
  label: string;
  directory: string;
  mode: string;
  pending: Array<{ name: string; version: string | null; role: string }>;
  existing: Array<{ name: string; declared: string; proposed: string | null; note: string }>;
  errors: string[];
  warnings: string[];
}
export interface InstallCommand { command: string; args: string[] }
export function loadTarget(folder: string): { directory: string; manifest: Record<string, unknown> };
export function inspectProject(manifest: Record<string, unknown>, directory?: string): {
  declared: Record<string, string>;
  otherLock?: string;
  configuredManager: string;
  usesOtherManager: boolean;
  isWorkspaceRoot: boolean;
};
export function createPlan(profileId: string, target: string, nodeMajor?: number): InstallPlan;
export function installCommand(plan: InstallPlan): InstallCommand | null;
export function runInstall(plan: InstallPlan, options?: { apply?: boolean; runner?: (command: string, args: string[], options: { cwd: string; stdio: 'inherit'; shell: false }) => { status: number | null; error?: Error } }): { status: string; proposed: InstallCommand | null };
export const LIBRARIES: Readonly<Record<string, { version: string | null; role: string; url: string }>>;
export const PROFILES: Readonly<Record<string, { label: string; framework: string | null; frameworkMajor?: number; mode: string; nodeMin: number; libraries: string[]; note: string }>>;
