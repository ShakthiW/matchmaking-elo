// A small, seeded, honest model of one club night, used by the landing page.
// - 24 players with a hidden skill (never shown as fact; it is a model).
// - Games are simulated rally by rally to 15 (win by 2, capped at 21), so
//   scores come out of the model rather than being typed in.
// - Ratings move with the same math as the backend (./elo.ts, port of elo.go).
// Everything the page shows from here is labelled "simulated".

import { ELO, matchDelta } from "./elo";

export type Player = { id: number; skill: number; rating: number; matches: number };
export type Game = { a: number; b: number; sa: number; sb: number; margin: number; close: boolean };
export type Round = { pairs: Array<[number, number]>; games: Game[]; close: number; avgMargin: number; fair: number; blowouts: number };

export const CLUB_SIZE = 24;
export const COURTS = 8;
export const CLOSE_MARGIN = 3; // a "close game": decided by 3 points or fewer (15-12 or tighter)

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rand: () => number) {
  const u = Math.max(rand(), 1e-9), v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** per-rally win chance for A, from the skill gap */
function rallyChance(skillA: number, skillB: number) {
  return 1 / (1 + Math.pow(10, -(skillA - skillB) / 1800));
}

/** Exact chance A wins one game to 15 (win by 2, cap 21), by dynamic programming. */
export function gameWinChance(skillA: number, skillB: number): number {
  const q = rallyChance(skillA, skillB);
  const memo = new Map<string, number>();
  const f = (a: number, b: number): number => {
    const hi = Math.max(a, b), lo = Math.min(a, b);
    if ((hi >= 15 && hi - lo >= 2) || hi === 21) return a > b ? 1 : 0;
    const k = a + "," + b;
    const m = memo.get(k);
    if (m !== undefined) return m;
    const v = q * f(a + 1, b) + (1 - q) * f(a, b + 1);
    memo.set(k, v);
    return v;
  };
  return f(0, 0);
}

/** "Either player could win": the stronger side's chance is under 65%. */
export const FAIR_MAX = 0.65;
export function isFair(skillA: number, skillB: number) {
  const p = gameWinChance(skillA, skillB);
  return Math.max(p, 1 - p) < FAIR_MAX;
}

function playGame(rand: () => number, pa: Player, pb: Player): Game {
  const q = rallyChance(pa.skill, pb.skill);
  let sa = 0, sb = 0;
  for (;;) {
    if (rand() < q) sa++; else sb++;
    const hi = Math.max(sa, sb), lo = Math.min(sa, sb);
    if ((hi >= 15 && hi - lo >= 2) || hi === 21) break;
  }
  const margin = Math.abs(sa - sb);
  return { a: pa.id, b: pb.id, sa, sb, margin, close: margin <= CLOSE_MARGIN };
}

function shuffle<T>(rand: () => number, arr: T[]) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function summarize(players: Player[], pairs: Array<[number, number]>, games: Game[]): Round {
  const close = games.filter((g) => g.close).length;
  const avgMargin = games.reduce((s, g) => s + g.margin, 0) / Math.max(games.length, 1);
  const fair = pairs.filter(([a, b]) => isFair(players[a].skill, players[b].skill)).length;
  const blowouts = games.filter((g) => g.margin >= 7).length;
  return { pairs, games, close, avgMargin, fair, blowouts };
}

export type ClubStory = {
  players: Player[]; // final state
  random: Round; // night one: random pairs, everyone unrated
  weeks: number[][]; // rating of each player after each week (index = player id)
  matched: Round; // after the weeks: pairs by closest rating, same courts
  gamesPerWeek: number;
};

/** Builds the whole story deterministically from a seed. */
export function buildClubStory(seed = 20261204, weeks = 10): ClubStory {
  const rand = mulberry32(seed);
  const players: Player[] = Array.from({ length: CLUB_SIZE }, (_, id) => ({
    id,
    skill: 1200 + gaussian(rand) * 230,
    rating: ELO.initial,
    matches: 0,
  }));

  // night one: random pairs on every court
  const firstOrder = shuffle(rand, players.map((p) => p.id));
  const randomPairs: Array<[number, number]> = [];
  for (let i = 0; i < COURTS * 2; i += 2) randomPairs.push([firstOrder[i], firstOrder[i + 1]]);
  const randomGames = randomPairs.map(([a, b]) => playGame(rand, players[a], players[b]));
  const random = summarize(players, randomPairs, randomGames);

  // weeks of ordinary social play, every confirmed game rated
  const history: number[][] = [players.map((p) => p.rating)];
  const gamesPerWeek = 3;
  const rate = (g: Game) => {
    const A = players[g.a], B = players[g.b];
    const aWon = g.sa > g.sb;
    const W = aWon ? A : B, L = aWon ? B : A;
    const { delta } = matchDelta({ winner: W.rating, loser: L.rating, winnerMatches: W.matches, loserMatches: L.matches });
    W.rating += delta; L.rating -= delta;
    W.matches++; L.matches++;
  };
  randomGames.forEach(rate);
  for (let w = 0; w < weeks; w++) {
    for (let k = 0; k < gamesPerWeek; k++) {
      // as ratings appear, players drift toward similar levels (loosely sorted, still social)
      const order = players
        .map((p) => ({ id: p.id, key: p.rating + gaussian(rand) * Math.max(60, 260 - w * 22) }))
        .sort((x, y) => x.key - y.key)
        .map((x) => x.id);
      for (let i = 0; i + 1 < order.length; i += 2) rate(playGame(rand, players[order[i]], players[order[i + 1]]));
    }
    history.push(players.map((p) => p.rating));
  }

  // the turn, like the app's Balanced pairings (BuildEloBalancedPairings): everyone
  // present sorted by rating and paired with their neighbour; the 8 closest pairs
  // take the courts, the rest wait for the next round
  const byRating = players.map((p) => p.id).sort((a, b) => players[a].rating - players[b].rating);
  const allPairs: Array<[number, number]> = [];
  for (let i = 0; i + 1 < byRating.length; i += 2) allPairs.push([byRating[i], byRating[i + 1]]);
  const gap = ([a, b]: [number, number]) => Math.abs(players[a].rating - players[b].rating);
  const matchedPairs = allPairs
    .slice()
    .sort((x, y) => gap(x) - gap(y))
    .slice(0, COURTS)
    .sort((x, y) => players[y[0]].rating - players[x[0]].rating);
  const matchedGames = matchedPairs.map(([a, b]) => playGame(rand, players[a], players[b]));
  const matched = summarize(players, matchedPairs, matchedGames);

  return { players, random, weeks: history, matched, gamesPerWeek };
}
