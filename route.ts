import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getMetaConfig } from "@/lib/meta";
import { setSession } from "@/lib/session";

export const runtime = "nodejs";

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const returnedState = requestUrl.searchParams.get("state");
  const stateCookie = request.headers.get("cookie")?.match(/(?:^|;\s*)meta_oauth_state=([^;]+)/)?.[1];
  const state = stateCookie ? decodeURIComponent(stateCookie) : "";

  const fail = (message: string) => {
    const response = NextResponse.redirect(new URL(`/?error=${encodeURIComponent(message)}`, requestUrl.origin));
    response.cookies.delete("meta_oauth_state");
    return response;
  };

  if (!code || !returnedState || !state || !safeEqual(returnedState, state)) {
    return fail("Meta sign-in could not be verified. Please try again.");
  }

  try {
    const config = getMetaConfig();
    const tokenUrl = new URL(`/${config.graphVersion}/oauth/access_token`, "https://graph.facebook.com");
    tokenUrl.search = new URLSearchParams({
      client_id: config.appId,
      client_secret: config.appSecret,
      redirect_uri: config.redirectUri,
      code,
    }).toString();

    const tokenResponse = await fetch(tokenUrl, { cache: "no-store" });
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || typeof tokenData.access_token !== "string") {
      return fail("Meta did not return an access token. Please try again.");
    }

    await setSession({
      accessToken: tokenData.access_token,
      expiresAt: Date.now() + Number(tokenData.expires_in || 3600) * 1000,
    });
    const response = NextResponse.redirect(new URL("/", requestUrl.origin));
    response.cookies.delete("meta_oauth_state");
    return response;
  } catch {
    return fail("Meta sign-in failed. Check the app configuration and try again.");
  }
}
