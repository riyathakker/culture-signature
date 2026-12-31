import { formatInr, escapeHtml } from "@/utils/helper";
import { ADMIN_EMAIL, DAMAGE_REPORT_WINDOW_HOURS, EMAIL_FROM, EMAIL_FROM_CONTACT, INSTAGRAM_URL, SERVICE_TIMEOUT_MS, SITE_URL, SUPPORT_EMAIL } from "@/constants/constants";
import { withTimeout } from "@/lib/circuitBreaker";
import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;

const resend = apiKey ? new Resend(apiKey) : null;

type Attachment = { filename: string; content: Buffer };

type SendArgs = {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
  attachments?: Attachment[];
};

// Returns true only if the email was actually accepted by the provider.
async function send({ to, subject, html, from = EMAIL_FROM, attachments }: SendArgs): Promise<boolean> {
  if (!resend) {
    console.warn(`[email] RESEND_API_KEY not set - skipping email "${subject}"`);
    return false;
  }
  // Customer replies go to the shop inbox, not to no-reply.
  const replyTo = to === ADMIN_EMAIL ? undefined : SUPPORT_EMAIL;
  try {
    const { error } = await withTimeout(
      resend.emails.send({ from, to, subject, html, replyTo, attachments }), SERVICE_TIMEOUT_MS, "Email"
    );
    if (error) {
      console.error(`[email] send failed "${subject}":`, JSON.stringify(error));
      return false;
    }
    return true;
  } catch (e) {
    console.error(`[email] send threw "${subject}":`, e);
    return false;
  }
}

// Site colours, flattened because email clients ignore transparency.
const C = {
  page: "#E6D5D1", // hero background
  card: "#FAF9F6",
  panel: "#FAF3F1", // soft tint for boxes and the footer
  line: "#EBDDD9",
  brand: "#95473D", // primary
  brandSoft: "#C99A93",
  text: "#2A2323",
  muted: "#8A7471",
};
// Same fonts as the site; Gmail and Outlook use the fallback.
const SERIF = "'Playfair Display',Georgia,'Times New Roman',serif";
const SANS = "Geist,'Helvetica Neue',Helvetica,Arial,sans-serif";
const MONO = "'Geist Mono','Courier New',monospace";
const FONT_CSS = `<style>@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500&family=Geist:wght@400;600;700&family=Geist+Mono:wght@600;700&display=swap');</style>`;

function layout(title: string, body: string, eyebrow?: string) {
  const help = SUPPORT_EMAIL
    ? `Need help? Reply to this email or write to <a href="mailto:${SUPPORT_EMAIL}" style="color:${C.brand};">${SUPPORT_EMAIL}</a><br/>`
    : "";
  const siteLabel = SITE_URL.replace(/^https?:\/\/(www\.)?/, "");
  return `${FONT_CSS}
  <div style="margin:0;padding:32px 12px;background:${C.page};font-family:${SANS};color:${C.text};">
    <div style="max-width:600px;margin:0 auto;background:${C.card};border:1px solid ${C.line};border-radius:18px;overflow:hidden;">
      <div style="padding:30px 32px 22px;text-align:center;border-bottom:1px solid ${C.line};">
        <div style="font-family:${SERIF};font-size:26px;letter-spacing:4px;text-transform:uppercase;color:${C.brand};">Culture Signature</div>
        <div style="margin-top:6px;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${C.brandSoft};">Est. 2013 · Handcrafted in India</div>
      </div>
      <div style="padding:36px 32px 32px;">
        ${eyebrow ? `<div style="margin-bottom:10px;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${C.brand};">${eyebrow}</div>` : ""}
        <h2 style="margin:0 0 20px;font-family:${SERIF};font-size:26px;font-weight:normal;color:${C.text};">${title}</h2>
        ${body}
      </div>
      <div style="padding:22px 32px;text-align:center;background:${C.panel};border-top:1px solid ${C.line};font-size:13px;line-height:1.8;color:${C.muted};">
        ${help}<a href="${SITE_URL}" style="color:${C.muted};">${siteLabel}</a> · <a href="${INSTAGRAM_URL}" style="color:${C.muted};">Instagram</a><br/>
        <span style="font-size:12px;">© Culture Signature by Jalpa Thakkar. All rights reserved.</span>
      </div>
    </div>
  </div>`;
}

const p = (html: string) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:${C.text};">${html}</p>`;
const note = (html: string) => `<p style="margin:16px 0 0;font-size:13px;line-height:1.7;color:${C.muted};">${html}</p>`;
const greet = (name?: string | null) => p(`Hi ${escapeHtml(name?.trim().split(/\s+/)[0] || "there")},`);

function button(href: string, label: string) {
  return `<div style="text-align:center;margin:28px 0 8px;">
    <a href="${escapeHtml(href)}" style="display:inline-block;padding:18px 40px;background:${C.brand};color:#ffffff;text-decoration:none;border-radius:8px;font-size:12px;font-weight:bold;letter-spacing:0.2em;text-transform:uppercase;">${label}</a>
  </div>`;
}

/** Soft rounded box used for codes, order summaries and product cards. */
const panel = (inner: string, extra = "") =>
  `<div style="margin:22px 0;padding:22px;background:${C.panel};border:1px solid ${C.line};border-radius:14px;${extra}">${inner}</div>`;

function kvRow(label: string, value: string, opts: { bold?: boolean; accent?: boolean } = {}) {
  return `<tr>
    <td style="padding:8px 0;font-size:14px;color:${C.muted};">${label}</td>
    <td style="padding:8px 0;font-size:${opts.bold ? 16 : 14}px;text-align:right;${opts.bold || opts.accent ? "font-weight:bold;" : ""}color:${opts.accent ? C.brand : C.text};">${value}</td>
  </tr>`;
}

// ── Account emails ──────────────────────────────────────────────────────────

export async function sendOtpEmail(to: string, code: string) {
  const digits = escapeHtml(code);
  const body = `
    ${p("Welcome to Culture Signature. Use the code below to finish creating your account.")}
    <div style="margin:26px 0;text-align:center;">
      <span style="display:inline-block;padding:18px 34px;background:${C.panel};border:1px dashed ${C.brand};border-radius:16px;font-family:${MONO};font-size:34px;font-weight:bold;letter-spacing:12px;padding-right:22px;color:${C.brand};">${digits}</span>
    </div>
    ${p("This code expires in <strong>10 minutes</strong>.")}
    ${note("If you didn't sign up, you can safely ignore this email.")}`;
  return send({ to, subject: "Your Culture Signature verification code", html: layout("Verify your email", body) });
}

/** Forgot password → one-time reset link. */
export async function sendPasswordResetEmail(to: string, resetUrl: string, name?: string | null) {
  const url = escapeHtml(resetUrl);
  const body = `
    ${greet(name)}
    ${p("We received a request to reset your password. This link works once and expires in <strong>30 minutes</strong>.")}
    ${button(resetUrl, "Reset password")}
    ${note(`Or paste this link into your browser:<br/><span style="word-break:break-all;color:${C.brand};">${url}</span>`)}
    ${note("If you didn't ask for this, you can ignore this email - your password won't change.")}`;
  return send({ to, subject: "Reset your Culture Signature password", html: layout("Reset your password", body) });
}

// ── Orders ──────────────────────────────────────────────────────────────────

type OrderItemLike = {
  quantity: number;
  price: number;
  color?: string | null;
  product?: { name?: string | null; images?: string[] | null } | null;
};

type OrderLike = {
  id: string;
  totalPrice: number;
  discountAmount?: number | null;
  status: string;
  createdAt?: Date | null;
  customerName?: string | null;
  street?: string | null;
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
  country?: string | null;
  phone?: string | null;
  paidAt?: Date | null;
  shippedAt?: Date | null;
  deliveredAt?: Date | null;
  items?: OrderItemLike[];
};

const shortId = (id: string) => `#${id.slice(-8).toUpperCase()}`; // same short form the account pages show
const ordersUrl = `${SITE_URL}/account/orders`;
const longDate = (d: Date) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function itemRows(items: OrderItemLike[] = []) {
  return items
    .map((i) => {
      const name = escapeHtml(i.product?.name || "Item");
      const img = i.product?.images?.[0];
      const thumb = img
        ? `<img src="${escapeHtml(img)}" alt="" width="64" height="64" style="display:block;width:64px;height:64px;object-fit:cover;border-radius:10px;" />`
        : `<div style="width:64px;height:64px;border-radius:10px;background:${C.line};"></div>`;
      return `<tr>
        <td style="padding:10px 14px 10px 0;width:64px;">${thumb}</td>
        <td style="padding:10px 0;font-size:14px;">
          <div style="font-weight:bold;color:${C.text};">${name}</div>
          <div style="margin-top:3px;font-size:13px;color:${C.muted};">Qty: ${i.quantity}${i.color ? ` · ${escapeHtml(i.color)}` : ""}</div>
        </td>
        <td style="padding:10px 0;font-size:14px;text-align:right;white-space:nowrap;color:${C.text};">${formatInr(i.price * i.quantity)}</td>
      </tr>`;
    })
    .join("");
}

const itemsPanel = (o: OrderLike) => panel(`<table role="presentation" style="width:100%;border-collapse:collapse;">${itemRows(o.items)}</table>`);

function orderCard(o: OrderLike) {
  const subtotal = (o.items ?? []).reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discount = o.discountAmount || 0;
  const shipping = Math.max(0, o.totalPrice - (subtotal - discount));
  const heading = [shortId(o.id), o.createdAt ? longDate(o.createdAt) : ""].filter(Boolean).join(" · ");
  return panel(`
    <div style="margin-bottom:14px;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${C.muted};">Order ${heading}</div>
    <table role="presentation" style="width:100%;border-collapse:collapse;border-bottom:1px solid ${C.line};">${itemRows(o.items)}</table>
    <table role="presentation" style="width:100%;border-collapse:collapse;margin-top:6px;">
      ${kvRow("Subtotal", formatInr(subtotal))}
      ${kvRow("Shipping", shipping ? formatInr(shipping) : "Free")}
      ${discount ? kvRow("Discount", `−${formatInr(discount)}`) : ""}
      ${kvRow("Total", formatInr(o.totalPrice), { bold: true, accent: true })}
    </table>`);
}

function shippingBlock(o: OrderLike) {
  const lines = [o.customerName, o.street, [o.city, o.state, o.zipCode].filter(Boolean).join(", "), o.country, o.phone && `Phone: ${o.phone}`]
    .filter(Boolean)
    .map((l) => escapeHtml(String(l)));
  if (!lines.length) return "";
  return `
    <div style="margin-top:8px;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${C.muted};">Shipping to</div>
    <p style="margin:8px 0 0;font-size:14px;line-height:1.7;color:${C.text};">${lines.join("<br/>")}</p>`;
}

export async function sendOrderConfirmation(order: OrderLike, customerEmail?: string | null) {
  if (!customerEmail) return;
  const body = `
    ${greet(order.customerName)}
    ${p("We've received your order and we're getting it ready for you. We'll let you know as soon as it ships.")}
    ${orderCard(order)}
    ${shippingBlock(order)}
    ${button(ordersUrl, "View your order")}`;
  await send({
    to: customerEmail,
    subject: "Your Culture Signature order is confirmed",
    html: layout("Thank you for your order", body),
  });
}

/** Asks the shop to refund and tells the customer. */
export async function sendSoldOutRefund(order: OrderLike & { paymentId?: string | null }, customerEmail?: string | null) {
  const amount = formatInr(order.totalPrice);
  await send({
    to: ADMIN_EMAIL,
    subject: `Refund needed: ${amount} for order ${shortId(order.id)}`,
    html: layout("Please refund this order", `
      ${p(`This piece sold out just before the payment arrived, so the order was cancelled. Please refund <strong>${amount}</strong> in Razorpay.`)}
      ${panel(`<table role="presentation" style="width:100%;border-collapse:collapse;">${kvRow("Payment ID", escapeHtml(order.paymentId ?? ""), { accent: true })}</table>`)}
      ${orderCard(order)}
      ${shippingBlock(order)}`),
  });
  if (!customerEmail) return;
  await send({
    to: customerEmail,
    subject: "Your piece sold out, and we'll refund you",
    html: layout("We're so sorry", `
      ${greet(order.customerName)}
      ${p(`Someone else bought this piece just before your payment reached us, so we can't send your order. We'll refund your full payment of <strong>${amount}</strong>.`)}
      ${orderCard(order)}`),
  });
}

const TIMELINE = ["Ordered", "Paid", "Shipped", "Delivered"];
const STATUS_STEP: Record<string, number> = { PENDING: 0, PAID: 1, SHIPPED: 2, DELIVERED: 3 };
const STATUS_NOTE: Record<string, string> = {
  PENDING: "We've received your order and will confirm payment shortly.",
  PAID: "Payment received - we're preparing your order.",
  SHIPPED: "Your parcel is on its way to you.",
  CANCELLED: "If you didn't ask for this, or have already paid, please get in touch and we'll sort it out.",
};

/** Progress line up to the current step. */
function timeline(step: number) {
  const seg = (filled: boolean | null) =>
    filled === null
      ? `<td style="width:50%;"></td>`
      : `<td style="width:50%;vertical-align:middle;"><div style="height:2px;background:${filled ? C.brand : C.line};font-size:0;line-height:0;">&nbsp;</div></td>`;
  const last = TIMELINE.length - 1;
  const cells = TIMELINE.map((label, i) => {
    const dot = `<td style="width:14px;"><div style="width:14px;height:14px;border-radius:50%;background:${i <= step ? C.brand : C.line};"></div></td>`;
    return `<td style="width:25%;text-align:center;padding:0;margin:0;">
      <table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;"><tr>
        ${seg(i === 0 ? null : i <= step)}${dot}${seg(i === last ? null : i + 1 <= step)}
      </tr></table>
      <div style="margin-top:8px;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:${C.muted};">${label}</div>
    </td>`;
  }).join("");
  return `<div style="margin-bottom:10px;padding-bottom:16px;border-bottom:1px solid ${C.line};"><table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;table-layout:fixed;"><tr>${cells}</tr></table></div>`;
}

export async function sendOrderStatusUpdate(order: OrderLike, customerEmail?: string | null) {
  if (!customerEmail) return;
  const statusLabel = order.status.charAt(0) + order.status.slice(1).toLowerCase();
  const step = STATUS_STEP[order.status];
  const isCancelled = order.status === "CANCELLED";
  const rows = [
    kvRow("Status", statusLabel.toLowerCase(), { accent: true }),
    order.shippedAt ? kvRow("Shipped on", longDate(order.shippedAt)) : "",
  ].join("");
  const orderLink = order.paidAt ? `${ordersUrl}/${order.id}` : ordersUrl; // My Orders only lists paid orders
  const body = `
    ${greet(order.customerName)}
    ${p(isCancelled ? `Your order <strong>${shortId(order.id)}</strong> has been cancelled.` : `Good news! Your order <strong>${shortId(order.id)}</strong> has been updated.`)}
    ${panel(`${step === undefined ? "" : timeline(step)}<table role="presentation" style="width:100%;border-collapse:collapse;">${rows}</table>`)}
    ${p(STATUS_NOTE[order.status] ?? "")}
    ${button(orderLink, order.status === "SHIPPED" ? "Track your order" : "View your order")}`;
  await send({
    to: customerEmail,
    subject: `Your Culture Signature order is ${statusLabel}`,
    html: layout(`Your order is ${statusLabel.toLowerCase()}`, body),
  });
}

/** Asks the customer if the parcel arrived. Returns true if sent. */
export async function sendDeliveryCheck(order: OrderLike, customerEmail: string, token: string): Promise<boolean> {
  const url = `${SITE_URL}/parcel/${token}`;
  const body = `
    ${greet(order.customerName)}
    ${p(`We sent your order <strong>${shortId(order.id)}</strong>${order.shippedAt ? ` on ${longDate(order.shippedAt)}` : ""}. Has it reached you?`)}
    ${itemsPanel(order)}
    ${button(url, "Yes, I got it")}
    ${p(`<span style="display:block;text-align:center;"><a href="${escapeHtml(url)}" style="color:${C.brand};">Not yet</a></span>`)}
    ${note("If it hasn't arrived, tell us and we'll check with the courier.")}`;
  return send({ to: customerEmail, from: EMAIL_FROM_CONTACT, subject: "Did you get your parcel?", html: layout("Did you get your parcel?", body) });
}

/** Parcel delivered → asks for a review and attaches the invoice. */
export async function sendReviewReminder(order: OrderLike, customerEmail?: string | null, invoice?: Attachment) {
  if (!customerEmail) return;
  const body = `
    ${greet(order.customerName)}
    ${p(`Your order <strong>${shortId(order.id)}</strong> has been delivered. We hope you love it!${invoice ? " Your invoice is attached." : ""}`)}
    ${p("Don't forget to drop your review. It takes a minute and helps other customers choose.")}
    ${itemsPanel(order)}
    ${button(`${ordersUrl}/${order.id}`, "Leave a review")}
    ${note(`Did something arrive damaged? Please report it from your order page within ${DAMAGE_REPORT_WINDOW_HOURS} hours of delivery.`)}`;
  await send({ to: customerEmail, from: EMAIL_FROM_CONTACT, subject: "How do you like your new jewellery?", html: layout("Don't forget your review", body), attachments: invoice && [invoice] });
}

/** Customer says the parcel hasn't arrived → alert to admin. */
export async function sendNotReceivedAlert(order: OrderLike, customerEmail?: string | null) {
  await send({
    to: ADMIN_EMAIL,
    subject: `Parcel not received: order ${shortId(order.id)}`,
    html: layout("Parcel not received", `
      ${p(`This customer says their parcel hasn't arrived.${order.shippedAt ? ` It was shipped on <strong>${longDate(order.shippedAt)}</strong>.` : ""} Please check with the courier.`)}
      ${customerEmail ? p(`Email: ${escapeHtml(customerEmail)}`) : ""}
      ${orderCard(order)}
      ${shippingBlock(order)}`),
  });
}


/** "Notify me" follow-up: a product the customer asked about is back in stock. Returns true if sent. */
export async function sendBackInStock(args: {
  to: string;
  productName: string;
  productUrl: string;
  imageUrl?: string | null;
  price?: number;
}): Promise<boolean> {
  const { to, productName, productUrl, imageUrl, price } = args;
  const name = escapeHtml(productName);
  const image = imageUrl
    ? `<img src="${escapeHtml(imageUrl)}" alt="${name}" width="260" style="display:block;width:260px;max-width:100%;margin:0 auto 18px;border-radius:12px;" />`
    : "";
  const body = `
    ${p("The piece you've been waiting for is available again. Handcrafted pieces sell out quickly, so grab yours before it's gone.")}
    ${panel(
      `${image}
       <div style="font-family:${SERIF};font-size:20px;color:${C.text};">${name}</div>
       ${price ? `<div style="margin-top:8px;font-size:16px;font-weight:bold;color:${C.brand};">${formatInr(price)}</div>` : ""}
       ${button(productUrl, "Shop now")}`,
      "text-align:center;"
    )}
    ${note("You're receiving this because you asked to be notified when this item returned.")}`;
  return send({
    to,
    subject: `${productName} is back in stock`,
    html: layout("It's back in stock", body, "Good news"),
  });
}

type InquiryLike = {
  id: string;
  name: string;
  email: string;
  subject?: string | null;
  message: string;
};

/** Contact-us form submitted → notification to admin. */
export async function sendContactInquiry(inquiry: InquiryLike) {
  await send({
    to: ADMIN_EMAIL,
    subject: `New enquiry${inquiry.subject ? `: ${inquiry.subject}` : ""} - from ${inquiry.name}`,
    html: layout(
      "New contact enquiry",
      `<p style="margin:0 0 12px;font-size:14px;line-height:1.7;color:${C.text};">
         <strong>Name:</strong> ${escapeHtml(inquiry.name)}<br/>
         <strong>Email:</strong> ${escapeHtml(inquiry.email)}<br/>
         ${inquiry.subject ? `<strong>Subject:</strong> ${escapeHtml(inquiry.subject)}<br/>` : ""}
       </p>
       <div style="background:${C.panel};border-left:3px solid ${C.brand};border-radius:6px;padding:16px;margin-top:12px;font-size:14px;line-height:1.6;color:${C.text};white-space:pre-wrap;">${escapeHtml(inquiry.message)}</div>
       <p style="font-size:12px;color:${C.muted};margin-top:16px;">Enquiry #${inquiry.id}</p>`
    ),
  });
}

type DamageReportLike = {
  id: string;
  orderId: string;
  productName: string;
  customerName?: string | null;
  customerEmail?: string | null;
  description: string;
  images: string[];
  flags: string[];
};

/** Damaged-item report submitted → notification to admin. */
export async function sendDamageReport(report: DamageReportLike) {
  const photos = report.images
    .map((url) => `<a href="${escapeHtml(url)}"><img src="${escapeHtml(url)}" width="160" style="margin:0 8px 8px 0;border-radius:8px;border:1px solid ${C.line};" alt="Damage photo"/></a>`)
    .join("");
  await send({
    to: ADMIN_EMAIL,
    subject: `Damage report: ${report.productName} - order ${report.orderId}`,
    html: layout(
      "New damage report",
      `<p style="margin:0 0 12px;font-size:14px;line-height:1.7;color:${C.text};">
         <strong>Product:</strong> ${escapeHtml(report.productName)}<br/>
         <strong>Order:</strong> ${escapeHtml(report.orderId)}<br/>
         <strong>Customer:</strong> ${escapeHtml(report.customerName || "-")} (${escapeHtml(report.customerEmail || "-")})
       </p>
       <div style="background:${C.panel};border-left:3px solid ${C.brand};border-radius:6px;padding:16px;margin:12px 0;font-size:14px;line-height:1.6;color:${C.text};white-space:pre-wrap;">${escapeHtml(report.description)}</div>
       <div>${photos}</div>
       ${report.flags.length ? `<p style="font-size:13px;color:${C.brand};margin-top:12px;"><strong>Photo checks flagged:</strong> ${escapeHtml(report.flags.join(", "))}</p>` : ""}
       <p style="font-size:12px;color:${C.muted};margin-top:16px;">Report #${report.id}</p>`
    ),
  });
}
