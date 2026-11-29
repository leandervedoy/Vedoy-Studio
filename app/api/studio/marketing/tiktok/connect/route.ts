import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { tiktokConfig, tiktokConfigured } from "@/lib/tiktok-publisher";

export async function GET() {
  await requireAdminSession();
  if (!tiktokConfigured()) return NextResponse.json({ error: "TikTok client credentials are missing." }, { status: 503 });
  const { key, redirectUri } = tiktokConfig();
  const state = randomBytes(32).toString("hex");
  const url = new URL("https://www.tiktok.com/v2/auth/authorize/");
  url.searchParams.set("client_key", key);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "user.info.basic,video.upload");
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("state", state);
  const response = NextResponse.redirect(url);
  response.cookies.set("vedoy_tiktok_oauth_state", state, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 600, path: "/api/studio/marketing/tiktok/callback" });
  return response;
}
