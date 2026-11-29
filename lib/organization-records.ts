import { z } from "zod";
import { getSql } from "@/lib/db";
import type { SessionPayload } from "@/lib/types";
export const recordKinds = ["standard","ethics","template","branding","contact","benefit","incident","requirement","shield_request"] as const;
export const recordSchema = z.object({
  kind: z.enum(recordKinds),
  title: z.string().trim().min(2).max(120),
  body: z.string().max(15000).default(""),
  tags: z.array(z.string().trim().min(1).max(45)).max(24).default([]),
  responsible: z.string().trim().max(120).default(""),
  sourceUrl: z.union([z.url().max(500).refine(url => new URL(url).protocol === "https:", "Kun HTTPS-lenker er tillatt"), z.literal("")]).default(""),
  projectId: z.string().max(100).nullable().optional()
});
export function editAllowed(session: SessionPayload) { return ["owner","admin","vedoy_owner"].includes(session.role); }
export function orgSql() { const sql = getSql(); if (!sql) throw new Error("Database unavailable"); return sql; }
export function normalizeTags(value: string[]) { return [...new Set(value.map(x => x.trim()).filter(Boolean))]; }
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}
export function organizationHeaderMatches(request: Request, organizationId: string) {
  return request.headers.get("x-vedoy-organization") === organizationId;
}
export type OrganizationRecord = {
  id: string; kind: (typeof recordKinds)[number]; title: string; body: string; tags: string[];
  responsible: string; sourceUrl: string; projectId: string | null; revision: number;
  createdBy: string; updatedBy: string; createdAt: string; updatedAt: string;
};
export function recordSelect(sql: ReturnType<typeof orgSql>, org: string) {
  return sql<OrganizationRecord[]>`select id,kind,title,body,tags,responsible,source_url as "sourceUrl",
  project_id as "projectId", revision, created_by as "createdBy",updated_by as "updatedBy",
  created_at as "createdAt",updated_at as "updatedAt"
  from growth_org_records where organization_id=${org} and kind <> 'incident' order by updated_at desc limit 250`;
}

/** Recheck live organization membership to invalidate stale cookie roles. */
export async function verifyOrgMember(session: SessionPayload): Promise<"owner"|"admin"|"member"|null> {
  const sql=orgSql();
  const rows=await sql<{role:string}[]>`select role from growth_team_members where organization_id=${session.organizationId}
  and lower(email)=${session.email.trim().toLowerCase()} limit 1`;
  if(!rows[0]) return null;
  return rows[0].role==="owner"?"owner":rows[0].role==="admin"?"admin":"member";
}

/** Never trust a seven-day session cookie alone after team access is revoked. */
export async function organizationAccess(session: SessionPayload): Promise<{read:boolean;write:boolean}> {
  const sql = getSql();
  if (!sql) return {read:false,write:false};
  try {
    const rows = await sql<{role:string}[]>`select role from growth_team_members
      where organization_id=${session.organizationId} and lower(email)=${session.email.trim().toLowerCase()} limit 1`;
    const role=rows[0]?.role;
    return {read:Boolean(role),write:role==="owner"||role==="admin"};
  } catch {return {read:false,write:false};}
}
