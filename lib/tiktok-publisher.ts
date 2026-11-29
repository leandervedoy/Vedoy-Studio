import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";

type TokenResponse = { access_token: string; refresh_token: string; expires_in: number; refresh_expires_in: number; open_id: string; scope: string; error?: string };
const TOKEN_ENDPOINT = "https://open.tiktokapis.com/v2/oauth/token/";

function encryptionKey() {
  const raw = process.env.TIKTOK_TOKEN_ENCRYPTION_KEY;
  if (!raw || !/^[0-9a-fA-F]{64}$/.test(raw)) throw new Error("TIKTOK_TOKEN_ENCRYPTION_KEY must be a 32-byte hex value");
  return Buffer.from(raw, "hex");
}
function encrypt(value: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString("base64");
}
function decrypt(value: string): string {
  const bytes = Buffer.from(value, "base64");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), bytes.subarray(0, 12));
  decipher.setAuthTag(bytes.subarray(12, 28));
  return Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString("utf8");
}
export function tiktokConfigured() {
  return Boolean(process.env.TIKTOK_CLIENT_KEY && process.env.TIKTOK_CLIENT_SECRET && process.env.TIKTOK_REDIRECT_URI && process.env.TIKTOK_TOKEN_ENCRYPTION_KEY);
}
export function tiktokConfig() {
  if (!tiktokConfigured()) throw new Error("TikTok is not configured");
  const redirectUri = process.env.TIKTOK_REDIRECT_URI!;
  if (!redirectUri.startsWith("https://")) throw new Error("TikTok redirect must use HTTPS");
  return { key: process.env.TIKTOK_CLIENT_KEY!, secret: process.env.TIKTOK_CLIENT_SECRET!, redirectUri };
}
async function database() {
  const sql = getSql();
  if (!sql) throw new Error("DATABASE_URL is required for publisher");
  await sql`create table if not exists studio_social_connections (
    organization_id text not null,
    provider text not null,
    open_id text not null,
    access_token_encrypted text not null,
    refresh_token_encrypted text not null,
    access_expires_at timestamptz not null,
    refresh_expires_at timestamptz not null,
    scopes text not null,
    updated_at timestamptz not null default now(),
    primary key (organization_id, provider)
  )`;
  await sql`create table if not exists studio_social_submissions (
    id text primary key,
    organization_id text not null,
    provider text not null,
    publish_id text not null,
    video_url text not null,
    created_at timestamptz not null default now(),
    unique (organization_id, provider, publish_id)
  )`;
  return sql;
}
async function requestToken(payload: Record<string, string>): Promise<TokenResponse> {
  const response = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_key: tiktokConfig().key, client_secret: tiktokConfig().secret, ...payload }),
    cache: "no-store"
  });
  const data = await response.json() as TokenResponse;
  if (!response.ok || !data.access_token || !data.refresh_token || !data.open_id) throw new Error("TikTok token exchange failed");
  return data;
}
export async function saveTokens(organizationId: string, token: TokenResponse) {
  const sql = await database();
  const access = encrypt(token.access_token), refresh = encrypt(token.refresh_token);
  const accessExpiry = new Date(Date.now() + token.expires_in * 1000);
  const refreshExpiry = new Date(Date.now() + token.refresh_expires_in * 1000);
  await sql`insert into studio_social_connections
    (organization_id, provider, open_id, access_token_encrypted, refresh_token_encrypted, access_expires_at, refresh_expires_at, scopes)
    values (${organizationId}, 'tiktok', ${token.open_id}, ${access}, ${refresh}, ${accessExpiry}, ${refreshExpiry}, ${token.scope})
    on conflict (organization_id, provider) do update set
      open_id = excluded.open_id, access_token_encrypted = excluded.access_token_encrypted,
      refresh_token_encrypted = excluded.refresh_token_encrypted, access_expires_at = excluded.access_expires_at,
      refresh_expires_at = excluded.refresh_expires_at, scopes = excluded.scopes, updated_at = now()`;
}
export async function exchangeCode(organizationId: string, code: string) {
  const token = await requestToken({ grant_type: "authorization_code", code, redirect_uri: tiktokConfig().redirectUri });
  await saveTokens(organizationId, token);
}
export async function getTikTokConnection(organizationId: string) {
  const sql = await database();
  const rows = await sql<Array<{ open_id: string; scopes: string; access_expires_at: Date }>>`
    select open_id, scopes, access_expires_at from studio_social_connections
    where organization_id = ${organizationId} and provider = 'tiktok' limit 1`;
  return rows[0] ? { connected: true, scopes: rows[0].scopes, openId: rows[0].open_id } : { connected: false };
}
async function getAccessToken(organizationId: string) {
  const sql = await database();
  const rows = await sql<Array<{ access_token_encrypted: string; refresh_token_encrypted: string; access_expires_at: Date; scopes: string }>>`
    select access_token_encrypted, refresh_token_encrypted, access_expires_at, scopes
    from studio_social_connections where organization_id = ${organizationId} and provider = 'tiktok' limit 1`;
  const row = rows[0];
  if (!row) throw new Error("TikTok account is not connected");
  if (!row.scopes.split(",").includes("video.upload")) throw new Error("TikTok video.upload permission is missing");
  if (new Date(row.access_expires_at).getTime() > Date.now() + 120_000) return decrypt(row.access_token_encrypted);
  const refreshed = await requestToken({ grant_type: "refresh_token", refresh_token: decrypt(row.refresh_token_encrypted) });
  await saveTokens(organizationId, refreshed);
  return refreshed.access_token;
}
export function validateVideoUrl(value: string) {
  const url = new URL(value);
  const configuredHost = process.env.TIKTOK_VERIFIED_MEDIA_HOST;
  if (!configuredHost || url.protocol !== "https:" || url.hostname !== configuredHost || url.username || url.password || url.port || url.search || url.hash || !/\.mp4$/i.test(url.pathname)) {
    throw new Error("Video must be an HTTPS MP4 URL on the TikTok-verified media hostname, without a query string");
  }
  return url.toString();
}
export async function uploadTikTokDraft(organizationId: string, inputUrl: string) {
  const videoUrl = validateVideoUrl(inputUrl);
  const token = await getAccessToken(organizationId);
  const response = await fetch("https://open.tiktokapis.com/v2/post/publish/inbox/video/init/", {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ source_info: { source: "PULL_FROM_URL", video_url: videoUrl } }),
    cache: "no-store"
  });
  const result = await response.json() as { data?: { publish_id?: string }; error?: { code: string } };
  if (!response.ok || result.error?.code !== "ok" || !result.data?.publish_id) throw new Error("TikTok refused the draft upload");
  const sql = await database();
  const id = crypto.randomUUID();
  await sql`insert into studio_social_submissions (id, organization_id, provider, publish_id, video_url)
    values (${id}, ${organizationId}, 'tiktok', ${result.data.publish_id}, ${videoUrl})`;
  return { id, publishId: result.data.publish_id };
}
