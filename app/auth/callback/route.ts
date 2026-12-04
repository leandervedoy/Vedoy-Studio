import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, sessionCookie, validateStudioSession, studioAllowedEmails } from "@/lib/auth";
import { verifiedSubject as isVerifiedSubject } from "@/lib/vedoy-shield-access.mjs";
import { newCloudCookie } from "@/lib/vedoy-cloud";
import { getTeamSessionRole, syncTeamMemberOnLogin } from "@/lib/repository";
import { supabaseOAuthUrlFromEnv, safeStudioNext } from "@/lib/vedoy-owner-access.mjs";

export const runtime = "nodejs";

const VERIFIER_COOKIE = "vedoy_oauth_verifier";
const STATE_COOKIE = "vedoy_oauth_state";
const NEXT_COOKIE = "vedoy_oauth_next";

type OAuthTokens = {
  access_token?: string;
  refresh_token?: string;
  error_description?: string;
};

type UserInfo = {
  sub?: string;
  picture?: string;
  preferred_username?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
};

function sameValue(left: string | undefined, right: string | null) {
  if (!left || !right) return false;
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function clearTemporaryCookies(response: NextResponse) {
  for (const name of [VERIFIER_COOKIE, STATE_COOKIE, NEXT_COOKIE]) {
    response.cookies.set(name, "", { path: "/", maxAge: 0 });
  }
}

function loginError(request: NextRequest, message: string) {
  const url = new URL("/login", request.url);
  url.searchParams.set("authError", message);
  url.searchParams.set("next", safeStudioNext(request.cookies.get(NEXT_COOKIE)?.value));
  const response = NextResponse.redirect(url);
  clearTemporaryCookies(response);
  return response;
}

export async function GET(request: NextRequest) {
  const providerError = request.nextUrl.searchParams.get("error_description") || request.nextUrl.searchParams.get("error");
  if (providerError) return loginError(request, providerError);

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const verifier = request.cookies.get(VERIFIER_COOKIE)?.value;
  const expectedState = request.cookies.get(STATE_COOKIE)?.value;
  const next = safeStudioNext(request.cookies.get(NEXT_COOKIE)?.value);

  if (!code || !verifier || !sameValue(expectedState, state)) {
    return loginError(request, "Innloggingen er ugyldig eller har utløpt. Prøv igjen.");
  }

  const supabaseAuthUrl = supabaseOAuthUrlFromEnv({ VEDOY_LOGIN_SUPABASE_URL: process.env.VEDOY_LOGIN_SUPABASE_URL });
  const clientId = process.env.VEDOY_LOGIN_CLIENT_ID;
  const callbackUrl = process.env.VEDOY_LOGIN_CALLBACK_URL;
  if (!supabaseAuthUrl || !clientId || !callbackUrl) {
    return loginError(request, "Vedøy Login er ikke konfigurert.");
  }

  const tokenResponse = await fetch(new URL("/auth/v1/oauth/token", supabaseAuthUrl), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      code_verifier: verifier,
      client_id: clientId,
      redirect_uri: callbackUrl,
    }),
    cache: "no-store",
  });
  const tokens = await tokenResponse.json() as OAuthTokens;
  if (!tokenResponse.ok || !tokens.access_token) {
    return loginError(request, tokens.error_description || "Vedøy Login kunne ikke fullføre innloggingen.");
  }

  const userResponse = await fetch(new URL("/auth/v1/oauth/userinfo", supabaseAuthUrl), {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
    cache: "no-store",
  });
  const user = await userResponse.json() as UserInfo;
  const email = user.email?.trim().toLowerCase();
  if (!userResponse.ok || !email || user.email_verified !== true) {
    return loginError(request, "Vedøy-kontoen mangler en bekreftet e-postadresse.");
  }

  if (next === "/prosjekter" || next === "/projects") {
    const subject = user.sub?.trim();
    if (!subject || user.email_verified !== true || !/^[a-zA-Z0-9_-]{8,180}$/.test(subject)) {
      return loginError(request, "Vedøy Login oppga ikke en gyldig brukeridentitet.");
    }
    const response = NextResponse.redirect(new URL(next, request.url));
    response.cookies.set(newCloudCookie({
      sub: subject,
      email,
      name: user.preferred_username?.trim() || user.name?.trim() || email.split("@")[0]
    }));
    clearTemporaryCookies(response);
    return response;
  }

  const name = user.preferred_username?.trim() || user.name?.trim() || email.split("@")[0];
  const avatarUrl = user.picture?.startsWith("https://") ? user.picture : undefined;
  if (!isVerifiedSubject(user.sub)) return loginError(request, "Vedøy Login oppga ikke en gyldig brukeridentitet.");
  const isVerifiedVedoyOwner = email === "leander@vedoy.store" && user.email_verified === true;
  if (!isVerifiedVedoyOwner && !studioAllowedEmails().includes(email)) return loginError(request, "Ingen godkjent Growth-tilgang.");
  try {
    const role = isVerifiedVedoyOwner ? "vedoy_owner" as const : await getTeamSessionRole(email);
    const candidate = { email, userId:user.sub, name, avatarUrl, organizationId:"org_vedoy", role, expiresAt:Math.floor(Date.now()/1000)+60 };
    const allowed = await validateStudioSession(candidate);
    if (!allowed) return loginError(request, "Ingen aktiv administratorrettighet for dette arbeidsområdet.");
    if (isVerifiedVedoyOwner) {
      // Owner identity is provisioned separately. A DB outage must not create other memberships.
      try { await syncTeamMemberOnLogin({ email, name, avatarUrl, owner:true }); } catch {}
    }
    const {expiresAt: _expiresAt, ...claims} = allowed;
    const token = createSessionToken(claims);
    const response = NextResponse.redirect(new URL(next, request.url));
    response.cookies.set(sessionCookie(token));
    if (user.sub) response.cookies.set(newCloudCookie({ sub:user.sub, email, name }));
    clearTemporaryCookies(response);
    return response;
  } catch { return loginError(request, "Growth-tilgang kunne ikke bekreftes."); }
}
