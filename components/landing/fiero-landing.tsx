"use client";
/* eslint-disable @next/next/no-img-element -- theme-swapped, art-directed photos */

import { useEffect, useRef, type ReactNode } from "react";
import Script from "next/script";
import { Monitor, Moon, Sun } from "lucide-react";
import "./scrollcraft.scoped.css";
import "./landing.css";
import { initLanding, type LandingHandle } from "./landing-runtime";
import { fmt, TIERS } from "./elo";

const IMG = "/landing/img";

const SPORT_TABS = [
  { id: "badminton", name: "Badminton" },
  { id: "padel", name: "Padel" },
  { id: "pickleball", name: "Pickleball" },
  { id: "tennis", name: "Tennis" },
] as const;

const REASONS = [
  { title: "Just for fun.", body: "Your rating stays put. Play, laugh, go again.", ranked: false },
  { title: "Before a tournament.", body: "Sharpen up in ranked matches, then enter the knockout.", ranked: true },
  { title: "Getting back in form.", body: "Ease in with casual games. Switch to ranked when you feel ready.", ranked: false },
  { title: "To settle it.", body: "Challenge anyone you like and let the result speak.", ranked: true },
] as const;

export function SportIcon({ id }: { id: string }) {
  const common = { width: 28, height: 28, viewBox: "0 0 32 32", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (id === "padel")
    return (
      <svg {...common}>
        <path d="M16 3c5.5 0 9 3.6 9 8.6 0 5.4-4.3 9.4-9 9.4s-9-4-9-9.4C7 6.6 10.5 3 16 3Z" />
        <path d="M14 21h4l-.6 7.5a1.4 1.4 0 0 1-2.8 0Z" />
        <circle cx="13" cy="10" r=".9" fill="currentColor" /><circle cx="19" cy="10" r=".9" fill="currentColor" /><circle cx="16" cy="13.5" r=".9" fill="currentColor" /><circle cx="13" cy="16" r=".9" fill="currentColor" /><circle cx="19" cy="16" r=".9" fill="currentColor" />
      </svg>
    );
  if (id === "pickleball")
    return (
      <svg {...common}>
        <rect x="5" y="3" width="13" height="16" rx="5.5" />
        <path d="M10 19h3v8.2a1.5 1.5 0 0 1-3 0Z" />
        <circle cx="24" cy="22" r="5" />
        <circle cx="22.5" cy="20.5" r=".7" fill="currentColor" /><circle cx="25.5" cy="21.5" r=".7" fill="currentColor" /><circle cx="23.5" cy="24" r=".7" fill="currentColor" />
      </svg>
    );
  if (id === "tennis")
    return (
      <svg {...common}>
        <circle cx="16" cy="16" r="12" />
        <path d="M6.5 8.5c4.5 3 4.5 12 0 15M25.5 8.5c-4.5 3-4.5 12 0 15" />
      </svg>
    );
  return (
    <svg {...common}>
      <circle cx="16" cy="25" r="4" />
      <path d="M13 22 7 6M19 22l6-16M16 21V5M10.5 8.5c3.6-1.3 7.4-1.3 11 0" />
    </svg>
  );
}

function Wordmark() {
  return (
    <svg viewBox="12 12 42 40" width="24" height="24" aria-hidden="true">
      <path d="M19.5 36.2 L24.6 25.0 C26.4 21.3 29.2 19.6 33.4 19.6 H44.8 C46.4 19.6 47.9 18.8 50.8 16.9 L46.6 24.4 C45.4 26.2 43.9 26.8 41.4 26.8 H31.2 C28.5 26.8 26.8 28.0 25.4 30.3 L19.5 36.2 Z" fill="#CCFF00" />
      <path d="M15.8 47.0 L23.4 34.4 C25.2 31.4 27.6 30.1 31.2 30.1 H43.6 L39.2 37.8 H30.4 C29.0 37.8 28.2 38.4 27.5 39.6 L23.0 47.0 H15.8 Z" fill="#00D69B" />
      <path d="M18.6 47.0 L25.0 36.2 C26.3 34.0 28.0 33.0 30.8 33.0 H42.0 L40.6 35.4 H30.6 C28.9 35.4 27.8 36.1 26.8 37.8 L21.3 47.0 H18.6 Z" fill="#FFFFFF" />
    </svg>
  );
}

export function FieroLanding({
  heroCta,
  barCta,
  closeCta,
  headAuth,
}: {
  heroCta: ReactNode;
  barCta: ReactNode;
  closeCta: ReactNode;
  headAuth: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<LandingHandle | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    handleRef.current = initLanding(root);
    return () => {
      handleRef.current?.destroy();
      handleRef.current = null;
    };
  }, []);

  return (
    <div className="fiero-landing" ref={rootRef} data-fl-root>
      <Script src="/landing/scrollcraft.js" strategy="afterInteractive" onReady={() => handleRef.current?.engineReady()} />
      <div className="sc-grain" aria-hidden="true" />

      {/* ------------------------------------------------------------ top bar */}
      <header className="fl-bar">
        <a className="fl-bar__brand" href="#top" aria-label="Fiero, back to top">
          <Wordmark />
          <span>FIERO</span>
        </a>
        <nav className="fl-bar__chapters" aria-label="Chapters">
          <a href="#hall" data-fl-jump="0.3">Fair games</a>
          <a href="#find">Find</a>
          <a href="#play">Play</a>
          <a href="#climb">Climb</a>
          <a href="#club">Club</a>
        </nav>
        <div className="fl-bar__end">
          <div className="fl-theme" role="radiogroup" aria-label="Theme">
            <button type="button" role="radio" aria-checked="true" data-fl-scheme="system" aria-label="Match device" title="Match device">
              <Monitor size={15} aria-hidden="true" />
            </button>
            <button type="button" role="radio" aria-checked="false" data-fl-scheme="light" aria-label="Day" title="Day">
              <Sun size={15} aria-hidden="true" />
            </button>
            <button type="button" role="radio" aria-checked="false" data-fl-scheme="dark" aria-label="Floodlit" title="Floodlit">
              <Moon size={15} aria-hidden="true" />
            </button>
          </div>
          <div className="fl-bar__auth">{headAuth}</div>
          <div className="fl-bar__cta">{barCta}</div>
        </div>
      </header>

      <main id="top">
        {/* ============================================ THE HALL (sticky stage) */}
        <section id="hall" className="fl-hall" data-sc-act="pin" data-sc-span="7.2" data-fl-hall>
          <div data-sc-stage className="fl-hall__stage">
            <div className="fl-hall__fallback" aria-hidden="true" />
            <canvas className="fl-hall__canvas" data-fl-canvas aria-hidden="true" />
            <div className="fl-hall__shade" aria-hidden="true" />
            <div className="fl-overlay" data-fl-overlay aria-hidden="true">
              {Array.from({ length: 8 }, (_, i) => (
                <div className="fl-chip-court" data-fl-court={i} key={i}>
                  <span className="fl-chip-court__score" />
                  <span className="fl-chip-court__odds">
                    <i />
                  </span>
                </div>
              ))}
              <span className="fl-rating-tag" data-fl-rtag="0" />
              <span className="fl-rating-tag" data-fl-rtag="1" />
            </div>

            {/* HUD: the counter the story hinges on */}
            <div className="fl-hud" data-fl-hud>
              <p className="fl-hud__label">Games either side could win</p>
              <p className="fl-hud__value" aria-live="polite">
                <span data-fl-fair>0</span>
                <span className="fl-hud__of">/ 8</span>
              </p>
            </div>

            {/* step cards */}
            <div className="fl-hero" data-sc-cue="0 0.085 0 0.04">
              <h1 className="fl-hero__title">Every game should be a close one.</h1>
              <p className="fl-hero__sub">
                Find players at your level, play the sport you love, and climb the leaderboard. Badminton, padel, pickleball and tennis.
              </p>
              <div className="fl-cta-row">{heroCta}</div>
            </div>

            <article className="fl-step" data-sc-cue="0.1 0.29 0.05 0.04">
              <h2 className="fl-step__title">You know the score before the first serve.</h2>
              <p className="fl-step__body">
                Random partner, one court. This one finished <b data-fl-blowout>15 to 4</b>, and nobody had fun.
              </p>
            </article>
            <article className="fl-step" data-sc-cue="0.3 0.42 0.05 0.04">
              <h2 className="fl-step__title">Now the whole hall.</h2>
              <p className="fl-step__body">A typical club night: whoever turns up, paired at random. Watch the counter.</p>
            </article>
            <article className="fl-step" data-sc-cue="0.44 0.61 0.05 0.04">
              <h2 className="fl-step__title">Fiero gives everyone a rating.</h2>
              <p className="fl-step__body">
                Everyone starts at 1,200. Win and it goes up, lose and it comes down. Ten weeks in, the club has sorted itself.
              </p>
              <p className="fl-step__meta">
                Week <span data-fl-week>0</span> of 10. Taller means a higher rating.
              </p>
            </article>
            <article className="fl-step" data-sc-cue="0.64 0.73 0.05 0.04">
              <h2 className="fl-step__title">Now pair by rating.</h2>
            </article>
            <article className="fl-step" data-sc-cue="0.74 0.9 0.05 0.04">
              <h2 className="fl-step__title">Same people. Paired by rating.</h2>
              <p className="fl-step__body">One tap puts players of a similar level on the same court.</p>
            </article>
            <div className="fl-verdict" data-sc-cue="0.9 0.999 0.05 0.02" aria-live="polite">
              <p className="fl-verdict__k">Games either side could win</p>
              <p className="fl-verdict__big">
                <span data-fl-v-before>2</span>
                <svg viewBox="0 0 48 24" aria-hidden="true">
                  <path d="M2 12h40m-10-9 10 9-10 9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="fl-visually-hidden">became</span>
                <span data-fl-v-after>5</span>
                <span className="fl-verdict__of">of 8</span>
              </p>
              <p className="fl-verdict__note">Upsets still happen. That&rsquo;s sport.</p>
            </div>
          </div>
        </section>

        {/* ============================================ FIND (pan: the sports, sideways) */}
        <section id="find" className="fl-find" data-sc-act="pin" data-sc-span="3.8" data-fl-find>
          <div data-sc-stage className="fl-find__stage">
            <div className="fl-find__bar">
              <div className="fl-find__index" role="tablist" aria-label="Sports">
                {SPORT_TABS.map((sp, i) => (
                  <button key={sp.id} type="button" role="tab" aria-selected={i === 0} aria-controls={`fl-panel-${sp.id}`} className="fl-sporttab" data-fl-sport-tab={sp.id}>
                    <SportIcon id={sp.id} />
                    <span>{sp.name}</span>
                  </button>
                ))}
              </div>
              <div className="fl-seg fl-seg--tight" role="radiogroup" aria-label="Format">
                <label>
                  <input type="radio" name="fl-format" value="singles" defaultChecked />
                  <span>1v1 singles</span>
                </label>
                <label>
                  <input type="radio" name="fl-format" value="doubles" />
                  <span>2v2 doubles</span>
                </label>
              </div>
            </div>
            <div className="fl-rail" data-fl-rail>
              <div className="fl-rail__lead">
                <h2 className="fl-h2">Find someone to play. Any sport, singles or doubles.</h2>
                <p className="fl-lede">Pick a sport and a format. Fiero finds players at your level.</p>
              </div>
              {SPORT_TABS.map((sp) => (
                <article key={sp.id} id={`fl-panel-${sp.id}`} className="fl-sportpanel" data-fl-sport-panel={sp.id} aria-label={sp.name}>
                  <div className="fl-sportpanel__card">
                    <div className="fl-sportcard__icon">
                      <SportIcon id={sp.id} />
                    </div>
                    <h3 className="fl-sportcard__name">{sp.name}</h3>
                    <p className="fl-sportcard__k">Ranked formats</p>
                    <ul className="fl-sportcard__formats" data-fl-ranked={sp.id} />
                    <p className="fl-sportcard__k">Just for fun</p>
                    <p className="fl-sportcard__casual" data-fl-casual={sp.id} />
                  </div>
                  <div className="fl-sportpanel__people">
                    <p className="fl-discover__meta" data-fl-meta={sp.id} />
                    <ul className="fl-discover__list" data-fl-list={sp.id} aria-live="polite" />
                  </div>
                </article>
              ))}
              <div className="fl-rail__end">
                <p className="fl-rail__endline">Send a challenge.<br />Go play.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================ PLAY (reveal bands) */}
        <section id="play" className="fl-play" data-sc-act="flow">
          <div className="fl-sechead" data-sc-in>
            <h2 className="fl-h2">Play for any reason.</h2>
            <p className="fl-lede">Every match is yours to make count, or not.</p>
          </div>
          <ol className="fl-bands">
            {REASONS.map((r, i) => (
              <li key={r.title} className={`fl-band ${i % 2 ? "fl-band--dark" : ""}`}>
                <div data-sc-reveal={i % 2 ? "right" : "left"} data-sc-reveal-at={`${(0.16 + i * 0.05).toFixed(2)} ${(0.3 + i * 0.05).toFixed(2)}`} className="fl-band__inner">
                  <h3 className="fl-band__title">{r.title}</h3>
                  <p className="fl-band__body">{r.body}</p>
                  <figure className="fl-band__spark" aria-label={r.ranked ? "Ranked: your rating moves" : "Casual: your rating stays put"}>
                    <svg viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true">
                      <path d={r.ranked ? (i === 1 ? "M2 32 L30 26 L52 29 L76 18 L98 14 L118 6" : "M2 30 L26 31 L50 22 L74 24 L96 12 L118 9") : "M2 22 L118 22"} />
                    </svg>
                    <figcaption>
                      <span className={`fl-pill ${r.ranked ? "fl-pill--ranked" : ""}`}>{r.ranked ? "Ranked" : "Casual"}</span>
                      {r.ranked ? "Your rating moves" : "Rating stays put"}
                    </figcaption>
                  </figure>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ============================================ CLIMB (pin: a season, scrubbed) */}
        <section id="climb" className="fl-climb" data-sc-act="pin" data-sc-span="2.6" data-fl-climb>
          <div data-sc-stage className="fl-climb__stage">
            <div className="fl-climb__head">
              <h2 className="fl-h2">Climb it like a game.</h2>
              <p className="fl-lede">Every result moves you up or down. Scroll through a season.</p>
            </div>
            <div className="fl-climb__grid">
              <div className="fl-season" aria-live="polite">
                <p className="fl-season__k">
                  Match <b data-fl-mnum>1</b> of 8
                </p>
                <div className="fl-season__stack" data-fl-stack />
                <div className="fl-season__now">
                  <span className="fl-season__label">Your rating</span>
                  <span className="fl-season__num" data-fl-rating>1,200</span>
                  <span className="fl-season__tier" data-fl-tier>Club Contender</span>
                </div>
                <div className="fl-next">
                  <p data-fl-next>Next tier: Club Striker at 1,250</p>
                  <div className="fl-next__bar">
                    <i data-fl-next-bar />
                  </div>
                </div>
                <p className="fl-levelup" data-fl-levelup aria-hidden="true">
                  Tier up: Club Striker
                </p>
              </div>
              <div className="fl-panel fl-board">
                <p className="fl-board__k">Leaderboard · Badminton singles</p>
                <ol className="fl-board__list" data-fl-board />
              </div>
            </div>
          </div>
        </section>

        {/* ============================================ THE CLUB */}
        <section id="club" className="fl-club" data-sc-act="flow">
          <figure className="fl-club__hero">
            <div data-sc-reveal="up" data-sc-reveal-at="0 0.22">
              <img src={`${IMG}/mixer.webp`} alt="Players laughing courtside between games at a club mixer night" width={1264} height={848} loading="lazy" />
            </div>
            <figcaption className="fl-club__title">
              <h2 className="fl-h2">Competition is how you meet people.</h2>
            </figcaption>
          </figure>
          <div className="fl-club__body">
          <div className="fl-mixer" data-fl-mixer aria-label="An Americano mixer: partners change every round">
            <p className="fl-mixer__k">
              Americano mixer <b data-fl-round>Round 1</b>
            </p>
            <ol className="fl-mixer__courts" data-fl-courts />
            <p className="fl-honest">New partner every round.</p>
          </div>
          <ul className="fl-features" data-sc-in data-sc-stagger="70">
            <li>
              <b>Club Mixers in one tap.</b> Balanced, Americano or King of the Court, with court costs split for you.
            </li>
            <li>
              <b>Doubles pairs</b> are ranked together, on their own ladder.
            </li>
            <li>
              <b>Knockouts</b> from 4 to 32 players, with a live bracket.
            </li>
            <li>
              <b>Four sports, one profile.</b> A separate rating for each, one tap to switch.
            </li>
          </ul>
          </div>
        </section>

        {/* ============================================ JOIN */}
        <section id="join" className="fl-join" data-sc-act="flow">
          <div className="fl-join__photo" aria-hidden="true">
            <img src={`${IMG}/tea.webp`} alt="" width={1264} height={848} loading="lazy" />
          </div>
          <p className="fl-join__tea">Loser buys the tea.</p>
          <div className="fl-join__inner" data-sc-in data-sc-stagger="70">
            <h2 className="fl-h2 fl-h2--xl">
              <span className="fl-line">What&rsquo;s your</span> <span className="fl-line">Fiero rating?</span>
            </h2>
            <ol className="fl-tiers" aria-label="The six tiers">
              {TIERS.map((t) => (
                <li key={t.name} className="fl-tier" data-fl-tier-chip={t.name}>
                  <b>{t.name}</b>
                  <span>
                    {t.min === -Infinity ? `under ${fmt(1150)}` : t.max === Infinity ? `${fmt(t.min)}+` : `${fmt(t.min)} to ${fmt(t.max)}`}
                  </span>
                </li>
              ))}
            </ol>
            <fieldset className="fl-sports">
              <legend>Pick your first sport.</legend>
              {[
                ["badminton", "Badminton"],
                ["padel", "Padel"],
                ["pickleball", "Pickleball"],
                ["tennis", "Tennis"],
              ].map(([id, label], i) => (
                <label key={id} className="fl-sport">
                  <input type="radio" name="fl-sport" value={id} defaultChecked={i === 0} />
                  <span>{label}</span>
                </label>
              ))}
            </fieldset>
            <div className="fl-cta-row">{closeCta}</div>
          </div>
          <footer className="fl-foot">
            <span className="fl-foot__mark">FIERO</span>
            <span>Play. Rank. Rise.</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
