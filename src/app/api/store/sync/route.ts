import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { isAdminRequest } from "@/lib/admin-auth";
import { getUserFromRequest, signUserToken } from "@/lib/user-auth";

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  const bufA = Buffer.from(hash, "hex");
  const bufB = Buffer.from(derived, "hex");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// GET: Fetch public storefront config (or full admin data if admin cookie is valid)
export async function GET(req: NextRequest) {
  const db = await getDb().catch(() => null);
  if (!db) {
    return NextResponse.json({ connected: false });
  }

  const isAdmin = isAdminRequest(req);
  const sessionUser = isAdmin ? null : getUserFromRequest(req);

  const [saleDoc, settingsDoc, shippingDoc, siteContentDoc, customProducts, overridesDocs, reviews, couponsDocs, journalDocs, myOrdersDocs] =
    await Promise.all([
      db.collection("settings").findOne({ _id: "sale" as never }),
      db.collection("settings").findOne({ _id: "site" as never }),
      db.collection("settings").findOne({ _id: "shipping" as never }),
      db.collection("settings").findOne({ _id: "siteContent" as never }),
      db.collection("custom_products").find({}).sort({ createdAt: -1 }).toArray(),
      db.collection("product_overrides").find({}).toArray(),
      db.collection("reviews").find({}).sort({ createdAt: -1 }).toArray(),
      db.collection("coupons").find({}).sort({ createdAt: -1 }).toArray(),
      db.collection("journal_posts").find({}).sort({ createdAt: -1 }).toArray(),
      sessionUser?.email
        ? db.collection("orders").find({ userEmail: sessionUser.email }).sort({ createdAt: -1 }).toArray()
        : Promise.resolve([]),
    ]);

  const overrides: Record<string, unknown> = {};
  for (const doc of overridesDocs) {
    if (doc.productId) {
      const { _id: _, productId, ...rest } = doc;
      overrides[String(productId)] = rest;
    }
  }

  const basePayload = {
    connected: true,
    sale: saleDoc?.data ?? null,
    shipping: shippingDoc?.data ?? null,
    siteContent: siteContentDoc?.data ?? null,
    heroImage: settingsDoc?.heroImage ?? null,
    pageMedia: settingsDoc?.pageMedia ?? null,
    customProducts: customProducts.map(({ _id: _, ...p }) => p),
    overrides,
    reviews: reviews.map(({ _id: _, ...r }) => r),
    coupons: couponsDocs.map(({ _id: _, ...c }) => c),
    journalPosts: journalDocs.map(({ _id: _, ...j }) => j),
    ...(sessionUser ? { myOrders: myOrdersDocs.map(({ _id: _, ...o }) => o) } : {}),
  };

  if (!isAdmin) {
    return NextResponse.json(basePayload);
  }

  const [orders, contacts, collabs, users, addresses] = await Promise.all([
    db.collection("orders").find({}).sort({ createdAt: -1 }).toArray(),
    db.collection("contacts").find({}).sort({ createdAt: -1 }).toArray(),
    db.collection("collabs").find({}).sort({ createdAt: -1 }).toArray(),
    db.collection("users").find({}, { projection: { passwordHash: 0 } }).toArray(),
    db.collection("addresses").find({}).toArray(),
  ]);

  return NextResponse.json({
    ...basePayload,
    orders: orders.map(({ _id: _, ...o }) => o),
    contacts: contacts.map(({ _id: _, ...c }) => c),
    collabs: collabs.map(({ _id: _, ...col }) => col),
    accounts: users.map(({ _id: _, ...u }) => u),
    addresses: addresses.map(({ _id: _, ...a }) => a),
  });
}

// POST: Perform Atlas mutations
export async function POST(req: NextRequest) {
  const db = await getDb().catch(() => null);
  if (!db) {
    return NextResponse.json({ connected: false, ok: false });
  }

  let body: { action?: string; payload?: Record<string, unknown> } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const { action, payload = {} } = body;
  const adminActions = new Set([
    "update_sale",
    "update_shipping",
    "set_hero_image",
    "set_page_media",
    "set_product_override",
    "add_product",
    "delete_product",
    "restore_product",
    "update_order_status",
    "delete_review",
    "add_coupon",
    "toggle_coupon",
    "delete_coupon",
    "add_journal",
    "delete_journal",
    "update_site_content",
  ]);

  if (action && adminActions.has(action) && !isAdminRequest(req)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  switch (action) {
    case "update_sale": {
      await db
        .collection("settings")
        .updateOne(
          { _id: "sale" as never },
          { $set: { data: payload.sale, updatedAt: new Date() } },
          { upsert: true }
        );
      return NextResponse.json({ ok: true, connected: true });
    }

    case "update_shipping": {
      await db
        .collection("settings")
        .updateOne(
          { _id: "shipping" as never },
          { $set: { data: payload.shipping, updatedAt: new Date() } },
          { upsert: true }
        );
      return NextResponse.json({ ok: true, connected: true });
    }

    case "set_hero_image": {
      await db
        .collection("settings")
        .updateOne(
          { _id: "site" as never },
          { $set: { heroImage: payload.heroImage ?? null, updatedAt: new Date() } },
          { upsert: true }
        );
      return NextResponse.json({ ok: true, connected: true });
    }

    case "set_page_media": {
      await db
        .collection("settings")
        .updateOne(
          { _id: "site" as never },
          { $set: { pageMedia: payload.pageMedia ?? {}, updatedAt: new Date() } },
          { upsert: true }
        );
      return NextResponse.json({ ok: true, connected: true });
    }

    case "set_product_override": {
      const productId = String(payload.productId || "");
      const patch = (payload.patch || {}) as Record<string, unknown>;
      await db
        .collection("product_overrides")
        .updateOne(
          { productId },
          { $set: { productId, ...patch, updatedAt: new Date() } },
          { upsert: true }
        );
      return NextResponse.json({ ok: true, connected: true });
    }

    case "add_product": {
      await db.collection("custom_products").insertOne({
        ...(payload.product as Record<string, unknown>),
        createdAt: new Date(),
      });
      return NextResponse.json({ ok: true, connected: true });
    }

    case "delete_product": {
      const productId = String(payload.productId || "");
      if (productId.startsWith("prod_custom_")) {
        await db.collection("custom_products").deleteOne({ id: productId });
      } else {
        await db
          .collection("product_overrides")
          .updateOne(
            { productId },
            { $set: { productId, deleted: true } },
            { upsert: true }
          );
      }
      return NextResponse.json({ ok: true, connected: true });
    }

    case "restore_product": {
      const productId = String(payload.productId || "");
      await db
        .collection("product_overrides")
        .updateOne(
          { productId },
          { $set: { productId, deleted: false } },
          { upsert: true }
        );
      return NextResponse.json({ ok: true, connected: true });
    }

    case "add_order": {
      await db.collection("orders").insertOne({
        ...(payload.order as Record<string, unknown>),
        createdAt: new Date(),
      });
      return NextResponse.json({ ok: true, connected: true });
    }

    case "update_order_status": {
      await db
        .collection("orders")
        .updateOne(
          { id: String(payload.orderId || "") },
          { $set: { status: String(payload.status || "Confirmed") } }
        );
      return NextResponse.json({ ok: true, connected: true });
    }

    case "add_review": {
      await db.collection("reviews").insertOne({
        ...(payload.review as Record<string, unknown>),
        createdAt: new Date(),
      });
      return NextResponse.json({ ok: true, connected: true });
    }

    case "delete_review": {
      await db.collection("reviews").deleteOne({ id: String(payload.id || "") });
      return NextResponse.json({ ok: true, connected: true });
    }

    case "add_coupon": {
      await db.collection("coupons").insertOne({
        ...(payload.coupon as Record<string, unknown>),
        createdAt: new Date(),
      });
      return NextResponse.json({ ok: true, connected: true });
    }

    case "toggle_coupon": {
      await db
        .collection("coupons")
        .updateOne(
          { id: String(payload.id || "") },
          { $set: { isActive: Boolean(payload.isActive) } }
        );
      return NextResponse.json({ ok: true, connected: true });
    }

    case "delete_coupon": {
      await db.collection("coupons").deleteOne({ id: String(payload.id || "") });
      return NextResponse.json({ ok: true, connected: true });
    }

    case "add_journal": {
      await db.collection("journal_posts").insertOne({
        ...(payload.post as Record<string, unknown>),
        createdAt: new Date(),
      });
      return NextResponse.json({ ok: true, connected: true });
    }

    case "delete_journal": {
      await db.collection("journal_posts").deleteOne({ id: String(payload.id || "") });
      return NextResponse.json({ ok: true, connected: true });
    }

    case "update_site_content": {
      await db
        .collection("settings")
        .updateOne(
          { _id: "siteContent" as never },
          { $set: { data: payload.siteContent, updatedAt: new Date() } },
          { upsert: true }
        );
      return NextResponse.json({ ok: true, connected: true });
    }

    case "add_contact": {
      await db.collection("contacts").insertOne({
        ...(payload.contact as Record<string, unknown>),
        createdAt: new Date(),
      });
      return NextResponse.json({ ok: true, connected: true });
    }

    case "add_collab": {
      await db.collection("collabs").insertOne({
        ...(payload.collab as Record<string, unknown>),
        createdAt: new Date(),
      });
      return NextResponse.json({ ok: true, connected: true });
    }

    case "signup": {
      const email = String(payload.email || "").trim().toLowerCase();
      if (!email) {
        return NextResponse.json({ ok: false, error: "Email required" }, { status: 400 });
      }
      const exists = await db.collection("users").findOne({ email });
      if (exists) {
        await db.collection("users").updateOne(
          { email },
          {
            $set: {
              name: String(payload.name || exists.name || "").trim(),
              phone: String(payload.phone || exists.phone || "").trim(),
              updatedAt: new Date(),
            },
          }
        );
        const { passwordHash: _, _id: __, ...profile } = exists;
        return NextResponse.json({ ok: true, connected: true, user: profile });
      }
      const userDoc = {
        id: String(payload.id || `usr_${Date.now()}`),
        name: String(payload.name || "").trim(),
        email,
        phone: String(payload.phone || "").trim(),
        provider: "email",
        passwordHash: hashPassword(String(payload.password || "")),
        createdAt: new Date(),
      };
      await db.collection("users").insertOne(userDoc);
      const { passwordHash: _, ...profile } = userDoc;
      const res = NextResponse.json({ ok: true, connected: true, user: profile });
      res.cookies.set(
        "turtle_user_session",
        signUserToken({ id: userDoc.id, name: userDoc.name, email: userDoc.email }),
        {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: 7 * 24 * 60 * 60,
        }
      );
      return res;
    }

    case "upsert_user": {
      const email = String(payload.email || "").trim().toLowerCase();
      if (!email) {
        return NextResponse.json({ ok: false, error: "Email required" }, { status: 400 });
      }
      const existing = await db.collection("users").findOne({ email });
      if (existing) {
        const updateFields: Record<string, unknown> = {
          name: String(payload.name || existing.name || "").trim(),
          updatedAt: new Date(),
        };
        if (payload.phone) updateFields.phone = String(payload.phone).trim();
        await db.collection("users").updateOne({ email }, { $set: updateFields });
      } else {
        await db.collection("users").insertOne({
          id: String(payload.id || `usr_${Date.now()}`),
          name: String(payload.name || "").trim(),
          email,
          phone: String(payload.phone || "").trim(),
          provider: String(payload.provider || "google"),
          createdAt: new Date(),
        });
      }
      return NextResponse.json({ ok: true, connected: true });
    }

    case "update_profile": {
      const email = String(payload.email || "").trim().toLowerCase();
      if (!email) {
        return NextResponse.json({ ok: false, error: "Email required" }, { status: 400 });
      }
      await db.collection("users").updateOne(
        { email },
        {
          $set: {
            name: String(payload.name || "").trim(),
            phone: String(payload.phone || "").trim(),
            updatedAt: new Date(),
          },
        }
      );
      return NextResponse.json({ ok: true, connected: true });
    }

    case "login": {
      const email = String(payload.email || "").trim().toLowerCase();
      const userDoc = await db.collection("users").findOne({ email });
      if (!userDoc || !verifyPassword(String(payload.password || ""), String(userDoc.passwordHash || ""))) {
        return NextResponse.json(
          { ok: false, error: "Invalid email or password." },
          { status: 401 }
        );
      }
      const { passwordHash: _, _id: __, ...profile } = userDoc;
      const res = NextResponse.json({ ok: true, connected: true, user: profile });
      res.cookies.set(
        "turtle_user_session",
        signUserToken({
          id: String(userDoc.id || ""),
          name: String(userDoc.name || ""),
          email,
        }),
        {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: 7 * 24 * 60 * 60,
        }
      );
      return res;
    }

    default:
      return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
  }
}
