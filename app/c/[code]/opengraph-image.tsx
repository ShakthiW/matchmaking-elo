import { ImageResponse } from "next/og";
import { getQuickChallenge } from "@/lib/api/quick";
import { getSportMeta } from "@/lib/sports";

// The card WhatsApp, iMessage and social apps show for a quick challenge link.
export const alt = "A Fiero challenge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BG = "#061116";
const INK = "#f0faf6";
const MUTED = "#8fa7a0";
const VOLT = "#ccff00";
const COURT = "#14d9a0";

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const c = await getQuickChallenge(code, { asViewer: false }).catch(() => null);

  const sport = c ? getSportMeta(c.sport_id).name : "";
  const name = c?.challenger_name ?? "";
  const open = c && (c.status === "proposed" || c.status === "countered");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: `radial-gradient(circle at 85% 15%, #0f3b2f 0%, ${BG} 55%)`,
          color: INK,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              background: VOLT,
              color: BG,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 40,
              fontWeight: 900,
              fontStyle: "italic",
            }}
          >
            F
          </div>
          <div style={{ fontSize: 34, fontWeight: 900, fontStyle: "italic", letterSpacing: 2 }}>FIERO</div>
        </div>

        {c ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", gap: 14 }}>
              <div
                style={{
                  display: "flex",
                  padding: "8px 20px",
                  borderRadius: 999,
                  background: c.match_type === "ranked" ? VOLT : "rgba(255,255,255,0.12)",
                  color: c.match_type === "ranked" ? BG : INK,
                  fontSize: 26,
                  fontWeight: 800,
                }}
              >
                {c.match_type === "ranked" ? "Rated match" : "Casual match"}
              </div>
              <div
                style={{
                  display: "flex",
                  padding: "8px 20px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.12)",
                  fontSize: 26,
                  fontWeight: 800,
                }}
              >
                {sport} singles
              </div>
            </div>
            <div style={{ display: "flex", fontSize: 76, fontWeight: 900, lineHeight: 1.05, letterSpacing: -2 }}>
              {`${name} challenges you`}
            </div>
            <div style={{ display: "flex", fontSize: 34, color: MUTED }}>
              {`Rated ${c.challenger_rating.toLocaleString()} · ${c.venue_name}`}
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", fontSize: 76, fontWeight: 900 }}>You&apos;ve been challenged</div>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32, fontWeight: 800, color: COURT }}>
          {open || !c ? "Tap to accept on Fiero →" : "This challenge has closed"}
        </div>
      </div>
    ),
    size
  );
}
