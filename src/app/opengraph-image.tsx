import { ImageResponse } from "next/og";
import { readFile } from "fs/promises";
import path from "path";

// Default share preview (WhatsApp, Instagram, iMessage, X…). Next.js attaches it as
// og:image / twitter:image on every page that doesn't set its own (product pages use the product photo).
export const alt = "Culture Signature by Jalpa Thakkar - luxury jewellery";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const model = await readFile(path.join(process.cwd(), "public/hero/hero_image2.png"));
  const modelSrc = `data:image/png;base64,${model.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(135deg, #4a1f19 0%, #7d3a31 50%, #95473D 100%)",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 0 0 80px", width: 700 }}>
          <div style={{ display: "flex", width: 64, height: 2, background: "rgba(255,255,255,0.6)", marginBottom: 28 }} />
          <div style={{ display: "flex", fontSize: 30, letterSpacing: 8, textTransform: "uppercase", opacity: 0.85 }}>Luxury Jewellery</div>
          <div style={{ display: "flex", fontSize: 92, lineHeight: 1.05, marginTop: 18, fontFamily: "serif" }}>Culture Signature</div>
          <div style={{ display: "flex", fontSize: 34, marginTop: 22, opacity: 0.8, fontStyle: "italic", fontFamily: "serif" }}>by Jalpa Thakkar</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={modelSrc} alt="" height={600} style={{ position: "absolute", right: 40, bottom: 0, height: 600 }} />
      </div>
    ),
    { ...size }
  );
}
