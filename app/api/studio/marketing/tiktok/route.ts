import { NextResponse } from "next/server";
import { getSession, isAdminSession } from "@/lib/auth";
import { getTikTokConnection, tiktokConfigured } from "@/lib/tiktok-publisher";
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (!isAdminSession(session)) return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
  if (!tiktokConfigured()) return NextResponse.json({ configured: false, connected: false });
  try {
    return NextResponse.json({ configured: true, ...(await getTikTokConnection(session.organizationId)) });
  } catch {
    return NextResponse.json({ configured: true, connected: false, error: "Could not check TikTok connection" }, { status: 503 });
  }
}
