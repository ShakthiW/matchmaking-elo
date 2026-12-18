import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Project Rally — Badminton Elo & Matchmaking",
    short_name: "Rally",
    description:
      "Find badminton opponents nearby in Sri Lanka, schedule matches, record BWF 3×15 or 3×21 scores, and climb Elo leaderboards.",
    start_url: "/",
    display: "standalone",
    background_color: "#090d11",
    theme_color: "#059669",
    orientation: "portrait",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}

