// Port of game-elo-backend/internal/modules/rating/elo.go (elo-v1), used by the
// landing page so every number it shows is computed, never typed in.

export const ELO = {
  initial: 1200,
  provisionalMatches: 10,
  kBothProvisional: 40,
  kOneProvisional: 32,
  kBothEstablished: 24,
} as const;

/** One shared K per match so both sides get equal and opposite deltas (SelectMatchK). */
export function selectMatchK(matchesA: number, matchesB: number): number {
  const provA = matchesA < ELO.provisionalMatches;
  const provB = matchesB < ELO.provisionalMatches;
  if (provA && provB) return ELO.kBothProvisional;
  if (provA || provB) return ELO.kOneProvisional;
  return ELO.kBothEstablished;
}

/** E_A = 1 / (1 + 10^((R_B - R_A) / 400)) */
export function expectedScore(ratingA: number, ratingB: number): number {
  return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
}

/** Go's math.Round: half away from zero. */
function goRound(x: number): number {
  return x < 0 ? -Math.round(-x) : Math.round(x);
}

/**
 * Winner-perspective delta, computed exactly like CalculateEloMatch:
 * deltaA = round(k * (actualA - expA)); deltaB = -deltaA.
 */
export function matchDelta(opts: {
  winner: number;
  loser: number;
  winnerMatches: number;
  loserMatches: number;
}): { k: number; delta: number } {
  const k = selectMatchK(opts.winnerMatches, opts.loserMatches);
  const exp = expectedScore(opts.winner, opts.loser);
  return { k, delta: goRound(k * (1 - exp)) };
}

export const TIERS = [
  { name: "Court Rookie", min: -Infinity, max: 1149 },
  { name: "Club Contender", min: 1150, max: 1249 },
  { name: "Club Striker", min: 1250, max: 1399 },
  { name: "District Smasher", min: 1400, max: 1549 },
  { name: "Colombo Elite", min: 1550, max: 1699 },
  { name: "Shuttle Master", min: 1700, max: Infinity },
] as const;

export function tierFor(rating: number) {
  return TIERS.find((t) => rating >= t.min && rating <= t.max) ?? TIERS[0];
}

export const fmt = (n: number) => n.toLocaleString("en-US");
