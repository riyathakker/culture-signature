import path from "path";
import type { ReactNode } from "react";
import { Document, Font, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { CONTACT_PHONE, INVOICE_SELLER, SITE_URL } from "@/constants/constants";
import { amountInWords } from "@/lib/amountInWords";
import { translate } from "@/lib/translate";

const asset = (file: string) => path.join(process.cwd(), "src/assets/invoice", file);

Font.register({
  family: "Geist",
  fonts: [
    { src: asset("Geist-Regular.ttf") },
    { src: asset("Geist-Medium.ttf"), fontWeight: 500 },
    { src: asset("Geist-SemiBold.ttf"), fontWeight: 600 },
  ],
});
Font.register({
  family: "Playfair",
  fonts: [{ src: asset("PlayfairDisplay-Regular.ttf") }, { src: asset("PlayfairDisplay-Medium.ttf"), fontWeight: 500 }],
});
Font.registerHyphenationCallback((word) => [word]);

const RED = "#AB3B2F";
const INK = "#2A2626";
const LINE = "#E8E6DC";

const s = StyleSheet.create({
  page: { fontFamily: "Geist", fontSize: 9.5, lineHeight: 1.45, color: INK, backgroundColor: "#FAFAF5", paddingTop: 26, paddingBottom: 60 },
  bar: { position: "absolute", top: 0, left: 0, right: 0, height: 6, backgroundColor: RED },
  header: { marginTop: -20, paddingHorizontal: 40, paddingVertical: 20, backgroundColor: "#fff", borderBottom: `1 solid ${LINE}` },
  body: { paddingHorizontal: 40, paddingTop: 26 },
  between: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brand: { flexDirection: "row", alignItems: "center" },
  logo: { width: 58, height: 58, marginRight: 11 },
  serif: { fontFamily: "Playfair", fontWeight: 500, lineHeight: 1.3 },
  red: { color: RED },
  muted: { color: "#6B6662" },
  medium: { fontWeight: 500 },
  bold: { fontWeight: 600 },
  card: { padding: 17, backgroundColor: "#fff", border: `1 solid ${LINE}`, borderRadius: 7 },
  half: { width: "48.6%" },
  paid: { marginLeft: 9, paddingHorizontal: 9, paddingVertical: 2, color: "#fff", backgroundColor: RED, borderRadius: 4 },
  row: { flexDirection: "row", paddingVertical: 10 },
  rowLine: { borderTop: `1 solid ${LINE}` },
  no: { width: 38 },
  item: { flex: 1, paddingRight: 10 },
  qty: { width: 50, textAlign: "center" },
  amount: { width: 110, textAlign: "right" },
  net: { marginTop: 2, paddingTop: 9, borderTop: "1 solid #BDB8B0" },
  sign: { width: 190, alignItems: "center" },
  signImage: { width: 150, marginBottom: -3 },
  signLine: { width: 190, paddingTop: 5, alignItems: "center", borderTop: `1 solid ${INK}` },
  footer: { position: "absolute", left: 0, right: 0, bottom: 0, height: 42, paddingHorizontal: 40, fontSize: 9, color: "#fff", backgroundColor: RED },
});

export interface InvoiceData {
  invoiceNo: number;
  invoicedAt: Date;
  id: string;
  createdAt: Date;
  paidAt: Date | null;
  customerName: string | null;
  street: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  phone: string | null;
  totalPrice: number;
  discountAmount: number;
  items: { id: string; quantity: number; price: number; color: string | null; product: { name: string } }[];
}

const money = (value: number) => `₹${value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const date = (value: Date, month: "long" | "short") =>
  value.toLocaleDateString("en-IN", { day: "numeric", month, year: "numeric", timeZone: "Asia/Kolkata" });

function Party({ label, name, lines, phone }: { label: string; name: string; lines: string[]; phone?: string | null }) {
  return (
    <View style={[s.card, s.half]}>
      <Text style={s.red}>{label}</Text>
      <Text style={[s.serif, { fontSize: 15, marginBottom: 4 }]}>{name}</Text>
      {lines.map((line) => <Text key={line}>{line}</Text>)}
      {phone && <Text>{translate("invoice.phone", { phone })}</Text>}
    </View>
  );
}

function TotalRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={[s.between, { marginBottom: 7 }]}>
      <Text>{label}</Text>
      <Text>{children}</Text>
    </View>
  );
}

export function InvoiceDocument({ order }: { order: InvoiceData }) {
  const gross = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = Math.max(0, Math.round((order.totalPrice - (gross - order.discountAmount)) * 100) / 100);
  const place = [order.city, order.state].filter(Boolean).join(", ");
  const address = [order.street, [place, order.zipCode].filter(Boolean).join(" - ")].filter((line): line is string => !!line);
  const sellerPhone = CONTACT_PHONE.replace("+91", "");
  const signature = process.env.INVOICE_SIGNATURE;

  return (
    <Document title={translate("invoice.fileTitle", { number: order.invoiceNo })} author={translate("common.brandName")}>
      <Page size="A4" style={s.page}>
        <View style={s.bar} fixed />
        <View style={[s.header, s.between]}>
          <View style={s.brand}>
            <Image src={asset("logo.png")} style={s.logo} />
            <View>
              <Text style={[s.serif, s.red, { fontSize: 22 }]}>{translate("common.brandName")}</Text>
              <Text style={s.muted}>{translate("invoice.tagline")}</Text>
            </View>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={[s.serif, { fontSize: 22 }]}>{translate("invoice.title")}</Text>
            <Text>{translate("invoice.billNo", { number: order.invoiceNo })}</Text>
            <Text style={s.muted}>{date(order.invoicedAt, "long")}</Text>
          </View>
        </View>

        <View style={s.body}>
          <View style={[s.between, { alignItems: "stretch", marginBottom: 20 }]}>
            <Party label={translate("invoice.from")} name={INVOICE_SELLER.name} lines={INVOICE_SELLER.address} phone={sellerPhone} />
            <Party label={translate("invoice.customer")} name={order.customerName || "-"} lines={address} phone={order.phone} />
          </View>

          <View style={[s.between, { marginBottom: 9 }]}>
            <Text>
              {translate("invoice.websiteOrder")} <Text style={s.bold}>#{order.id.slice(-8).toUpperCase()}</Text>
            </Text>
            <View style={s.brand}>
              <Text style={s.muted}>{translate("invoice.ordered", { date: date(order.createdAt, "short") })}</Text>
              {order.paidAt && <Text style={s.paid}>{translate("invoice.paid")}</Text>}
            </View>
          </View>

          <View style={[s.card, { paddingVertical: 5 }]}>
            <View style={[s.row, s.muted]}>
              <Text style={s.no}>{translate("invoice.no")}</Text>
              <Text style={s.item}>{translate("invoice.description")}</Text>
              <Text style={s.qty}>{translate("invoice.qty")}</Text>
              <Text style={s.amount}>{translate("invoice.amount")}</Text>
            </View>
            {order.items.map((item, i) => (
              <View key={item.id} style={[s.row, s.rowLine]} wrap={false}>
                <Text style={s.no}>{i + 1}</Text>
                <View style={s.item}>
                  <Text style={s.medium}>{item.product.name}</Text>
                  {item.color && <Text style={[s.muted, { fontSize: 8.5 }]}>{item.color}</Text>}
                </View>
                <Text style={s.qty}>{item.quantity}</Text>
                <Text style={s.amount}>{money(item.price * item.quantity)}</Text>
              </View>
            ))}
          </View>

          <View style={[s.between, { alignItems: "flex-start", marginTop: 20 }]} wrap={false}>
            <View style={{ width: "44%" }}>
              <Text style={s.red}>{translate("invoice.inWords")}</Text>
              <Text style={[s.serif, { fontSize: 12.5, fontWeight: 400 }]}>{amountInWords(order.totalPrice)}</Text>
            </View>
            <View style={s.half}>
              <TotalRow label={translate("invoice.gross")}>{money(gross)}</TotalRow>
              {order.discountAmount > 0 && <TotalRow label={translate("common.discount")}>{money(order.discountAmount)}</TotalRow>}
              <TotalRow label={translate("common.shipping")}>{shipping ? money(shipping) : translate("common.free")}</TotalRow>
              <View style={[s.between, s.net]}>
                <Text style={[s.bold, { fontSize: 11.5 }]}>{translate("invoice.net")}</Text>
                <Text style={[s.bold, s.red, { fontSize: 19, lineHeight: 1.2 }]}>{money(order.totalPrice)}</Text>
              </View>
            </View>
          </View>

          <View style={[s.between, { alignItems: "flex-end", marginTop: 42 }]} wrap={false}>
            <View>
              <Text style={[s.serif, s.red, { fontSize: 17, fontWeight: 400 }]}>{translate("invoice.thanks")}</Text>
              <Text style={[s.muted, { marginTop: 3 }]}>{translate("invoice.motto")}</Text>
            </View>
            <View style={s.sign}>
              {signature && <Image src={`data:image/png;base64,${signature}`} style={s.signImage} />}
              <View style={s.signLine}>
                <Text>{translate("invoice.signature")}</Text>
                <Text style={s.muted}>{translate("invoice.signatureFor")}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={[s.footer, s.between]} fixed>
          <Text>{SITE_URL.replace(/^https?:\/\/(www\.)?/, "")}</Text>
          <Text>{INVOICE_SELLER.place}</Text>
          <Text>{translate("invoice.phone", { phone: sellerPhone })}</Text>
          <Text>{translate("invoice.gstin", { number: INVOICE_SELLER.gstin })}</Text>
        </View>
      </Page>
    </Document>
  );
}
