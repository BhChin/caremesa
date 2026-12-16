import { ImageResponse } from "next/og";
import { Mark } from "@/components/brand/Logo";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

// The figure is 200 x 248 user units; fit it into a square with a little breathing room.
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Mark title={null} width={50} height={62} />
      </div>
    ),
    size,
  );
}
