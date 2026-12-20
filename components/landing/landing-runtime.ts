// Fiero landing runtime: maps scroll to the simulated club story, drives the
// three.js hall, the HUD, the Confirm card, the sandbox and the theme control.
// The scroll engine (public/landing/scrollcraft.js) handles pinning and cues.

import { buildClubStory, gameWinChance, isFair, type ClubStory } from "./club-sim";
import { fmt, matchDelta, tierFor, TIERS } from "./elo";
import { SPORTS_LIST } from "@/lib/sports";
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
  if (reduce) root.querySelector("[data-fl-find]")?.setAttribute("data-sc-span", "1.05");
  const canvas = $<HTMLCanvasElement>("[data-fl-canvas]")!;
  const chips = $$("[data-fl-court]");
  const rtags = $$("[data-fl-rtag]");
  const fairEl = $("[data-fl-fair]")!;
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

    tickSections();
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

  // ------------------------------------------------------------ generic act progress
  function progressOf(el: HTMLElement): number {
    const a = instance?.acts.find((x) => x.el === el);
    if (a) return a.p;
    const r = el.getBoundingClientRect();
    return clamp(-r.top / Math.max(r.height - window.innerHeight, 1));
  }
  function flowProgress(el: HTMLElement): number {
    const r = el.getBoundingClientRect();
    return clamp((window.innerHeight - r.top) / (r.height + window.innerHeight));
  }

  // ------------------------------------------------------------ FIND: four sports on a sideways rail
  const findSec = $("[data-fl-find]")!;
  const tabs = $$<HTMLButtonElement>("[data-fl-sport-tab]");
  const sportPanels = $$("[data-fl-sport-panel]");
  const rail = $(".fl-rail")!;
  const railEnd = $(".fl-rail__end")!;
  const PLAYERS = [[14, 7, 22], [5, 19, 11], [8, 16, 3], [21, 2, 13]];
  const WHEN = ["Weekday evenings", "Weekend mornings", "Lunchtimes", "Weekend evenings"];
  function renderFind() {
    const doubles = root.querySelector<HTMLInputElement>('input[name="fl-format"]:checked')?.value === "doubles";
    SPORTS_LIST.forEach((sp, si) => {
      const ranked = root.querySelector(`[data-fl-ranked="${sp.id}"]`);
      const casual = root.querySelector(`[data-fl-casual="${sp.id}"]`);
      const meta = root.querySelector(`[data-fl-meta="${sp.id}"]`);
      const list = root.querySelector(`[data-fl-list="${sp.id}"]`);
      if (!ranked || !casual || !meta || !list) return;
      ranked.innerHTML = sp.scoringOptions.filter((o) => o.ranked).map((o) => `<li>${o.label}</li>`).join("");
      casual.textContent = "Any format you like. Just play.";
      const base = 1221;
      meta.textContent = doubles ? "Partners and pairs at your level" : "Players at your level";
      const offs = [[15, -7, -23], [9, 18, -14], [-5, 22, 11], [27, -12, 4]][si];
      list.innerHTML = offs
        .map((o, i) => {
          const r = base + o;
          const tier = tierFor(r).name;
          const n = PLAYERS[si][i];
          const name = (k: number) => `Player ${String(k).padStart(2, "0")}`;
          const title = doubles && i === 1 ? `${name(n)} &amp; ${name(n + 9)}` : name(n);
          const btn = doubles ? (i === 1 ? "Challenge" : "Team up") : "Challenge";
          return `<li class="fl-person"><span class="fl-person__dot" style="--dot:${TIER_COLOR[tier][1]}"></span><span class="fl-person__main"><b>${title}</b><span class="fl-person__sub">${fmt(r)} · ${WHEN[(i + si) % WHEN.length]}</span></span><button type="button" class="fl-btn fl-btn--sm fl-btn--ghost" data-fl-challenge>${btn}</button></li>`;
        })
        .join("");
    });
  }
  $$<HTMLInputElement>('input[name="fl-format"]').forEach((r) => on(r, "change", renderFind));
  on(findSec, "click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-fl-challenge]");
    if (!b || b.disabled) return;
    b.textContent = b.textContent === "Team up" ? "Request sent" : "Challenge sent";
    b.disabled = true;
  });
  // the index jumps the page to the scroll position where that sport sits centred
  // stops: the lead, each sport centred, the closing note. The rail holds on each
  // stop for most of its share of the scroll, then glides to the next.
  function railStops() {
    const overflow = Math.max(rail.scrollWidth - window.innerWidth, 0);
    const centre = (el: HTMLElement) => clamp(el.offsetLeft + el.offsetWidth / 2 - window.innerWidth / 2, 0, overflow);
    return [0, ...sportPanels.map(centre), centre(railEnd)];
  }
  const HOLD = 0.55;
  function railX(p: number) {
    const stops = railStops();
    const n = stops.length - 1;
    const f = clamp(p) * n;
    const i = Math.min(Math.floor(f), n - 1);
    const local = f - i;
    const move = local < HOLD / 2 ? 0 : local > 1 - HOLD / 2 ? 1 : ease((local - HOLD / 2) / (1 - HOLD));
    return lerp(stops[i], stops[i + 1], move);
  }
  function panelScrollY(i: number) {
    const top = findSec.getBoundingClientRect().top + window.scrollY;
    const travelY = Math.max(findSec.offsetHeight - window.innerHeight, 1);
    const n = railStops().length - 1;
    return top + travelY * ((i + 1) / n);
  }
  tabs.forEach((t, i) =>
    on(t, "click", () => {
      if (reduce) { sportPanels[i].scrollIntoView({ inline: "center", block: "nearest" }); return; }
      window.scrollTo({ top: panelScrollY(i), behavior: "smooth" });
    })
  );
  function syncFindIndex() {
    const mid = window.innerWidth / 2;
    let best = 0, bestD = Infinity;
    sportPanels.forEach((p, i) => {
      const r = p.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - mid);
      if (d < bestD) { bestD = d; best = i; }
      p.classList.toggle("is-centre", d < r.width * 0.5);
    });
    tabs.forEach((t, i) => {
      const was = t.getAttribute("aria-selected") === "true";
      t.setAttribute("aria-selected", String(i === best));
      if (i === best && !was) {
        const strip = t.parentElement!;
        if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
      }
    });
  }
  renderFind();

  // ------------------------------------------------------------ CLIMB: a season, scrubbed by scroll
  const climbSec = $("[data-fl-climb]")!;
  const stackEl = $("[data-fl-stack]")!;
  const mnumEl = $("[data-fl-mnum]")!;
  const ratingEl = $("[data-fl-rating]")!;
  const tierEl = $("[data-fl-tier]")!;
  const boardEl = $("[data-fl-board]")!;
  const nextEl = $("[data-fl-next]")!;
  const nextBar = $("[data-fl-next-bar]")!;
  const levelEl = $("[data-fl-levelup]")!;
  // [opponent rating, opponent confirmed matches, won, ranked, score]
  const SEASON: Array<[number, number, boolean, boolean, string]> = [
    [1214, 4, true, true, "15–11, 13–15, 15–12"],
    [1236, 6, true, false, "21–17, 21–19"],
    [1262, 14, false, true, "12–15, 14–16"],
    [1247, 12, true, true, "15–13, 15–10"],
    [1198, 9, true, true, "15–9, 12–15, 15–11"],
    [1288, 20, true, true, "16–14, 15–13"],
    [1231, 11, false, true, "13–15, 15–12, 10–15"],
    [1243, 16, true, true, "15–12, 15–14"],
  ];
  const steps: Array<{ after: number; delta: number }> = [];
  {
    let r = 1200, n = 0;
    for (const [opp, om, won, ranked] of SEASON) {
      let d = 0;
      if (ranked) {
        const m = won ? matchDelta({ winner: r, loser: opp, winnerMatches: n, loserMatches: om }) : matchDelta({ winner: opp, loser: r, winnerMatches: om, loserMatches: n });
        d = won ? m.delta : -m.delta;
        n++;
      }
      r += d;
      steps.push({ after: r, delta: d });
    }
  }
  stackEl.innerHTML = SEASON.map(([opp, , won, ranked, score], i) => {
    const d = steps[i].delta;
    const chip = ranked ? `<span class="fl-delta ${d >= 0 ? "is-up" : "is-down"}">${d >= 0 ? "+" : "−"}${Math.abs(d)}</span>` : `<span class="fl-delta">No change</span>`;
    return `<article class="fl-mcard" data-fl-mcard="${i}"><p class="fl-mcard__k">Badminton · Singles · <span class="fl-pill ${ranked ? "fl-pill--ranked" : ""}">${ranked ? "Ranked" : "Casual"}</span></p><p class="fl-mcard__vs"><b>${won ? "Won" : "Lost"}</b> against ${fmt(opp)}</p><p class="fl-mcard__score">${score}</p><p class="fl-mcard__foot">${chip}</p></article>`;
  }).join("");
  const mcards = $$("[data-fl-mcard]");
  const others = [1312, 1274, 1251, 1233, 1219, 1207, 1188, 1176];
  const otherNames = ["Player 07", "Player 12", "Player 03", "Player 21", "Player 15", "Player 09", "Player 18", "Player 04"];
  boardEl.innerHTML = [...others.map((r, i) => ({ id: `p${i}`, r, who: otherNames[i] })), { id: "you", r: 1200, who: "You" }]
    .map((row) => `<li data-id="${row.id}" class="fl-row${row.id === "you" ? " is-you" : ""}"><span class="fl-row__rank"></span><span class="fl-row__dot"></span><span class="fl-row__who">${row.who}</span><span class="fl-row__tier"></span><span class="fl-row__r"></span></li>`)
    .join("");
  const rowEls = new Map($$("[data-id]").filter((el) => boardEl.contains(el)).map((el) => [el.dataset.id!, el]));
  let lastStep = -2, shownRating = 1200, levelTimer = 0;
  function renderClimb(step: number) {
    const you = step < 0 ? 1200 : steps[step].after;
    const rows = [...others.map((r, i) => ({ id: `p${i}`, r })), { id: "you", r: you }].sort((x, y) => y.r - x.r);
    const rowH = (rowEls.get("you")?.offsetHeight ?? 44) + 1;
    rows.forEach((row, i) => {
      const el = rowEls.get(row.id)!;
      const tier = tierFor(row.r).name;
      el.style.transform = `translateY(${i * rowH}px)`;
      (el.querySelector(".fl-row__rank") as HTMLElement).textContent = String(i + 1);
      (el.querySelector(".fl-row__dot") as HTMLElement).style.setProperty("--dot", TIER_COLOR[tier][1]);
      (el.querySelector(".fl-row__tier") as HTMLElement).textContent = tier;
      (el.querySelector(".fl-row__r") as HTMLElement).textContent = fmt(row.r);
    });
    boardEl.style.height = `${rows.length * rowH}px`;
    mcards.forEach((c, i) => {
      c.classList.toggle("is-now", i === step);
      c.classList.toggle("is-past", i < step);
      c.style.setProperty("--k", String(Math.max(0, step - i)));
    });
    mnumEl.textContent = String(Math.max(1, step + 1));
    const t = tierFor(you);
    tierEl.textContent = t.name;
    const idx = TIERS.findIndex((x) => x.name === t.name);
    const next = TIERS[idx + 1];
    if (next) {
      const lo = Number.isFinite(t.min) ? t.min : next.min - 100;
      nextEl.textContent = `Next tier: ${next.name} at ${fmt(next.min)}. ${fmt(next.min - you)} to go.`;
      nextBar.style.transform = `scaleX(${clamp((you - lo) / (next.min - lo)).toFixed(3)})`;
    }
    const prevTier = tierFor(shownRating).name;
    if (t.name !== prevTier && you > shownRating && !reduce) {
      levelEl.textContent = `Tier up: ${t.name}`;
      levelEl.classList.remove("is-on"); void levelEl.offsetWidth; levelEl.classList.add("is-on");
      clearTimeout(levelTimer);
      levelTimer = window.setTimeout(() => levelEl.classList.remove("is-on"), 1600);
    }
    // count the number toward its new value
    const from = shownRating;
    shownRating = you;
    if (reduce || from === you) { ratingEl.textContent = fmt(you); return; }
    const t0 = performance.now();
    const tickNum = (now: number) => {
      const k = clamp((now - t0) / 650);
      ratingEl.textContent = fmt(Math.round(lerp(from, you, 1 - Math.pow(1 - k, 3))));
      if (k < 1 && shownRating === you) requestAnimationFrame(tickNum);
    };
    requestAnimationFrame(tickNum);
  }

  // ------------------------------------------------------------ CLUB: an Americano rotation, scrubbed
  const clubSec = $("#club")!;
  const courtsEl = $("[data-fl-courts]")!;
  const roundEl = $("[data-fl-round]")!;
  const MIX = [1188, 1207, 1221, 1233, 1246, 1258, 1271, 1290]; // 8 players at a mixer, sample ratings
  // Americano: each round everyone gets a new partner (round-robin of pairings)
  const ROUNDS = [
    [[0, 7], [1, 6], [2, 5], [3, 4]],
    [[0, 6], [7, 5], [1, 4], [2, 3]],
    [[0, 5], [6, 4], [7, 3], [1, 2]],
  ];
  courtsEl.innerHTML = ROUNDS[0].map((_, c) => `<li class="fl-court"><span class="fl-court__n">Court ${c + 1}</span><span class="fl-court__pair" data-fl-pair="${c}"></span></li>`).join("");
  let lastRound = -1;
  function renderMixer(round: number) {
    if (round === lastRound) return;
    lastRound = round;
    roundEl.textContent = `Round ${round + 1}`;
    ROUNDS[round].forEach(([a, b], c) => {
      const el = courtsEl.querySelector<HTMLElement>(`[data-fl-pair="${c}"]`)!;
      const chip = (i: number) => `<span class="fl-mchip${i === 2 ? " is-you" : ""}" style="--dot:${TIER_COLOR[tierFor(MIX[i]).name][1]}">${i === 2 ? "You" : fmt(MIX[i])}</span>`;
      el.innerHTML = `${chip(a)}<span class="fl-court__amp">+</span>${chip(b)}`;
      if (!reduce) el.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: c * 60, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "backwards" });
    });
  }

  function tickSections() {
    if (!reduce) rail.style.transform = `translate3d(${(-railX(progressOf(findSec))).toFixed(1)}px, 0, 0)`;
    syncFindIndex();
    const cp = progressOf(climbSec);
    const step = cp <= 0.02 ? -1 : Math.min(SEASON.length - 1, Math.floor(seg(cp, 0.04, 0.9) * SEASON.length));
    if (step !== lastStep) { lastStep = step; renderClimb(step); }
    const mp = flowProgress(clubSec);
    renderMixer(mp < 0.42 ? 0 : mp < 0.58 ? 1 : 2);
  }
  renderClimb(-1);

  // ------------------------------------------------------------ sport -> CTA
  $$<HTMLInputElement>('input[name="fl-sport"]').forEach((r) =>
    on(r, "change", () => {
      root.querySelectorAll<HTMLAnchorElement>("[data-fl-cta-sport]").forEach((a) => (a.href = `/register?sport=${encodeURIComponent(r.value)}`));
    })
  );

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
