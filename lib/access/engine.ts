// Pure authorization decision engine. All input must come from trusted server-side stores.
export type Scope = { organizationId: string; resourceId?: string; departmentId?: string };
export type Rule = { action: string; effect: "allow" | "deny"; scope: Scope; mfa?: boolean; ownerOnly?: boolean; relationship?: string };
export type Role = { id: string; organizationId: string; inherits: readonly string[]; rules: readonly Rule[] };
export type Assignment = { roleId: string; organizationId: string; expiresAt?: number };
export type AccessInput = {
  subject: { id: string; active: boolean; organizationId: string; mfa: boolean; sessionExpiresAt: number };
  resource: Scope & { ownerId?: string; relationships?: readonly string[]; internal?: boolean };
  action: string; now: number; roles: readonly Role[]; assignments: readonly Assignment[];
  mandatoryRules: readonly Rule[]; individualRules: readonly Rule[];
};
export type Decision = { allowed: boolean; reason: string };
const deny = (reason: string): Decision => ({ allowed: false, reason });
export function evaluateAccess(input: AccessInput): Decision {
  try {
    const { subject, resource, action, now } = input;
    if (!subject.id || !subject.active || !Number.isFinite(now) || !Number.isFinite(subject.sessionExpiresAt) || subject.sessionExpiresAt <= now) return deny("inactive-session");
    if (!subject.organizationId || subject.organizationId !== resource.organizationId) return deny("tenant-boundary");
    // Internal platform resources require a separate verified global entitlement provider.
    if (resource.internal !== undefined && resource.internal !== false) return deny("global-entitlement-required");
    if (!action || input.roles.length > 512 || input.assignments.length > 512) return deny("invalid-policy");
    const roles = new Map<string, Role>();
    for (const role of input.roles) {
      if (role.organizationId !== subject.organizationId || !role.id || roles.has(role.id)) return deny("invalid-role");
      roles.set(role.id, role);
    }
    const visiting = new Set<string>(), visited = new Set<string>();
    const rules: Rule[] = [];
    function visit(id: string, depth: number): boolean {
      if (depth > 32 || visiting.has(id)) return false;
      if (visited.has(id)) return true;
      const role = roles.get(id);
      if (!role) return false;
      visiting.add(id);
      for (const parent of role.inherits) if (!visit(parent, depth + 1)) return false;
      visiting.delete(id); visited.add(id); rules.push(...role.rules);
      return rules.length <= 4096;
    }
    for (const assignment of input.assignments) {
      if (assignment.organizationId !== subject.organizationId) return deny("invalid-assignment");
      if (assignment.expiresAt !== undefined && (!Number.isFinite(assignment.expiresAt) || assignment.expiresAt <= now)) continue;
      if (!visit(assignment.roleId, 0)) return deny("invalid-hierarchy");
    }
    function matches(rule: Rule): boolean {
      return rule.scope.organizationId === resource.organizationId && rule.action === action &&
        (rule.scope.resourceId === undefined || rule.scope.resourceId === resource.resourceId) &&
        (rule.scope.departmentId === undefined || rule.scope.departmentId === resource.departmentId);
    }
    function conditions(rule: Rule): boolean {
      return (!rule.mfa || subject.mfa === true) &&
        (!rule.ownerOnly || resource.ownerId === subject.id) &&
        (rule.relationship === undefined || resource.relationships?.includes(rule.relationship) === true);
    }
    const all = [...rules, ...input.individualRules];
    if (all.length + input.mandatoryRules.length > 8192) return deny("policy-limit");
    for (const rule of [...all, ...input.mandatoryRules]) {
      if (!rule.scope || rule.scope.organizationId !== subject.organizationId || !rule.action || !["allow","deny"].includes(rule.effect)) return deny("invalid-rule");
    }
    for (const rule of input.mandatoryRules.filter(matches)) {
      if (rule.effect === "deny" ? conditions(rule) : !conditions(rule)) return deny("mandatory-policy");
    }
    if (all.some(rule => matches(rule) && rule.effect === "deny" && conditions(rule))) return deny("explicit-deny");
    return all.some(rule => matches(rule) && rule.effect === "allow" && conditions(rule))
      ? { allowed: true, reason: "matching-grant" } : deny("no-grant");
  } catch { return deny("policy-error"); }
}
