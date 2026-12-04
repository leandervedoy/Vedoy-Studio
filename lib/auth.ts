import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { SessionPayload } from "@/lib/types";
import { getSql } from "@/lib/db";
import { shieldOwner, shieldLegacyRole, LEGACY_ORG } from "@/lib/vedoy-shield-access.mjs";

const COOKIE_NAME = "vedoy_studio_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV !== "production") return "vedoy-local-development-session-secret-please-change";
  throw new Error("SESSION_SECRET must contain at least 32 characters in production.");
}

function encode(value: string): string {
  return Buffer.from(value).toString("base64url");
}

function decode(value: string): string {
  return Buffer.from(value, "base64url").toString("utf8");
}

function sign(value: string): string {
  return createHmac("sha256", getSecret()).update(value).digest("base64url");
}

export function createSessionToken(payload: Omit<SessionPayload, "expiresAt">): string {
  const data: SessionPayload = {
    ...payload,
    expiresAt: Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS
  };
  const encoded = encode(JSON.stringify(data));
  return `${encoded}.${sign(encoded)}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;
  const expected = sign(encoded);
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length || !timingSafeEqual(actualBuffer, expectedBuffer)) return null;

  try {
    const payload = JSON.parse(decode(encoded)) as SessionPayload;
    if (typeof payload.email !== "string" || !payload.email || typeof payload.organizationId !== "string" || !payload.organizationId || !Number.isFinite(payload.expiresAt) || payload.expiresAt <= Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function studioAllowedEmails(): string[] {
  return (process.env.STUDIO_ALLOWED_EMAILS || process.env.ADMIN_EMAIL || "").split(",").map(v=>v.trim().toLowerCase()).filter(Boolean);
}

/** Shield: recheck membership on every private request. Legacy modules are single-tenant. */
export async function validateStudioSession(session: SessionPayload | null): Promise<SessionPayload | null> {
  if (!session || session.organizationId !== LEGACY_ORG) return null;
  if (shieldOwner(session)) return session;
  const allowed = studioAllowedEmails();
  if (!allowed.includes(session.email.trim().toLowerCase())) return null;
  try {
    const sql = getSql();
    if (!sql) return null;
    const rows = await sql<{role:string}[]>`select role from growth_team_members where organization_id = ${session.organizationId} and lower(email) = ${session.email.trim().toLowerCase()} limit 2`;
    if (rows.length !== 1) return null;
    const role = shieldLegacyRole(session, allowed, rows[0].role);
    return role ? {...session, role} : null;
  } catch { return null; }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  return validateStudioSession(verifySessionToken(cookieStore.get(COOKIE_NAME)?.value));
}

export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect("/login?next=/studio");
  return session;
}

export function isAdminSession(session: SessionPayload | null): session is SessionPayload {
  return Boolean(session && (session.role === "owner" || session.role === "admin" || session.role === "vedoy_owner"));
}

export async function requireAdminSession(): Promise<SessionPayload> {
  const session = await requireSession();
  if (!isAdminSession(session)) redirect("/studio");
  return session;
}

export function sessionCookie(token: string) {
  return {
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS
  };
}

export function expiredSessionCookie() {
  return {
    name: COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0
  };
}

/** Reserved to the one verified OAuth identity. Never derive from editable organization roles. */
export async function requireVedoyOwnerSession(): Promise<SessionPayload> {
  const session = await requireSession();
  if (session.role !== "vedoy_owner" || session.email.trim().toLowerCase() !== "leander@vedoy.store") notFound();
  return session;
}
