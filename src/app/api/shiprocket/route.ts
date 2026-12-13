import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  isShiprocketConfigured,
  createShiprocketOrder,
  trackShiprocketShipment,
  mapShiprocketStatus,
} from "@/lib/shiprocket";
import type { UserOrder } from "@/lib/store";

export async function GET() {
  return NextResponse.json({
    configured: isShiprocketConfigured(),
    pickupLocation: process.env.SHIPROCKET_PICKUP_LOCATION || "Primary",
  });
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const db = await getDb().catch(() => null);
  if (!db) {
    return NextResponse.json({ ok: false, error: "Database unavailable" }, { status: 500 });
  }

  // 1. Shiprocket Webhook handler (x-api-key header verified if SHIPROCKET_WEBHOOK_TOKEN is set)
  if (!body.action && body.order_id && body.current_status) {
    const expectedToken = process.env.SHIPROCKET_WEBHOOK_TOKEN;
    if (expectedToken && req.headers.get("x-api-key") !== expectedToken) {
      return NextResponse.json({ ok: false, error: "Invalid webhook token" }, { status: 401 });
    }
    const cleanId = String(body.order_id).replace(/^#/, "");
    const mappedStatus = mapShiprocketStatus(String(body.current_status));
    const awb = body.awb ? String(body.awb) : undefined;
    const courier = body.courier_name ? String(body.courier_name) : undefined;

    await db.collection("orders").updateOne(
      { id: `#${cleanId}` },
      {
        $set: {
          status: mappedStatus,
          ...(awb ? { awbCode: awb, trackingUrl: `https://shiprocket.co/tracking/${awb}` } : {}),
          ...(courier ? { courierName: courier } : {}),
          updatedAt: new Date(),
        },
      }
    );
    return NextResponse.json({ ok: true });
  }

  // 2. Admin-triggered Shiprocket actions
  if (!isAdminRequest(req)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const action = String(body.action || "");
  const orderId = String(body.orderId || "");
  const orderDoc = (await db.collection("orders").findOne({ id: orderId })) as unknown as UserOrder | null;
  if (!orderDoc) {
    return NextResponse.json({ ok: false, error: "Order not found in Atlas" }, { status: 404 });
  }

  try {
    if (action === "push_order") {
      const sr = await createShiprocketOrder(orderDoc);
      const patch = {
        ...sr,
        status: sr.awbCode ? "Packed" : orderDoc.status,
      };
      await db.collection("orders").updateOne({ id: orderId }, { $set: patch });
      return NextResponse.json({ ok: true, patch });
    }

    if (action === "sync_tracking") {
      if (!orderDoc.shiprocketShipmentId && !orderDoc.awbCode) {
        return NextResponse.json(
          { ok: false, error: "Push order to Shiprocket first." },
          { status: 400 }
        );
      }
      const track = await trackShiprocketShipment({
        shipmentId: orderDoc.shiprocketShipmentId,
        awbCode: orderDoc.awbCode,
      });
      const patch = {
        status: track.mappedStatus,
        ...(track.awbCode ? { awbCode: track.awbCode } : {}),
        ...(track.courierName ? { courierName: track.courierName } : {}),
        ...(track.trackingUrl ? { trackingUrl: track.trackingUrl } : {}),
      };
      await db.collection("orders").updateOne({ id: orderId }, { $set: patch });
      return NextResponse.json({ ok: true, patch, rawStatus: track.rawStatus });
    }

    return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Shiprocket API error" },
      { status: 400 }
    );
  }
}
