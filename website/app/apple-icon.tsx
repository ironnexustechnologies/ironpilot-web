import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Apple touch icon — used when someone adds ironpilot.pro to their iOS home screen.
export default async function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background:
            "radial-gradient(circle at 30% 20%, #1F2630 0%, #0A0E14 70%)",
          borderRadius: "40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="120" height="120" viewBox="0 0 32 32" fill="none">
          <path
            d="M16 4L4 16L8 18L16 12L24 18L28 16L16 4Z"
            fill="#FB923C"
            opacity="0.95"
          />
          <path
            d="M16 14L10 22L16 28L22 22L16 14Z"
            fill="#FB923C"
            opacity="0.7"
          />
          <circle cx="16" cy="20" r="2" fill="#FB923C" />
        </svg>
      </div>
    ),
    size
  );
}
