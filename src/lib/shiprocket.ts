import type { OrderStatus, UserOrder } from "@/lib/store";

const SHIPROCKET_BASE = "https://apiv2.shiprocket.in/v1/external";

let cachedToken: { token: string; expiresAt: number } | null = null;

export function isShiprocketConfigured(): boolean {
  return Boolean(process.env.SHIPROCKET_EMAIL && process.env.SHIPROCKET_PASSWORD);
}

export async function getShiprocketToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token;
  }

  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;
  if (!email || !password) {
    throw new Error(
      "Shiprocket credentials missing. Add SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD to .env.local."
    );
  }

  const res = await fetch(`${SHIPROCKET_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok || !data.token) {
    throw new Error(data.message || "Shiprocket authentication failed.");
  }

  cachedToken = {
    token: String(data.token),
    expiresAt: Date.now() + 9 * 24 * 60 * 60 * 1000, // 9 days
  };
  return cachedToken.token;
}

export function mapShiprocketStatus(srStatus: string): OrderStatus {
  const s = srStatus.toUpperCase();
  if (s.includes("DELIVERED")) return "Delivered";
  if (s.includes("CANCEL") || s.includes("RTO")) return "Cancelled";
  if (
    s.includes("SHIPPED") ||
    s.includes("IN TRANSIT") ||
    s.includes("OUT FOR DELIVERY") ||
    s.includes("PICKED UP") ||
    s.includes("DISPATCH")
  ) {
    return "Shipped";
  }
  if (s.includes("AWB") || s.includes("MANIFEST") || s.includes("READY")) {
    return "Packed";
  }
  return "Confirmed";
}

export async function createShiprocketOrder(order: UserOrder) {
  const token = await getShiprocketToken();
  const fullName = (order.customerName || "Turtle Customer").trim();
  const [firstName, ...rest] = fullName.split(/\s+/);
  const lastName = rest.join(" ") || ".";

  const orderItems =
    order.items && order.items.length > 0
      ? order.items.map((item, idx) => ({
          name: `${item.name} (${item.size})`,
          sku: `TRT-${idx + 1}-${item.size.replace(/\s+/g, "")}`,
          units: item.quantity || 1,
          selling_price: Math.max(1, Math.round(item.price / 100)),
        }))
      : [
          {
            name: "Turtle Skincare Order",
            sku: "TRT-ORDER",
            units: order.itemsCount || 1,
            selling_price: Math.max(1, Math.round(order.total / 100)),
          },
        ];

  const payload = {
    order_id: order.id.replace("#", ""),
    order_date: new Date().toISOString().slice(0, 16).replace("T", " "),
    pickup_location: process.env.SHIPROCKET_PICKUP_LOCATION || "Primary",
    billing_customer_name: firstName,
    billing_last_name: lastName,
    billing_address: order.address || "Address not specified",
    billing_city: order.city || "New Delhi",
    billing_pincode: order.pincode || "110001",
    billing_state: order.state || "Delhi",
    billing_country: "India",
    billing_email: order.userEmail || "orders@turtleskincare.in",
    billing_phone: (order.phone || "9999999999").replace(/\D/g, "").slice(-10) || "9999999999",
    shipping_is_billing: true,
    order_items: orderItems,
    payment_method: order.paymentMethod === "cod" ? "COD" : "Prepaid",
    sub_total: Math.max(1, Math.round(order.total / 100)),
    length: 15,
    breadth: 12,
    height: 8,
    weight: 0.3,
  };

  const res = await fetch(`${SHIPROCKET_BASE}/orders/create/adhoc`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok || !data.order_id) {
    throw new Error(data.message || "Failed to create Shiprocket order.");
  }

  return {
    shiprocketOrderId: data.order_id as number,
    shiprocketShipmentId: data.shipment_id as number,
    awbCode: data.awb_code ? String(data.awb_code) : undefined,
    courierName: data.courier_name ? String(data.courier_name) : undefined,
    trackingUrl: data.awb_code
      ? `https://shiprocket.co/tracking/${data.awb_code}`
      : undefined,
  };
}

export async function trackShiprocketShipment(params: {
  shipmentId?: number | string;
  awbCode?: string;
}) {
  const token = await getShiprocketToken();
  const endpoint = params.awbCode
    ? `${SHIPROCKET_BASE}/courier/track/awb/${encodeURIComponent(params.awbCode)}`
    : `${SHIPROCKET_BASE}/courier/track/shipment/${encodeURIComponent(String(params.shipmentId || ""))}`;

  const res = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  const td = data?.tracking_data;
  const shipmentTrack = Array.isArray(td?.shipment_track) ? td.shipment_track[0] : null;
  const rawStatus = String(
    shipmentTrack?.current_status || td?.track_status || "Confirmed"
  );

  return {
    rawStatus,
    mappedStatus: mapShiprocketStatus(rawStatus),
    awbCode: shipmentTrack?.awb_code ? String(shipmentTrack.awb_code) : params.awbCode,
    courierName: shipmentTrack?.courier_name ? String(shipmentTrack.courier_name) : undefined,
    trackingUrl:
      td?.track_url ||
      (shipmentTrack?.awb_code ? `https://shiprocket.co/tracking/${shipmentTrack.awb_code}` : undefined),
  };
}
