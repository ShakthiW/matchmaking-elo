# Fiero — Brand Guidelines & Visual Asset Kit

**Fiero** *(Italian / game-psychology: the electric rush of triumph after conquering a hard-fought challenge)* is a global all-sports competitive Elo & social matchmaking platform — launching with **Badminton in Colombo** and expanding across racket, court, and competitive sports worldwide.

- **Tagline:** *Play. Rank. Rise.*
- **Community Shorthand:** *"What's your Fiero rating?"* · *"Log it on Fiero!"*
- **Wording:** players see "rating", never "Elo". See `docs/prd.md` section 0.1.
- **Recommended Global Domains:** `joinfiero.com` / `usefiero.com`

---

## 1. Logo System ("Kinetic F-Spark")

The **Fiero** emblem is a sport-agnostic, forward-leaning geometric `F` built from two kinetic speed-ribbons:
- **Lower Track Ribbon:** Pro Arena Teal (`#00D69B`) bisected by a pure white (`#FFFFFF`) inner lane stripe.
- **Upper Victory Flame:** Electric Volt-Lime (`#CCFF00`) sweeping forward and upward into a sharp triumph tip.
- **Container / Canvas:** Deep Stadium Teal (`#072B24`) rounded square with generous safe padding for crisp legibility down to `16×16` pixels.

### Committed Brand Assets
| File | Format & Size | Usage |
| --- | --- | --- |
| `app/icon.svg` | Vector SVG (`64×64` viewBox) | Primary scalable browser tab favicon |
| `app/favicon.ico` | Multi-size ICO (`16/32/48px`) | Legacy browser & bookmark favicon |
| `app/apple-icon.png` | PNG (`180×180`) | iOS Home Screen app icon |
| `app/opengraph-image.png` | PNG (`1200×630`) | Rich WhatsApp, X, & social link previews |
| `public/icons/icon-192.png` | PNG (`192×192`) | Android / PWA manifest icon |
| `public/icons/icon-512.png` | PNG (`512×512`) | PWA splash screen & store listing |
| `public/brand/fiero-mark.svg` | Vector SVG | Standalone UI/web emblem |
| `public/brand/fiero-logo-full.svg` | Vector SVG (`280×76`) | Scalable horizontal lockup (`FIERO`) |
| `public/brand/fiero-logo-full.png` | High-res PNG | Print banners, decks, QR standees |
| `components/ui/brand-mark.tsx` | React SVG Component | In-app navbar, login, register & profile mark |

---

## 2. Color System ("Electric Court")

| Semantic Token | Light Court | Dark Arena | Usage |
| --- | --- | --- | --- |
| **Arena Canvas** (`--background`) | `#F3F7F5` | `#061116` | Page background |
| **Elevated Card** (`--surface`) | `#FFFFFF` | `#0D1C24` | Cards, tables, forms |
| **Stadium Hero** (`--hero`) | `#072B24` | `#0A252B` | Floodlit hero banners & scorecards |
| **Pro Arena Teal** (`--court`) | `#008F6B` | `#00D69B` | Primary actions, active nav, wins |
| **Shuttle Volt-Lime** (`--volt`) | `#C4F500` *(on `#0B1F17`)* | `#CCFF00` *(on `#071B12`)* | `+Elo` badges, Tier pills, featured hero CTAs |
| **Smash Coral** (`--smash`) | `#E03A1E` | `#FF6347` | Ranked stakes, unread alerts, losses, disputes |
| **Trophy Gold** (`--trophy`) | `#B87200` | `#FBBF24` | `#1` podium crowns, Season badges, cost splits |

---

## 3. Typography & Rank Tiers

- **Primary Font:** `Geist` (`800`–`900` for headings & `tabular-nums` Elo figures; `600`–`700` for buttons/tabs).
- **Monospace:** `Geist Mono` (`K=40`, immutable Elo ledger numbers).
- **Wordmark Treatment:** Bold italic uppercase **`FIERO`** (`font-black italic tracking-wide`).
- **6-Tier Elo Progression:**
  1. `Court Rookie` (< 1,150)
  2. `Club Contender` (1,150 – 1,249)
  3. `Club Striker` (1,250 – 1,399)
  4. `District Smasher` (1,400 – 1,549)
  5. `Colombo Elite` (1,550 – 1,699)
  6. `Shuttle Master` (1,700+)

