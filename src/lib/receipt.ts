import {
  formatBDT,
  formatDate,
  formatDateTime,
  shortOrderId,
} from "@/lib/format";
import type { Order } from "@/lib/types/user";

export type ReceiptBuyer = {
  name?: string | null;
  email?: string | null;
};

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function titleCase(value: string): string {
  return value
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function buildReceiptHtml(order: Order, buyer?: ReceiptBuyer): string {
  const orderCode = shortOrderId(order.id, order.orderNumber);
  const quantity = Math.max(1, Number(order.quantity) || 1);
  const unitPrice = Number(order.unitPrice ?? order.listing.price) || 0;
  const subtotal = Number(order.subtotal ?? unitPrice * quantity) || 0;
  const shipping = Number(order.shippingFee ?? 0) || 0;
  const discount = Number(order.discount ?? 0) || 0;
  const sellerName = order.seller?.businessName || order.seller?.name || "Bechedaw seller";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Bechedaw.com receipt ${escapeHtml(orderCode)}</title>
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    color: #0a1433;
    background: #ffffff;
    font-size: 12px;
    line-height: 1.55;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .sheet { max-width: 720px; margin: 0 auto; padding: 28px 32px 36px; }
  .top { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; padding-bottom: 18px; border-bottom: 2px solid #1d4ef5; }
  .brand { font-size: 22px; font-weight: 700; letter-spacing: -0.03em; }
  .brand span { color: #1d4ef5; }
  .brand-sub { margin-top: 2px; font-size: 9px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: #64748b; }
  .doc-title { text-align: right; }
  .doc-title h1 { margin: 0; font-size: 16px; font-weight: 700; letter-spacing: -0.02em; }
  .doc-title p { margin: 2px 0 0; color: #64748b; font-size: 11px; }
  .badge { display: inline-block; margin-top: 6px; padding: 3px 9px; border-radius: 999px; background: #ecfdf5; color: #047857; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; border: 1px solid #a7f3d0; }
  .meta { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-top: 20px; }
  .meta-box { padding: 10px 12px; border: 1px solid #e2e8f0; border-radius: 10px; background: #f8fafc; }
  .label { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: #64748b; }
  .value { margin-top: 3px; font-size: 12px; font-weight: 600; color: #0a1433; word-break: break-word; }
  .sub { margin-top: 1px; font-size: 10.5px; color: #64748b; }
  .section { margin-top: 22px; }
  .section-title { margin: 0 0 8px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em; color: #64748b; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; padding: 8px 10px; background: #eff4ff; color: #1539d6; font-size: 9.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; border-bottom: 1px solid #dde7ff; }
  th.num, td.num { text-align: right; white-space: nowrap; }
  td { padding: 10px; border-bottom: 1px solid #eef2f7; vertical-align: top; }
  .item-title { font-weight: 600; color: #0a1433; }
  .item-sub { margin-top: 2px; font-size: 10.5px; color: #64748b; }
  .totals { margin-top: 12px; margin-left: auto; width: 280px; }
  .total-row { display: flex; justify-content: space-between; gap: 16px; padding: 4px 0; color: #475569; }
  .total-row.grand { margin-top: 6px; padding-top: 10px; border-top: 2px solid #0a1433; color: #0a1433; font-size: 15px; font-weight: 700; }
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 22px; }
  .card { padding: 12px 14px; border: 1px solid #e2e8f0; border-radius: 10px; }
  .card p { margin: 3px 0 0; }
  .foot { margin-top: 26px; padding-top: 14px; border-top: 1px solid #e2e8f0; text-align: center; color: #64748b; font-size: 10.5px; }
  .foot strong { color: #0a1433; }
  @media print {
    @page { margin: 14mm; }
    .sheet { max-width: none; padding: 0; }
  }
</style>
</head>
<body>
  <div class="sheet">
    <div class="top">
      <div>
        <div class="brand">Bechedaw<span>.com</span></div>
        <div class="brand-sub">Community buy &amp; sell marketplace</div>
      </div>
      <div class="doc-title">
        <h1>Payment receipt</h1>
        <p>Receipt ${escapeHtml(orderCode)}</p>
        <span class="badge">${escapeHtml(titleCase(order.paymentStatus))}</span>
      </div>
    </div>

    <div class="meta">
      <div class="meta-box">
        <div class="label">Order</div>
        <div class="value">${escapeHtml(orderCode)}</div>
        <div class="sub">Placed ${escapeHtml(formatDate(order.createdAt))}</div>
      </div>
      <div class="meta-box">
        <div class="label">Payment</div>
        <div class="value">${escapeHtml(order.paymentMethod || "Not specified")}</div>
        <div class="sub">Status: ${escapeHtml(titleCase(order.paymentStatus))}</div>
      </div>
      <div class="meta-box">
        <div class="label">Order status</div>
        <div class="value">${escapeHtml(titleCase(order.orderStatus))}</div>
        <div class="sub">${order.deliveredAt ? `Delivered ${escapeHtml(formatDate(order.deliveredAt))}` : `Updated ${escapeHtml(formatDateTime(order.updatedAt ?? order.createdAt))}`}</div>
      </div>
    </div>

    <div class="section">
      <p class="section-title">Items purchased</p>
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th class="num">Qty</th>
            <th class="num">Unit price</th>
            <th class="num">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <div class="item-title">${escapeHtml(order.listing.title)}</div>
              <div class="item-sub">${[order.listing.category, order.listing.condition].filter(Boolean).map(escapeHtml).join(" · ") || "Listing"}</div>
            </td>
            <td class="num">${quantity}</td>
            <td class="num">${escapeHtml(formatBDT(unitPrice))}</td>
            <td class="num">${escapeHtml(formatBDT(subtotal))}</td>
          </tr>
        </tbody>
      </table>
      <div class="totals">
        <div class="total-row"><span>Subtotal</span><span>${escapeHtml(formatBDT(subtotal))}</span></div>
        <div class="total-row"><span>Shipping</span><span>${shipping > 0 ? escapeHtml(formatBDT(shipping)) : "Free"}</span></div>
        ${discount > 0 ? `<div class="total-row"><span>Discount</span><span>− ${escapeHtml(formatBDT(discount))}</span></div>` : ""}
        <div class="total-row grand"><span>Total paid</span><span>${escapeHtml(formatBDT(order.amount))}</span></div>
      </div>
    </div>

    <div class="cols">
      <div class="card">
        <div class="label">Sold by</div>
        <p><strong>${escapeHtml(sellerName)}</strong></p>
        ${order.seller?.name && order.seller.name !== sellerName ? `<p>${escapeHtml(order.seller.name)}</p>` : ""}
        ${order.seller?.email ? `<p>${escapeHtml(order.seller.email)}</p>` : ""}
        ${order.seller?.phone ? `<p>${escapeHtml(order.seller.phone)}</p>` : ""}
      </div>
      <div class="card">
        <div class="label">Deliver to</div>
        <p><strong>${escapeHtml(buyer?.name || "Bechedaw buyer")}</strong></p>
        ${buyer?.email ? `<p>${escapeHtml(buyer.email)}</p>` : ""}
        ${order.deliveryAddress ? `<p>${escapeHtml(order.deliveryAddress)}</p>` : ""}
      </div>
    </div>

    <div class="foot">
      <p>Thank you for shopping with <strong>Bechedaw.com</strong>. This receipt is generated for your records.</p>
      <p>Questions about this order? Reply to your order confirmation or contact support@bechedaw.com.</p>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Opens the browser print dialog with a clean receipt layout for the order.
 * Users can print it or choose "Save as PDF" — no server-side PDF is needed.
 */
export function printOrderReceipt(order: Order, buyer?: ReceiptBuyer): void {
  if (typeof window === "undefined") return;

  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.setAttribute("tabindex", "-1");
  iframe.title = "Receipt print frame";
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.style.visibility = "hidden";

  document.body.appendChild(iframe);

  const cleanup = () => {
    window.setTimeout(() => iframe.remove(), 300);
  };

  try {
    const printWindow = iframe.contentWindow;
    const printDocument = printWindow?.document;
    if (!printWindow || !printDocument) {
      throw new Error("Print preview is unavailable in this browser.");
    }

    printDocument.open();
    printDocument.write(buildReceiptHtml(order, buyer));
    printDocument.close();

    let printed = false;
    const triggerPrint = () => {
      if (printed) return;
      printed = true;
      try {
        printWindow.focus();
        printWindow.print();
      } finally {
        printWindow.addEventListener("afterprint", cleanup, { once: true });
        window.setTimeout(cleanup, 60_000);
      }
    };

    if (printDocument.readyState === "complete") {
      window.setTimeout(triggerPrint, 120);
    } else {
      iframe.addEventListener("load", () => window.setTimeout(triggerPrint, 120), {
        once: true,
      });
      window.setTimeout(triggerPrint, 600);
    }
  } catch (error) {
    iframe.remove();
    throw error;
  }
}
