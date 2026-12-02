import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

const SESSION_SECRET =
  process.env.AUTH_SECRET ||
  process.env.GOOGLE_CLIENT_SECRET ||
  "turtle-user-session-secret";

function signUserToken(user: { id: string; name: string; email: string }): string {
  const exp = Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60; // 7 days
  const payload = Buffer.from(JSON.stringify({ ...user, exp })).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const savedState = req.cookies.get("turtle_oauth_state")?.value;

  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(new URL("/account?google_error=invalid_state", req.url));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/account?google_setup=1", req.url));
  }

  const origin = req.nextUrl.origin;
  const redirectUri = `${origin}/api/auth/google/callback`;

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return NextResponse.redirect(new URL("/account?google_error=token_failed", req.url));
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await userRes.json();

    const email = String(profile.email || "").trim().toLowerCase();
    const name = String(profile.name || email.split("@")[0] || "Turtle Customer").trim();
    if (!email) {
      return NextResponse.redirect(new URL("/account?google_error=no_email", req.url));
    }

    let userId = `usr_${Date.now()}`;
    const db = await getDb().catch(() => null);
    if (db) {
      const existing = await db.collection("users").findOne({ email });
      if (existing) {
        userId = String(existing.id || existing._id);
        await db
          .collection("users")
          .updateOne({ email }, { $set: { name, provider: "google", updatedAt: new Date() } });
      } else {
        await db.collection("users").insertOne({
          id: userId,
          name,
          email,
          provider: "google",
          createdAt: new Date(),
        });
      }
    }

    const sessionToken = signUserToken({ id: userId, name, email });
    const res = NextResponse.redirect(new URL("/account?google_ok=1", req.url));
    res.cookies.delete("turtle_oauth_state");
    res.cookies.set("turtle_user_session", sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  } catch {
    return NextResponse.redirect(new URL("/account?google_error=server", req.url));
  }
}
