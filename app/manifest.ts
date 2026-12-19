import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fiero — Competitive Sports Elo & Matchmaking",
    short_name: "Fiero",
    description:
      "Find matched opponents nearby, host 1-tap group sessions, record verified scores, and earn your Fiero Elo rating — launching with Badminton in Colombo.",
    start_url: "/app",
    display: "standalone",
    background_color: "#061116",
    theme_color: "#072B24",
    orientation: "portrait",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/fiero-mark.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
