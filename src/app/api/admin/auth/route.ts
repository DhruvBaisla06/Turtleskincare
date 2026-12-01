import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_PASSCODE,
  COOKIE_NAME,
  SESSION_TTL_SECONDS,
  safeEqual,
  createSessionToken,
  verifySessionToken,
} from "@/lib/admin-auth";
import { getDb } from "@/lib/mongodb";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const LOCKOUT_MS = 5 * 60 * 1000;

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
  const db = await getDb().catch(() => null);

  let record: AttemptRecord | undefined = attemptStore.get(ip);
  if (db) {
    const dbRec = await db.collection("rate_limits").findOne({ ip });
    if (dbRec) {
      record = {
        count: Number(dbRec.count || 0),
        firstAttemptAt: Number(dbRec.firstAttemptAt || now),
        lockedUntil: dbRec.lockedUntil ? Number(dbRec.lockedUntil) : null,
      };
    }
  }

  if (record && !record.lockedUntil && now - record.firstAttemptAt > WINDOW_MS) {
    attemptStore.delete(ip);
    if (db) await db.collection("rate_limits").deleteOne({ ip });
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
      if (db) await db.collection("rate_limits").deleteOne({ ip });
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
    if (db) await db.collection("rate_limits").deleteOne({ ip });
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
    const nextRec = { count: nextCount, firstAttemptAt, lockedUntil };
    attemptStore.set(ip, nextRec);
    if (db) {
      await db
        .collection("rate_limits")
        .updateOne({ ip }, { $set: { ip, ...nextRec } }, { upsert: true });
    }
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

  const nextRec = { count: nextCount, firstAttemptAt, lockedUntil: null };
  attemptStore.set(ip, nextRec);
  if (db) {
    await db
      .collection("rate_limits")
      .updateOne({ ip }, { $set: { ip, ...nextRec } }, { upsert: true });
  }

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
