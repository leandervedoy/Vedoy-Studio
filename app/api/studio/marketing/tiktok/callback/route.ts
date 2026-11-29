import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { exchangeCode } from "@/lib/tiktok-publisher";

export async function GET(request: NextRequest) {
  const session = await requireAdminSession();
  const base = new URL("/studio/marketing", request.url);
  const finish = (status: string) => {
    base.searchParams.set("tiktok", status);
    const response = NextResponse.redirect(base);
    response.cookies.delete("vedoy_tiktok_oauth_state");
    return response;
  };
  const expected = request.cookies.get("vedoy_tiktok_oauth_state")?.value;
  const state = request.nextUrl.searchParams.get("state");
  const code = request.nextUrl.searchParams.get("code");
  if (!expected || !state || expected.length !== state.length ||
      !timingSafeEqual(Buffer.from(expected), Buffer.from(state))) return finish("invalid-state");
  if (!code || request.nextUrl.searchParams.has("error")) return finish("denied");
  try {
    await exchangeCode(session.organizationId, code);
    return finish("connected");
  } catch {
    return finish("connection-error");
  }
}
