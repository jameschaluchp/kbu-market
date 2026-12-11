import { ImageResponse } from "next/og";

export const alt = "KBU Market — Second-hand campus marketplace for Kasem Bundit University";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FFFFFF",
          borderTop: "14px solid #F26522",
          padding: "56px 72px",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <svg
            width="76"
            height="76"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="36" height="36" rx="8" fill="#F26522" />
            <path
              d="M12.5 12V10.5C12.5 7.73858 14.9624 5.5 18 5.5C21.0376 5.5 23.5 7.73858 23.5 10.5V12"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <rect x="7" y="11.5" width="22" height="19" rx="4" fill="#FFFFFF" />
            <path
              d="M14 15.75V26.25M14.6 21.1L21.5 15.75M17.2 19.3L22 26.25"
              stroke="#F26522"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 52, fontWeight: 800, letterSpacing: -1.5, color: "#1A1A1A" }}>
              <span style={{ color: "#F26522", marginRight: 12 }}>KBU</span>
              <span>Market</span>
            </div>
            <span style={{ fontSize: 22, color: "#707070", marginTop: 2 }}>
              Kasem Bundit University · Romklao &amp; Pattanakarn
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 920 }}>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.08, letterSpacing: -2, color: "#1A1A1A" }}>
            Buy, bid, and pass it on across campus.
          </div>
          <div style={{ fontSize: 26, color: "#555555", lineHeight: 1.4 }}>
            Textbooks, uniforms, calculators, dorm essentials, and live flash auctions for verified KBU students.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 14 }}>
            {["Flash Auctions", "Buy It Now", "Pass It On", "Campus Drop-off"].map(tag => (
              <div
                key={tag}
                style={{
                  backgroundColor: "#F6F6F6",
                  border: "1px solid #E5E5E5",
                  borderRadius: 999,
                  padding: "10px 22px",
                  fontSize: 20,
                  fontWeight: 600,
                  color: "#1A1A1A",
                }}
              >
                {tag}
              </div>
            ))}
          </div>
          <div
            style={{
              backgroundColor: "#F26522",
              color: "#FFFFFF",
              borderRadius: 10,
              padding: "12px 24px",
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            Life at KBU
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
