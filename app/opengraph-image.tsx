import { ImageResponse } from "next/og";
import { Mark } from "@/components/brand/Logo";
import { C } from "@/lib/brand";

export const alt = "CareMesa: in-home care in San Diego County";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Shared Open Graph image: the figure mark on cream, with the brand line. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: C.cream, padding: "0 90px", gap: 70 }}>
        <Mark title={null} width={300} height={372} />
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 110, fontWeight: 800, color: C.deep, letterSpacing: -2 }}>CareMesa</div>
          <div style={{ fontSize: 46, color: C.ink, marginTop: 10, lineHeight: 1.2 }}>In-home care in San Diego County</div>
          <div style={{ fontSize: 32, color: C.deep, marginTop: 30 }}>Companionship, daily living, dementia, recovery, live-in, transportation</div>
        </div>
      </div>
    ),
    size,
  );
}
