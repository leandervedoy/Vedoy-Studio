import { NextResponse } from "next/server";
import { getSession, isAdminSession } from "@/lib/auth";
import { uploadTikTokDraft } from "@/lib/tiktok-publisher";
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (!isAdminSession(session)) return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return NextResponse.json({ error: "JSON expected" }, { status: 415 });
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return NextResponse.json({ error: "Origin not allowed" }, { status: 403 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.videoUrl !== "string" || body.videoUrl.length > 2048) return NextResponse.json({ error: "Valid MP4 URL required" }, { status: 400 });
  try {
    const result = await uploadTikTokDraft(session.organizationId, body.videoUrl);
    return NextResponse.json({ ok: true, ...result, message: "Video sent to TikTok inbox. Finish publishing in TikTok." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not upload video";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
