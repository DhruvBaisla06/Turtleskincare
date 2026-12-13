import crypto from "crypto";
import type { NextRequest } from "next/server";

const SESSION_SECRET =
  process.env.AUTH_SECRET ||
  process.env.GOOGLE_CLIENT_SECRET ||
  "turtle-user-session-secret";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
}

export function signUserToken(user: SessionUser): string {
  const exp = Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60; // 7 days
  const payload = Buffer.from(JSON.stringify({ ...user, exp })).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyUserToken(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("hex");

  const bufA = Buffer.from(sig, "utf8");
  const bufB = Buffer.from(expectedSig, "utf8");
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
    return {
      id: String(data.id),
      name: String(data.name),
      email: String(data.email).toLowerCase(),
    };
  } catch {
    return null;
  }
}

export function getUserFromRequest(req: NextRequest): SessionUser | null {
  return verifyUserToken(req.cookies.get("turtle_user_session")?.value);
}
