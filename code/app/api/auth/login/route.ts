import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { getMetaConfig } from "@/lib/meta";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const config = getMetaConfig();
  const state = randomBytes(32).toString("hex");
  const url = new URL(`/dialog/oauth`, `https://www.facebook.com/${config.graphVersion}`);
  url.search = new URLSearchParams({
    client_id: config.appId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    state,
    scope: "pages_show_list,pages_read_engagement",
  }).toString();

  const response = NextResponse.redirect(url);
  response.cookies.set("meta_oauth_state", state, {
    httpOnly: true,
    secure: new URL(request.url).protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return response;
}
