import type { TourSceneId } from "./tour-animations";

export type TourStep = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  scene: TourSceneId;
  /** Ordered selector tokens matching `data-tour="<token>"`; first visible match is spotlighted. */
  targets: string[];
  tips: string[];
  ctaLabel?: string;
  ctaHref?: string;
};

export const FIERO_TOUR_STEPS: TourStep[] = [
  {
    id: "welcome",
    eyebrow: "Welcome to Fiero",
    title: "Your multi-sport Elo arena",
    description:
      "Every signed-up player starts at 1,200 Provisional Elo. Play verified Singles or Doubles across Badminton, Padel, Pickleball, and Tennis to climb Colombo and National ladders.",
    scene: "welcome",
    targets: ["home-elo", "nav-home"],
    tips: [
      "Independent Elo ratings for each sport & format",
      "Provisional first 10 matches converge fast",
    ],
    ctaLabel: "Go to Home",
    ctaHref: "/app",
  },
  {
    id: "discover",
    eyebrow: "Step 2 · Matchmaking",
    title: "Find opponents & 1-tap sessions",
    description:
      "Open Discover to find compatible opponents near your Colombo playing zones, RSVP to group session polls with automatic FIFO waitlists, and split court + shuttle costs in LKR.",
    scene: "discover",
    targets: ["nav-discover"],
    tips: [
      "Weighted compatibility score by Elo, distance & schedule",
      "Zero home addresses shared — public courts & zones only",
    ],
    ctaLabel: "Open Discover",
    ctaHref: "/discover",
  },
  {
    id: "mixers",
    eyebrow: "Step 3 · Social & Knockouts",
    title: "Host Club Mixers & Tournaments",
    description:
      "Launch a Group Session Poll with Balanced, Americano (zero repeat partners), or King of the Court 2v2 pairings — or run an Elo-seeded 4 to 32-draw Knockout Tournament with auto-advancing brackets.",
    scene: "mixers",
    targets: ["discover-ctas", "nav-discover"],
    tips: [
      "Top seeds receive automatic Round 1 Byes",
      "Confirmed match scores advance the bracket live",
    ],
    ctaLabel: "Browse Tournaments",
    ctaHref: "/discover?tab=tournaments",
  },
  {
    id: "matches",
    eyebrow: "Step 4 · Verified Scoring",
    title: "Record & mutually confirm scores",
    description:
      "Manage direct invitations and active fixtures in Matches. Enter scores using official rules (BWF 3×15, 3×21, Padel/Tennis sets, Pickleball) — once your opponent confirms, zero-sum Elo updates instantly.",
    scene: "matches",
    targets: ["nav-matches"],
    tips: [
      "Opposing-side confirmation protects Elo integrity",
      "Disputed scores freeze ratings for admin review",
    ],
    ctaLabel: "Open Matches",
    ctaHref: "/matches",
  },
  {
    id: "ranks",
    eyebrow: "Step 5 · Leaderboards",
    title: "Track your city & national rank",
    description:
      "Switch between all 4 sports and Singles / Doubles on Ranks. Filter by National (SL), City (Colombo), District, or Nearby (15km) across Established, Active (90d), and Provisional pools.",
    scene: "ranks",
    targets: ["nav-ranks"],
    tips: [
      "Shared ranks awarded automatically on Elo ties",
      "Spot nearby rivals within your tier to challenge",
    ],
    ctaLabel: "View Leaderboards",
    ctaHref: "/ranks",
  },
  {
    id: "profile",
    eyebrow: "Step 6 · Identity & Help",
    title: "Your player card, alerts & guide",
    description:
      "Check your multi-sport Elo progression graphs, match history, and privacy settings in Profile. Watch Notifications for score confirmations — and tap Guide & Tour anytime to replay this walkthrough.",
    scene: "profile",
    targets: ["nav-profile", "nav-guide"],
    tips: [
      "Switch Light / Dark themes anytime on Profile",
      "Replay this walkthrough anytime from Guide & Tour",
    ],
    ctaLabel: "Open Profile",
    ctaHref: "/profile",
  },
];

