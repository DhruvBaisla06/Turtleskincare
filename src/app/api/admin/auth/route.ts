import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || "TURTLE2026";
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  crypto.createHash("sha256").update(`turtle:${ADMIN_PASSCODE}`).digest("hex");

const COOKIE_NAME = "turtle_admin_session";
const SESSION_TTL_SECONDS = 2 * 60 * 60; // 2 hours
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes lockout

interface AttemptRecord {
  count: number;
  firstAttemptAt: number;
  lockedUntil: number | null;
}

const attemptStore = new Map<string, AttemptRecord>();

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "local-client";
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function createSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(12).toString("hex");
  const payload = `${exp}.${nonce}`;
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;

  const payload = `${expStr}.${nonce}`;
  const expectedSig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("hex");

  return safeEqual(sig, expectedSig);
}

export async function GET(req: NextRequest) {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  return NextResponse.json({ authenticated: verifySessionToken(token) });
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const now = Date.now();

  let record = attemptStore.get(ip);

  if (record && !record.lockedUntil && now - record.firstAttemptAt > WINDOW_MS) {
    attemptStore.delete(ip);
    record = undefined;
  }

  if (record?.lockedUntil) {
    if (now < record.lockedUntil) {
      const retryAfterSeconds = Math.ceil((record.lockedUntil - now) / 1000);
      return NextResponse.json(
        {
          ok: false,
          locked: true,
          retryAfterSeconds,
          error: `Too many failed attempts. Try again in ${retryAfterSeconds}s.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(retryAfterSeconds) },
        }
      );
    } else {
      attemptStore.delete(ip);
      record = undefined;
    }
  }

  let body: { passcode?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const submitted = (body.passcode || "").trim();

  if (safeEqual(submitted.toUpperCase(), ADMIN_PASSCODE.toUpperCase())) {
    attemptStore.delete(ip);
    const token = createSessionToken();
    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
    return res;
  }

  const nextCount = (record?.count ?? 0) + 1;
  const firstAttemptAt = record?.firstAttemptAt ?? now;

  if (nextCount >= MAX_ATTEMPTS) {
    const lockedUntil = now + LOCKOUT_MS;
    attemptStore.set(ip, { count: nextCount, firstAttemptAt, lockedUntil });
    const retryAfterSeconds = Math.ceil(LOCKOUT_MS / 1000);
    return NextResponse.json(
      {
        ok: false,
        locked: true,
        retryAfterSeconds,
        attemptsRemaining: 0,
        error: "Too many failed attempts. Admin login locked for 5 minutes.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfterSeconds) },
      }
    );
  }

  attemptStore.set(ip, {
    count: nextCount,
    firstAttemptAt,
    lockedUntil: null,
  });

  const attemptsRemaining = MAX_ATTEMPTS - nextCount;
  return NextResponse.json(
    {
      ok: false,
      locked: false,
      attemptsRemaining,
      error: `Incorrect passcode. ${attemptsRemaining} attempt${
        attemptsRemaining === 1 ? "" : "s"
      } remaining.`,
    },
    { status: 401 }
  );
}
