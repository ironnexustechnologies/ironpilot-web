import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt = "IronPilot — FAA-compliant flight logs for Part 107 pilots";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Auto-generated Open Graph image. Renders when someone shares an IronPilot
 * link on Twitter / LinkedIn / iMessage / Slack. No need to upload a static PNG.
 */
export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
          padding: "80px",
          background:
            "radial-gradient(ellipse at top right, rgba(249,115,22,0.25), transparent 60%), linear-gradient(180deg, #0A0E14 0%, #0F1419 100%)",
          color: "white",
          fontFamily: "Inter, system-ui, sans-serif",
        }}
      >
        {/* Brand mark */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            marginBottom: "60px",
          }}
        >
          <svg width="48" height="48" viewBox="0 0 32 32" fill="none">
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
          <div style={{ fontSize: "32px", fontWeight: 700, display: "flex" }}>
            Iron<span style={{ color: "#FB923C", marginLeft: "2px" }}>Pilot</span>
          </div>
        </div>

        {/* Headline */}
        <div
          style={{
            fontSize: "80px",
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            marginBottom: "30px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div>FAA-compliant flight logs</div>
          <div>
            in{" "}
            <span
              style={{
                background:
                  "linear-gradient(135deg, #FDBA74 0%, #FB923C 50%, #F97316 100%)",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              30 seconds.
            </span>
          </div>
        </div>

        {/* Subhead */}
        <div
          style={{
            fontSize: "28px",
            color: "#94A3B8",
            maxWidth: "900px",
            lineHeight: 1.4,
          }}
        >
          Auto-generated flight logs and branded client reports for Part 107 pilots.
        </div>

        {/* Bottom strip */}
        <div
          style={{
            position: "absolute",
            bottom: "60px",
            left: "80px",
            right: "80px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "20px",
            color: "#64748B",
            fontFamily: "monospace",
          }}
        >
          <div>ironpilot.pro</div>
          <div
            style={{
              padding: "8px 16px",
              borderRadius: "999px",
              background: "rgba(249,115,22,0.15)",
              border: "1px solid rgba(249,115,22,0.4)",
              color: "#FDBA74",
              fontWeight: 600,
            }}
          >
            FREE FOR FIRST 50 PILOTS
          </div>
        </div>
      </div>
    ),
    size
  );
}
