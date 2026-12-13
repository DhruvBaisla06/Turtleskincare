import type { UserOrder } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

export function getOrderBillingId(order: UserOrder): string {
  if (order.billingId) return order.billingId;
  const cleanNum = order.id.replace(/[^0-9A-Za-z]/g, "");
  return `INV-${cleanNum}`;
}

export function downloadOrderInvoice(order: UserOrder) {
  if (typeof window === "undefined") return;
  const billingId = getOrderBillingId(order);
  const items = order.items || [];
  const computedSubtotal =
    order.subtotal ??
    items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = order.discountAmount ?? 0;
  const shipping = order.shippingFee ?? 0;

  const rowsHtml =
    items.length > 0
      ? items
          .map(
            (item, idx) => `
          <tr>
            <td>${idx + 1}</td>
            <td><strong>${item.name}</strong><br/><span style="color:#762A40;font-size:12px;">Size: ${item.size}</span></td>
            <td style="text-align:center;">${item.quantity}</td>
            <td style="text-align:right;">${formatPrice(item.price)}</td>
            <td style="text-align:right;"><strong>${formatPrice(item.price * item.quantity)}</strong></td>
          </tr>`
          )
          .join("")
      : `<tr><td>1</td><td>Turtle Skincare Order (${order.itemsCount} item${order.itemsCount > 1 ? "s" : ""})</td><td style="text-align:center;">${order.itemsCount}</td><td style="text-align:right;">${formatPrice(order.total)}</td><td style="text-align:right;"><strong>${formatPrice(order.total)}</strong></td></tr>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Invoice ${billingId} — Turtle Skincare</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: "Segoe UI", Arial, sans-serif; background: #FCF7EC; color: #541628; margin: 0; padding: 32px; }
    .invoice { max-width: 760px; margin: 0 auto; background: #FFFFFF; border: 1px solid rgba(84,22,40,0.16); border-radius: 18px; padding: 36px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #EED7A1; padding-bottom: 20px; margin-bottom: 24px; }
    .brand { font-size: 26px; font-weight: 700; color: #541628; letter-spacing: -0.02em; }
    .sub { font-size: 12px; color: #945365; margin-top: 4px; }
    .meta { text-align: right; font-size: 13px; line-height: 1.6; }
    .badge { display: inline-block; background: #EED7A1; color: #541628; font-weight: 600; font-size: 11px; padding: 3px 10px; border-radius: 999px; text-transform: uppercase; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; font-size: 13px; line-height: 1.6; }
    .box { background: #FCF7EC; border: 1px solid rgba(84,22,40,0.12); border-radius: 12px; padding: 14px 16px; }
    .box h4 { margin: 0 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.12em; color: #B87D0B; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
    th { text-align: left; background: #F6E9CB; color: #541628; padding: 10px 12px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; }
    td { padding: 12px; border-bottom: 1px solid rgba(84,22,40,0.1); vertical-align: top; }
    .totals { max-width: 280px; margin-left: auto; font-size: 13px; }
    .totals-row { display: flex; justify-content: space-between; padding: 5px 0; }
    .totals-grand { border-top: 2px solid #541628; margin-top: 8px; padding-top: 10px; font-size: 16px; font-weight: 700; }
    .footer { margin-top: 28px; padding-top: 16px; border-top: 1px dashed rgba(84,22,40,0.2); display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #945365; }
    .print-btn { background: #541628; color: #FCF7EC; border: none; padding: 10px 20px; border-radius: 999px; font-size: 12px; font-weight: 600; cursor: pointer; }
    @media print {
      body { background: #fff; padding: 0; }
      .invoice { border: none; padding: 16px; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="invoice">
    <div class="header">
      <div>
        <div class="brand">Turtle Skincare</div>
        <div class="sub">Tax / Order Invoice · Made in India</div>
      </div>
      <div class="meta">
        <div><strong>Billing ID:</strong> ${billingId}</div>
        <div><strong>Order ID:</strong> ${order.id}</div>
        <div><strong>Date:</strong> ${order.date}</div>
        <div><span class="badge">${order.status}</span></div>
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <h4>Billed To</h4>
        <div><strong>${order.customerName || "Valued Customer"}</strong></div>
        <div>${order.userEmail || ""}</div>
        ${order.phone ? `<div>Phone: ${order.phone}</div>` : ""}
        ${order.address ? `<div>${order.address}, ${order.city || ""}, ${order.state || ""} - ${order.pincode || ""}</div>` : ""}
      </div>
      <div class="box">
        <h4>Payment &amp; Shipping</h4>
        <div>Payment Method: <strong>${order.paymentMethod === "cod" ? "Cash on Delivery (COD)" : "Paid Online"}</strong></div>
        ${order.courierName ? `<div>Courier: <strong>${order.courierName}</strong></div>` : ""}
        ${order.awbCode ? `<div>AWB Tracking: <strong>${order.awbCode}</strong></div>` : ""}
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Product</th>
          <th style="text-align:center;">Qty</th>
          <th style="text-align:right;">Price</th>
          <th style="text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <div class="totals">
      <div class="totals-row"><span>Subtotal</span><span>${formatPrice(computedSubtotal || order.total)}</span></div>
      ${discount > 0 ? `<div class="totals-row" style="color:#15803d;"><span>Discount ${order.couponCode ? `(${order.couponCode})` : ""}</span><span>-${formatPrice(discount)}</span></div>` : ""}
      <div class="totals-row"><span>Delivery Charge</span><span>${shipping === 0 ? "FREE" : formatPrice(shipping)}</span></div>
      <div class="totals-row totals-grand"><span>Grand Total</span><span>${formatPrice(order.total)}</span></div>
    </div>

    <div class="footer">
      <span>Thank you for choosing Turtle Skincare!</span>
      <button class="print-btn no-print" onclick="window.print()">Print / Save PDF</button>
    </div>
  </div>
</body>
</html>`;

  const win = window.open("", "_blank", "width=840,height=900");
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
  } else {
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${billingId}-Turtle-Skincare-Invoice.html`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
