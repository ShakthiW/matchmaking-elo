"use client";
/* eslint-disable @next/next/no-img-element -- theme-swapped, art-directed photos */

import { useEffect, useRef, type ReactNode } from "react";
import Script from "next/script";
import { Monitor, Moon, Sun } from "lucide-react";
import "./scrollcraft.scoped.css";
import "./landing.css";
import { initLanding, type LandingHandle } from "./landing-runtime";
import { fmt, TIERS } from "./elo";
import robust from "./club-robust.json";

const IMG = "/landing/img";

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
          <a href="#hall" data-fl-jump="0.1">Blowouts</a>
          <a href="#hall" data-fl-jump="0.44">Ratings</a>
          <a href="#hall" data-fl-jump="0.66">Re-match</a>
          <a href="#count">Confirm</a>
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
              <p className="fl-hud__def">The favourite had under a 65% chance, in the model.</p>
            </div>

            <p className="fl-simtag">
              Simulated club: 24 members, 8 courts. Not Fiero data. Seed <b data-fl-seed>1204</b>.{" "}
              <button type="button" className="fl-link" data-fl-rerun>
                Run again
              </button>
            </p>

            {/* step cards */}
            <div className="fl-hero" data-sc-cue="0 0.085 0 0.04">
              <h1 className="fl-hero__title">Every game should be a close one.</h1>
              <p className="fl-hero__sub">
                Elo ratings and fair matchmaking for badminton, padel, pickleball and tennis in Colombo. Members 18+.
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
              <h2 className="fl-step__title">Fiero gives everyone a number.</h2>
              <p className="fl-step__body">
                Everyone starts at 1,200. Every confirmed game moves it. Ten weeks in, the club has sorted itself.
              </p>
              <p className="fl-step__meta">
                Week <span data-fl-week>0</span> of 10. Column height is each player&rsquo;s Elo.
              </p>
            </article>
            <article className="fl-step" data-sc-cue="0.64 0.73 0.05 0.04">
              <h2 className="fl-step__title">Now pair by rating.</h2>
            </article>
            <article className="fl-step" data-sc-cue="0.74 0.9 0.05 0.04">
              <h2 className="fl-step__title">Same people. Paired by rating.</h2>
              <p className="fl-step__body">One tap and Balanced pairings put players of similar Elo on the same court.</p>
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
              <p className="fl-verdict__proof">
                Across {robust.clubs} simulated clubs: {robust.fairRandomPct}% of games to {robust.fairMatchedPct}%.
              </p>
              <p className="fl-verdict__note">Upsets still happen. That&rsquo;s sport.</p>
            </div>
          </div>
        </section>

        {/* ============================================ HOW A GAME COUNTS */}
        <section id="count" className="fl-count" data-sc-act="flow">
          <div className="fl-count__head" data-sc-in>
            <h2 className="fl-h2">Both sides confirm. Then the numbers move.</h2>
            <p className="fl-lede">Only your opponent can confirm the score you play. No confirmation, no rating change.</p>
          </div>
          <div className="fl-count__grid">
            <div className="fl-panel fl-confirm" data-fl-confirm-card data-sc-in>
              <p className="fl-panel__k">Score submitted by your opponent</p>
              <table className="fl-sets">
                <caption className="fl-visually-hidden">Submitted score, game by game</caption>
                <thead>
                  <tr>
                    <th scope="col">Game</th>
                    <th scope="col">1</th>
                    <th scope="col">2</th>
                    <th scope="col">3</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">You</th>
                    <td className="is-win">15</td>
                    <td>13</td>
                    <td className="is-win">15</td>
                  </tr>
                  <tr>
                    <th scope="row">Opponent</th>
                    <td>11</td>
                    <td className="is-win">15</td>
                    <td>12</td>
                  </tr>
                </tbody>
              </table>
              <div className="fl-confirm__actions" data-fl-actions>
                <button type="button" className="fl-btn fl-btn--primary" data-fl-confirm>
                  Confirm
                </button>
                <button type="button" className="fl-btn fl-btn--ghost" data-fl-dispute>
                  Dispute
                </button>
              </div>
              <p className="fl-note" data-fl-dispute-note hidden>
                Disputed. The match goes to review and no rating moves until it&rsquo;s settled.
              </p>
              <div className="fl-confirm__result" data-fl-result>
                <p className="fl-gain">
                  <span data-fl-gain>+21</span>
                </p>
                <p className="fl-bignum">
                  <span data-fl-bignum>{fmt(1200)}</span>
                </p>
                <p className="fl-note">Earned, not entered. Your opponent loses exactly what you gain.</p>
              </div>
              <p className="fl-honest">Sample match. You 1,200 and your opponent 1,214, both provisional (K=40). Real Fiero Elo math.</p>
            </div>

            <form className="fl-panel fl-try" data-fl-try data-sc-in onSubmit={(e) => e.preventDefault()}>
              <p className="fl-panel__k">Try it: what is a game worth?</p>
              <label className="fl-field">
                <span>
                  Your Elo <output data-fl-out="you">1,221</output>
                </span>
                <input type="range" min={1000} max={1800} step={1} defaultValue={1221} data-fl-in="you" />
              </label>
              <label className="fl-field">
                <span>
                  Opponent&rsquo;s Elo <output data-fl-out="opp">1,400</output>
                </span>
                <input type="range" min={1000} max={1800} step={1} defaultValue={1400} data-fl-in="opp" />
              </label>
              <fieldset className="fl-seg">
                <legend>Opponent has played</legend>
                <label>
                  <input type="radio" name="fl-opp-status" value="new" />
                  <span>Under 10 games</span>
                </label>
                <label>
                  <input type="radio" name="fl-opp-status" value="est" defaultChecked />
                  <span>10 or more</span>
                </label>
              </fieldset>
              <div className="fl-try__out" aria-live="polite">
                <p>
                  Elo expects you to win <b data-fl-chance>27%</b> of the time.
                </p>
                <p className="fl-try__stakes">
                  <span className="fl-up">
                    Win <b data-fl-win>+24</b>
                  </span>
                  <span className="fl-down">
                    Lose <b data-fl-lose>−8</b>
                  </span>
                </p>
                <p className="fl-note">Upsets pay more. You stay provisional for your first 10 confirmed games.</p>
              </div>
            </form>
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
          <ul className="fl-features" data-sc-in data-sc-stagger="70">
            <li>
              <b>Club Mixers in one tap.</b> Balanced, Americano or King of the Court, with a waitlist and court costs split in LKR.
            </li>
            <li>
              <b>Doubles pairs</b> are ranked together, on their own ladder.
            </li>
            <li>
              <b>Knockouts</b> from 4 to 32 players, seeded by Elo, with brackets that update as scores are confirmed.
            </li>
            <li>
              <b>Four sports, one profile.</b> A separate rating for each, one tap to switch.
            </li>
          </ul>
        </section>

        {/* ============================================ JOIN */}
        <section id="join" className="fl-join" data-sc-act="flow">
          <div className="fl-join__photo" aria-hidden="true">
            <img src={`${IMG}/tea.webp`} alt="" width={1264} height={848} loading="lazy" />
          </div>
          <p className="fl-join__tea">Loser buys the tea.</p>
          <div className="fl-join__inner" data-sc-in data-sc-stagger="70">
            <h2 className="fl-h2 fl-h2--xl">What&rsquo;s your Fiero Elo?</h2>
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
              <legend>Pick your first sport. All four are live, Colombo first.</legend>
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
            <p className="fl-note">Members 18+. Approximate playing areas only, never your address.</p>
          </div>
          <footer className="fl-foot">
            <span className="fl-foot__mark">FIERO</span>
            <span>Play. Rank. Rise.</span>
            <span>Colombo</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
