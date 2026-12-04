export interface Finding {
  code: string;
  severity: 'info' | 'warning' | 'error';
  message: string;
  path?: string;
}
export interface ModuleResult {
  module: string;
  status: 'pass' | 'review' | 'fail' | 'error';
  findings: Finding[];
}
export interface LicenseOptions {
  expectedLicenseSha256?: string;
  dependencies?: boolean;
}
export interface LicenseResult extends ModuleResult {
  module: 'licenses';
  verification: 'approved-text-match' | 'unverified';
  licenses: Array<{ path: string; sha256: string; candidate: string | null; incomplete: boolean }>;
  declaredLicense: string | null;
  dependencies: Array<{ path: string; name: string; version: string | null; declaredLicense: string | null }>;
  dependencyCoverage: 'not-scanned' | 'npm-lockfile-metadata';
  limitations: string[];
}
export function scanLicenseSnapshot(input?: {
  files?: Array<{ path: string; text: string }>;
  manifest?: Record<string, unknown> | null;
  lockfile?: Record<string, unknown> | null;
  expectedLicenseSha256?: string;
}): LicenseResult;
export function scanLicenses(target?: string, options?: LicenseOptions): Promise<LicenseResult>;
export const licenseModule: Readonly<{ id: 'licenses'; scan: typeof scanLicenses }>;
