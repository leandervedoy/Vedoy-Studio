import { NextResponse, type NextRequest } from "next/server";
import { validateStudioSession, verifySessionToken } from "@/lib/auth";
import { safeStudioNext } from "@/lib/vedoy-owner-access.mjs";

const rateWindows = new Map<string, { started: number; count: number }>();

function allowedRequest(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith("/api/") || !["POST", "PUT", "PATCH", "DELETE"].includes(request.method)) return true;
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host.toLowerCase() !== request.headers.get("x-forwarded-host")?.split(",")[0].trim().toLowerCase() && new URL(origin).host.toLowerCase() !== request.headers.get("host")?.toLowerCase()) return false;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const bucketKey = `${ip}:${request.nextUrl.pathname}`; const now = Date.now();
  const current = rateWindows.get(bucketKey);
  const bucket = current && now - current.started < 60_000 ? current : { started: now, count: 0 };
  bucket.count += 1; rateWindows.set(bucketKey, bucket);
  return bucket.count <= 120;
}

// Shield guards private Studio pages before rendering. API handlers must separately authorize data access.
export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (pathname === "/studio" || pathname.startsWith("/studio/")) {
    const session = await validateStudioSession(verifySessionToken(request.cookies.get("vedoy_studio_session")?.value));
    if (!session) {
      if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.json({error:"Ingen tilgang."},{status:403,headers:{"Cache-Control":"private, no-store"}});
      const target = pathname === "/studio" ? "/growth/demo" : "/login?next=" + encodeURIComponent(safeStudioNext(pathname));
      const response = NextResponse.redirect(new URL(target,request.url));
      response.headers.set("Cache-Control","private, no-store");
      return response;
    }
  }
  if (!allowedRequest(request)) return NextResponse.json({ error: "Forespørselen ble avvist." }, { status: 403 });
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-vedoy-pathname", request.nextUrl.pathname);
  requestHeaders.set("x-request-id", request.headers.get("x-request-id") || crypto.randomUUID());
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("x-request-id", requestHeaders.get("x-request-id")!);
  return response;
}

export const config = { matcher: ["/studio/:path*", "/api/:path*"] };
