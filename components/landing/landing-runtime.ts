// Fiero landing runtime: maps scroll to the simulated club story, drives the
// three.js hall, the HUD, the Confirm card, the sandbox and the theme control.
// The scroll engine (public/landing/scrollcraft.js) handles pinning and cues.

import { buildClubStory, gameWinChance, isFair, type ClubStory } from "./club-sim";
import { expectedScore, fmt, matchDelta, tierFor, TIERS } from "./elo";
import type { HallScene, Frame } from "./hall-scene";
import type { Vector3 } from "three";

type EngineAct = { el: HTMLElement; p: number };
type EngineInstance = { destroy: () => void; acts: EngineAct[] };
type EngineGlobal = { mount: (root: Element) => EngineInstance };
export type LandingHandle = { engineReady: () => void; destroy: () => void };

const STORAGE_KEY = "rally-color-scheme";
const THEME_EVENT = "rally-theme-change";

// the app's tier tones (Light Court / Dark Arena) for the player discs
const TIER_COLOR: Record<string, [string, string]> = {
  "Court Rookie": ["#8aa39b", "#7d968f"],
  "Club Contender": ["#9fe3cc", "#7fd6b9"],
  "Club Striker": ["#00a27a", "#00d69b"],
  "District Smasher": ["#ff6347", "#ff6347"],
  "Colombo Elite": ["#f2a81d", "#fbbf24"],
  "Shuttle Master": ["#c4f500", "#ccff00"],
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

// story timeline across the pinned hall (0..1)
const T = {
  heroEnd: 0.1,
  blowEnd: 0.29,
  craneEnd: 0.42,
  ratingsStart: 0.44,
  ratingsEnd: 0.61,
  hushEnd: 0.71,
  travelEnd: 0.82,
  matchedEnd: 0.92,
};

function effectiveDark(): boolean {
  const t = document.documentElement.dataset.theme;
  if (t === "dark") return true;
  if (t === "light") return false;
  return matchMedia("(prefers-color-scheme: dark)").matches;
}
function storedPref(): "system" | "light" | "dark" {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    if (s === "light" || s === "dark") return s;
  } catch {}
  return "system";
}
function applyScheme(pref: "system" | "light" | "dark") {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (pref === "system") {
    if (meta) meta.content = "light dark";
    delete document.documentElement.dataset.theme;
  } else {
    if (meta) meta.content = pref;
    document.documentElement.dataset.theme = pref;
  }
}

export function initLanding(root: HTMLElement): LandingHandle {
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s);
  const $$ = <T extends Element = HTMLElement>(s: string) => Array.from(root.querySelectorAll<T>(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = matchMedia("(max-width: 860px)").matches || matchMedia("(pointer: coarse)").matches;

  const hallSec = $("[data-fl-hall]")!;
  const canvas = $<HTMLCanvasElement>("[data-fl-canvas]")!;
  const chips = $$("[data-fl-court]");
  const rtags = $$("[data-fl-rtag]");
  const fairEl = $("[data-fl-fair]")!;
  const seedEl = $("[data-fl-seed]")!;
  const blowoutEl = $("[data-fl-blowout]")!;

  let instance: EngineInstance | null = null;
  let hall: HallScene | null = null;
  let THREEV: typeof import("three") | null = null;
  let dead = false;
  let raf = 0;
  const off: Array<() => void> = [];
  const on = (t: EventTarget, ev: string, fn: EventListener, opt?: AddEventListenerOptions) => {
    t.addEventListener(ev, fn, opt);
    off.push(() => t.removeEventListener(ev, fn, opt));
  };

  // ------------------------------------------------------------ the story
  let seed = 1215;
  let story: ClubStory;
  let focus = 0; // court shown in the close-up: the night's worst blowout
  let randomSlot: Array<{ court: number; side: 0 | 1 } | { bench: number }>;
  let matchedSlot: typeof randomSlot;
  let randomOdds: number[] = [], matchedOdds: number[] = [];

  function build(s: number) {
    seed = s;
    story = buildClubStory(20260000 + s);
    const onCourt = new Set(story.random.pairs.flat());
    const bench = story.players.map((p) => p.id).filter((id) => !onCourt.has(id));
    randomSlot = new Array(24);
    matchedSlot = new Array(24);
    story.random.pairs.forEach(([a, b], c) => { randomSlot[a] = { court: c, side: 0 }; randomSlot[b] = { court: c, side: 1 }; });
    story.matched.pairs.forEach(([a, b], c) => { matchedSlot[a] = { court: c, side: 0 }; matchedSlot[b] = { court: c, side: 1 }; });
    bench.forEach((id, k) => { randomSlot[id] = { bench: k }; });
    // after the re-match: people still waiting keep their seat; newly benched take the free ones
    const onMatched = new Set(story.matched.pairs.flat());
    const used = new Set<number>();
    bench.forEach((id, k) => { if (!onMatched.has(id)) { matchedSlot[id] = { bench: k }; used.add(k); } });
    let free = 0;
    story.players.forEach((p) => {
      if (onMatched.has(p.id) || matchedSlot[p.id]) return;
      while (used.has(free)) free++;
      matchedSlot[p.id] = { bench: free }; used.add(free);
    });
    focus = story.random.games.reduce((best, g, i, arr) => (g.margin > arr[best].margin ? i : best), 0);
    const g = story.random.games[focus];
    blowoutEl.textContent = `${Math.max(g.sa, g.sb)} to ${Math.min(g.sa, g.sb)}`;
    const P = story.players;
    randomOdds = story.random.pairs.map(([a, b]) => gameWinChance(P[a].skill, P[b].skill));
    matchedOdds = story.matched.pairs.map(([a, b]) => gameWinChance(P[a].skill, P[b].skill));
    seedEl.textContent = String(s);
    root.querySelector("[data-fl-v-before]")!.textContent = String(story.random.fair);
    root.querySelector("[data-fl-v-after]")!.textContent = String(story.matched.fair);
  }
  build(seed);

  const rerun = $<HTMLButtonElement>("[data-fl-rerun]");
  if (rerun) on(rerun, "click", () => build(1001 + Math.floor(Math.random() * 998)));

  // ------------------------------------------------------------ theme
  const schemeBtns = $$<HTMLButtonElement>("[data-fl-scheme]");
  const syncScheme = () => {
    const pref = storedPref();
    schemeBtns.forEach((b) => b.setAttribute("aria-checked", String(b.dataset.flScheme === pref)));
    hall?.setNight(effectiveDark());
  };
  schemeBtns.forEach((b, i) => {
    on(b, "click", () => {
      const pref = b.dataset.flScheme as "system" | "light" | "dark";
      try {
        if (pref === "system") localStorage.removeItem(STORAGE_KEY);
        else localStorage.setItem(STORAGE_KEY, pref);
      } catch {}
      applyScheme(pref);
      window.dispatchEvent(new Event(THEME_EVENT));
    });
    on(b, "keydown", (e) => {
      const k = (e as KeyboardEvent).key;
      if (k !== "ArrowRight" && k !== "ArrowLeft") return;
      e.preventDefault();
      const n = schemeBtns[(i + (k === "ArrowRight" ? 1 : schemeBtns.length - 1)) % schemeBtns.length];
      n.focus();
      n.click();
    });
  });
  on(window, THEME_EVENT, syncScheme);
  on(window, "storage", (e) => {
    if ((e as StorageEvent).key === STORAGE_KEY) { applyScheme(storedPref()); syncScheme(); }
  });
  on(matchMedia("(prefers-color-scheme: dark)"), "change", syncScheme);
  syncScheme();

  // ------------------------------------------------------------ engine
  function engineReady() {
    const E = (window as unknown as { ScrollCraft?: EngineGlobal }).ScrollCraft;
    if (!E || instance || dead) return;
    instance = E.mount(root);
  }

  // ------------------------------------------------------------ 3D hall (lazy, client-only)
  import("./hall-scene")
    .then(async (m) => {
      if (dead) return;
      THREEV = await import("three");
      try {
        hall = m.createHallScene(canvas, { reduce, mobile });
      } catch {
        root.classList.add("fl-nogl");
        return;
      }
      hall.setNight(effectiveDark());
      hall.onRender(placeOverlays);
      root.classList.add("fl-gl-ready");
    })
    .catch(() => root.classList.add("fl-nogl"));
  on(root, "fl-gl-lost", () => root.classList.add("fl-nogl"));

  // ------------------------------------------------------------ helpers
  function hallP(): number {
    const a = instance?.acts.find((x) => x.el === hallSec);
    if (a) return a.p;
    const r = hallSec.getBoundingClientRect();
    return clamp(-r.top / Math.max(r.height - window.innerHeight, 1));
  }
  function slotPos(m: typeof import("./hall-scene"), s: (typeof randomSlot)[number]): Vector3 {
    if ("bench" in s) return m.benchPosition(s.bench, 8);
    return m.slotPosition(s.court, s.side);
  }
  function ratingAt(id: number, week: number): number {
    const w = clamp(week, 0, story.weeks.length - 1);
    const lo = Math.floor(w), hi = Math.min(lo + 1, story.weeks.length - 1);
    return lerp(story.weeks[lo][id], story.weeks[hi][id], w - lo);
  }

  // overlays are positioned on every rendered frame
  let overlayState: { phase: string; t: number } = { phase: "hero", t: 0 };
  let hallModule: typeof import("./hall-scene") | null = null;
  import("./hall-scene").then((m) => (hallModule = m));

  function scoreAt(sa: number, sb: number, f: number) {
    const k = clamp(f);
    return `${Math.round(sa * k)}–${Math.round(sb * k)}`;
  }

  function oddsText(p: number) {
    const a = Math.round(p * 100);
    return `${a} · ${100 - a}`;
  }

  function placeOverlays() {
    if (!hall || !hallModule || !THREEV) return;
    const { phase, t } = overlayState;
    const m = hallModule;
    const showRandom = phase === "blowout" || phase === "hall";
    const showMatched = phase === "matched";
    chips.forEach((el, c) => {
      const center = m.courtCenter(c);
      center.y = 2.9;
      const pr = hall!.project(center);
      let vis = false;
      let txt = "", odds = 0.5;
      if (showRandom) {
        const g = story.random.games[c];
        const f = c === focus ? seg(t, T.heroEnd, T.blowEnd - 0.03) : seg(t, T.blowEnd + 0.02, T.craneEnd);
        vis = c === focus ? t > T.heroEnd : t > T.blowEnd + 0.02;
        odds = randomOdds[c];
        txt = c === focus ? scoreAt(g.sa, g.sb, f) : oddsText(odds);
      } else if (showMatched) {
        vis = t > T.travelEnd - 0.01;
        odds = matchedOdds[c];
        txt = oddsText(odds);
      }
      el.classList.toggle("is-on", vis && pr.visible);
      el.classList.toggle("is-fair", Math.max(odds, 1 - odds) < 0.65);
      el.style.transform = `translate(${pr.x.toFixed(1)}px, ${pr.y.toFixed(1)}px)`;
      const sc = el.querySelector<HTMLElement>(".fl-chip-court__score")!;
      if (sc.textContent !== txt) sc.textContent = txt;
      el.querySelector<HTMLElement>(".fl-chip-court__odds i")!.style.width = `${(odds * 100).toFixed(1)}%`;
    });
    // rating tags on the focus pair once ratings exist
    const pair = phase === "matched" ? story.matched.pairs[5] : null;
    rtags.forEach((el, k) => {
      if (!pair) { el.classList.remove("is-on"); return; }
      const id = pair[k];
      const p = m.slotPosition(5, k as 0 | 1);
      p.y = 0.9;
      const pr = hall!.project(p);
      el.textContent = fmt(Math.round(story.players[id].rating));
      el.style.transform = `translate(${pr.x.toFixed(1)}px, ${pr.y.toFixed(1)}px)`;
      el.classList.toggle("is-on", pr.visible);
    });
  }

  // ------------------------------------------------------------ frame loop
  let lastWeek = -1;
  const weekEl2 = $("[data-fl-week]")!;
  function tick() {
    if (dead) return;
    raf = requestAnimationFrame(tick);
    const t = hallP();
    const dark = effectiveDark() ? 1 : 0;
    const phase =
      t < T.heroEnd ? "hero" :
      t < T.blowEnd ? "blowout" :
      t < T.ratingsStart ? "hall" :
      t < T.ratingsEnd ? "ratings" :
      t < T.hushEnd ? "hush" :
      t < T.travelEnd ? "travel" : "matched";
    root.dataset.flPhase = phase;
    root.classList.toggle("is-verdict", t > T.matchedEnd - 0.02);
    overlayState = { phase, t };

    // HUD numbers
    if (phase === "hall" || phase === "blowout") {
      const shown = chips.filter((_, c) => (c === focus ? t > T.heroEnd : t > T.blowEnd + 0.02 + (c / 8) * 0.08)).map((_, c) => c);
      const fair = shown.filter((c) => isFair(story.players[story.random.pairs[c][0]].skill, story.players[story.random.pairs[c][1]].skill)).length;
      fairEl.textContent = String(fair);
    } else if (phase === "matched") {
      const k = seg(t, T.travelEnd, T.matchedEnd);
      fairEl.textContent = String(Math.round(lerp(story.random.fair, story.matched.fair, k)));
    }

    const week = phase === "ratings" ? seg(t, T.ratingsStart, T.ratingsEnd - 0.02) * (story.weeks.length - 1) : phase === "hero" || phase === "blowout" || phase === "hall" ? 0 : story.weeks.length - 1;
    const wk = Math.round(week);
    if (wk !== lastWeek) { lastWeek = wk; weekEl2.textContent = String(wk); }

    if (!hall || !hallModule || !THREEV) return;
    const m = hallModule;
    const V = THREEV.Vector3;

    // players
    const travel = ease(seg(t, T.hushEnd, T.travelEnd));
    const rated = t >= T.ratingsStart;
    const players = story.players.map((p) => {
      const a = slotPos(m, randomSlot[p.id]);
      const b = slotPos(m, matchedSlot[p.id]);
      const moving = phase === "travel" && "court" in randomSlot[p.id];
      const pos = travel > 0 ? a.clone().lerp(b, travel) : a;
      const lift = moving && !reduce ? Math.sin(Math.PI * travel) * 0.6 : 0;
      const color = rated ? TIER_COLOR[tierFor(ratingAt(p.id, week)).name][dark] : dark ? "#e9f4ef" : "#f4faf7";
      const benched = "bench" in randomSlot[p.id];
      const rise = ease(seg(t, T.ratingsStart, T.ratingsStart + 0.05)) * (1 - ease(seg(t, T.ratingsEnd, T.ratingsEnd + 0.04)));
      const pillar = rise * Math.max(0.2, (ratingAt(p.id, week) - 880) / 52);
      return { pos, color, lift, hidden: benched && t < T.blowEnd + 0.04, pillar };
    });
    const courts = Array.from({ length: 8 }, (_, c) => {
      const pairs = travel >= 1 ? story.matched.pairs : story.random.pairs;
      const [a, b] = pairs[c];
      const playing = phase === "hero" ? c === focus : phase === "blowout" ? c === focus : phase === "hall" || phase === "matched";
      return { playing, a: slotPos(m, (travel >= 1 ? matchedSlot : randomSlot)[a]), b: slotPos(m, (travel >= 1 ? matchedSlot : randomSlot)[b]) };
    });

    // camera: one crane from the focus court to the whole hall, one push-in at the peak
    const portrait = hall.portrait();
    const close = { target: m.courtCenter(focus).add(new V(0, 0.9, -1.5)), dir: new V(0.18, 0.36, 1).normalize(), dist: portrait ? 34 : 27 };
    const wide = { target: new V(0, 0, 1.5), dir: new V(0, 1.15, 1).normalize(), dist: portrait ? 152 : 96 };
    let crane = ease(seg(t, T.blowEnd, T.craneEnd));
    if (t < T.heroEnd) crane = 0;
    const push = ease(seg(t, T.ratingsEnd, T.travelEnd));
    const heroPush = 1 - 0.12 * ease(seg(t, 0, T.blowEnd));
    // the peak's own move: a slow, low push-in across the courts while players travel
    const low = new V(0, portrait ? 0.95 : 0.62, 1).normalize();
    const cam = {
      target: close.target.clone().lerp(wide.target, crane).add(new V(0, 0, 2.5 * push)),
      dir: close.dir.clone().lerp(wide.dir, crane).lerp(low, push).normalize(),
      dist: lerp(close.dist * heroPush, wide.dist, crane) * (1 - 0.22 * push),
    };
    const dim = phase === "hush" ? ease(seg(t, T.ratingsEnd, T.ratingsEnd + 0.03)) : phase === "travel" ? 1 - travel : 0;
    const frame: Frame = { players, courts, cam, dim, hero: t < T.blowEnd, focusCourt: focus };
    hall.setFrame(frame);
  }
  raf = requestAnimationFrame(tick);

  // ------------------------------------------------------------ chapter jumps
  $$<HTMLAnchorElement>("[data-fl-jump]").forEach((a) =>
    on(a, "click", (e) => {
      e.preventDefault();
      const f = Number(a.dataset.flJump);
      const top = hallSec.getBoundingClientRect().top + window.scrollY;
      const travelPx = Math.max(hallSec.offsetHeight - window.innerHeight, 0);
      window.scrollTo({ top: top + travelPx * f, behavior: reduce ? "auto" : "smooth" });
    })
  );

  // ------------------------------------------------------------ confirm card
  const confirmBtn = $<HTMLButtonElement>("[data-fl-confirm]")!;
  const disputeBtn = $<HTMLButtonElement>("[data-fl-dispute]")!;
  const card = $("[data-fl-confirm-card]")!;
  const gainEl = $("[data-fl-gain]")!;
  const bignum = $("[data-fl-bignum]")!;
  const sample = matchDelta({ winner: 1200, loser: 1214, winnerMatches: 0, loserMatches: 4 });
  gainEl.textContent = `+${sample.delta}`;
  on(confirmBtn, "click", () => {
    if (card.classList.contains("is-confirmed")) return;
    card.classList.add("is-confirmed");
    card.classList.remove("is-disputed");
    confirmBtn.textContent = "Confirmed";
    confirmBtn.disabled = true;
    disputeBtn.disabled = true;
    const end = 1200 + sample.delta;
    if (reduce) { bignum.textContent = fmt(end); return; }
    const t0 = performance.now();
    const step = (now: number) => {
      const k = clamp((now - t0) / 1300);
      const v = Math.round(lerp(1200, end, 1 - Math.pow(1 - k, 3)));
      bignum.textContent = fmt(v);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  on(disputeBtn, "click", () => {
    card.classList.add("is-disputed");
    $("[data-fl-dispute-note]")!.hidden = false;
  });

  // ------------------------------------------------------------ sandbox
  const inYou = $<HTMLInputElement>("[data-fl-in=you]")!;
  const inOpp = $<HTMLInputElement>("[data-fl-in=opp]")!;
  function updateTry() {
    const you = Number(inYou.value), opp = Number(inOpp.value);
    const est = root.querySelector<HTMLInputElement>('input[name="fl-opp-status"]:checked')?.value === "est";
    const oppMatches = est ? 25 : 3, youMatches = 1;
    const win = matchDelta({ winner: you, loser: opp, winnerMatches: youMatches, loserMatches: oppMatches });
    const lose = matchDelta({ winner: opp, loser: you, winnerMatches: oppMatches, loserMatches: youMatches });
    $("[data-fl-out=you]")!.textContent = fmt(you);
    $("[data-fl-out=opp]")!.textContent = fmt(opp);
    inYou.setAttribute("aria-valuetext", `${fmt(you)}, ${tierFor(you).name}`);
    inOpp.setAttribute("aria-valuetext", `${fmt(opp)}, ${tierFor(opp).name}`);
    $("[data-fl-chance]")!.textContent = `${Math.round(expectedScore(you, opp) * 100)}%`;
    $("[data-fl-win]")!.textContent = `+${win.delta}`;
    $("[data-fl-lose]")!.textContent = `−${lose.delta}`;
  }
  on(inYou, "input", updateTry);
  on(inOpp, "input", updateTry);
  $$<HTMLInputElement>('input[name="fl-opp-status"]').forEach((r) => on(r, "change", updateTry));
  updateTry();

  // ------------------------------------------------------------ sport -> CTA
  $$<HTMLInputElement>('input[name="fl-sport"]').forEach((r) =>
    on(r, "change", () => {
      root.querySelectorAll<HTMLAnchorElement>("[data-fl-cta-sport]").forEach((a) => (a.href = `/register?sport=${encodeURIComponent(r.value)}`));
    })
  );

  void TIERS;
  if ((window as unknown as { ScrollCraft?: EngineGlobal }).ScrollCraft) engineReady();

  return {
    engineReady,
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      off.forEach((f) => f());
      instance?.destroy();
      hall?.destroy();
    },
  };
}
