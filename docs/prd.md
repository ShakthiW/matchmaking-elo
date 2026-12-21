# Product Requirements Document (PRD)
# Fiero: Racket Sports Rating & Matchmaking Platform

**Product name:** Fiero (working title was "Project Rally")  
**Tagline:** Play. Rank. Rise.  
**Product category:** Sports Tech / Social Competition / Matchmaking  
**Initial market:** Sri Lanka, starting with the Colombo district  
**Sports:** Badminton first; padel, pickleball and tennis are also live  
**Primary platforms:** Web App (PWA); native mobile app later  
**Product stage:** Pilot build  
**Last updated:** 20 December 2026

---

# 0. Status at a glance (December 2026)

This PRD started as a badminton-only plan. The build has since gone further than the original MVP: four sports, doubles, club sessions ("mixers") and knockout tournaments are all implemented. Sections below are updated where the product changed; section 16 lists what is built, partial and not started.

| Area | Status |
|---|---|
| Accounts, onboarding, 18+ check, PDPA consent | Built (email and password only) |
| Player discovery and weighted matchmaking | Built |
| Challenges, open matches, scheduling | Built |
| Score recording, mutual confirmation, disputes | Built |
| Rating engine (Elo, provisional period, ledger, idempotent) | Built, for singles and doubles in all four sports |
| Leaderboards (nearby, city, district, national; established, active, provisional) | Built, including doubles pair leaderboards |
| Club sessions: RSVP, waitlist, cost splits, chat, mixer pairings | Built (beyond original MVP) |
| Squads (groups) | Built |
| Knockout tournaments (4 to 32 draw, rating-seeded) | Built (originally "Could have") |
| Admin: disputes, rating adjustments, audit log, user status | Built |
| In-app notifications | Built |
| Match chat (live, opens on accepted challenge, closes 48h after the match) | Built (see `docs/community.md`) |
| Marketing landing page | Built |
| Google sign-in, phone verification | Not started (database fields only) |
| Push notifications | Built for chat messages (Web Push); other alerts are in-app only |
| Achievements, friends and following, seasonal leaderboards | Not started |

## 0.1 Language rules for anything players see

- Say **"rating"**, not "Elo", in the app and marketing. Elo is the method, not the brand word. Examples: "Get your rating", "What's your Fiero rating?"
- Marketing copy does not mention "18+". The only age statement is the required sign-up tick box: "By ticking this, I confirm I'm 18 or older." The backend still enforces the rule from date of birth.
- Marketing copy avoids location specifics and technical explanations of how the system works. Inside the app, real place names (playing areas, venues, the city leaderboard) are fine because they are data.
- Sample or demo people are shown as "Player 07" style names, never real-sounding names or places.

---

# 1. Executive Summary

## 1.1 Product Vision

Build a platform that makes playing racket sports more accessible, social and competitive by connecting players, facilitating matches and creating a structured ranking ecosystem. Badminton is the launch sport; padel, pickleball and tennis run on the same foundation.

The platform allows players to discover partners and opponents based on skill level, location, availability and playing preferences, for singles (1v1) or doubles (2v2).

Players can arrange matches, record scores, receive rating updates and compete against other players through geographical and category-based leaderboards.

The long-term vision is to establish a competitive identity for amateur sports players, starting in Sri Lanka and eventually expanding into more sports and international markets.

Players come for different reasons, and the product supports all of them: playing just for fun (casual, no rating change), sharpening up before a tournament, getting back in form, or settling a rivalry. Ranked play turns the rating and leaderboard into a game players climb.

## 1.2 The Problem

Finding someone to play badminton with is relatively easy when someone already has an established group of friends.

However, several problems exist:

- Finding someone with a similar playing ability is difficult.
- Players often have to compromise on their competitive experience because their available friends are not at the same skill level.
- There is no centralized platform for discovering badminton players nearby.
- Casual players have limited opportunities to measure their progress against other players.
- Match results are rarely recorded in a structured and publicly accessible way.
- There is no widely accessible competitive ranking ecosystem for everyday amateur badminton players.
- Players who want to improve have difficulty finding appropriately challenging opponents.

The product aims to address these problems through matchmaking, competitive ratings and community-driven engagement.

## 1.3 The Solution

A multi-sport platform (badminton, padel, pickleball, tennis) where players can:

1. Create a player profile and pick their sports.
2. Establish an initial skill level.
3. Discover players nearby, for singles or doubles.
4. Challenge players, find practice partners or post an open match.
5. Arrange matches and agree on venues.
6. Record match results using each sport's scoring format.
7. Build an Elo-based rating, separate per sport and per format.
8. Climb local and national leaderboards.
9. Join squads, club sessions ("mixers") and knockout tournaments.

The platform should support both ranked competitive matches and unranked casual practice sessions.

---

# 2. Product Strategy

## 2.1 Product Positioning

**A competitive social network for badminton players.**

The product combines elements of:

- Chess.com – competitive ratings and rankings.
- Strava – activity history and personal progress.
- Sports matchmaking platforms – player discovery and scheduling.
- Social networks – player profiles, communities and connections.
- Tournament management systems – structured competitions.

The differentiation is the combination of these capabilities in a single badminton-focused experience.

## 2.2 Target Audience

### Primary audience: Amateur badminton players

People who regularly play badminton recreationally and want to find players at similar skill levels.

Typical characteristics:
- Play once or several times per week.
- Have access to badminton courts.
- Want competitive games.
- Are interested in improving their game.
- Want to discover new opponents.

### Secondary audience: Competitive amateur players

Players who already have considerable experience and want to compete against stronger opponents.

Their interests include:
- Ranking progression.
- Competitive matchmaking.
- Performance statistics.
- Local competitions.
- Recognition within the badminton community.

### Third audience: Beginners and casual players

People who have recently started playing badminton.

Their interests include:
- Finding beginner-friendly partners.
- Learning the game.
- Joining recreational groups.
- Participating without the pressure of rankings.

### Future audience: Clubs and sports facilities

Badminton clubs and court operators could eventually use the platform to:

- Organize tournaments.
- Create player communities.
- Promote events.
- Discover potential members.
- Manage local competitions.

## 2.3 Product Principles

The following principles should guide product decisions.

**1. Real-world activity first**

The platform should encourage actual badminton sessions rather than maximizing time spent browsing the application.

**2. Fair competition**

Ratings should reflect actual competitive performance and discourage manipulation.

**3. Low-friction experience**

Finding an opponent and recording a result should be simple.

**4. Inclusive competition**

Beginners, recreational players and advanced players should all have a place within the platform.

**5. Trust and accountability**

Match results, player identities and competitive records should have appropriate verification mechanisms.

**6. Community-driven growth**

Local badminton communities should become the foundation for acquiring and retaining users.

---

# 3. Core Product Modules

The product will consist of the following primary modules:

1. Authentication and onboarding.
2. Player profiles.
3. Player skill and rating management.
4. Player discovery and matchmaking.
5. Challenges and invitations.
6. Match scheduling.
7. Match management and score recording.
8. Rating calculation engine.
9. Leaderboards.
10. Player statistics and achievements.
11. Notifications.
12. Community management.
13. Administration and moderation.

The MVP should prioritize modules 1–9, with basic player statistics and administrative functionality included.

---

# 4. User Onboarding and Player Profiles

## 4.1 Registration

Users should be able to create accounts using:

- Email and password. **(Built.)**
- Google authentication. **(Not started; database field exists.)**
- Phone number verification. **(Not started; database fields exist.)**

Phone verification should be encouraged to improve account authenticity.

Sign-up currently collects date of birth (the backend rejects anyone under 18), a required "I confirm I'm 18 or older" tick box, and consent under Sri Lanka's Personal Data Protection Act (PDPA).

## 4.2 Onboarding Flow

The onboarding experience should collect the information necessary to establish a useful player profile.

Required information:

- Display name.
- Profile picture or avatar.
- Date of birth.
- Gender (optional, where relevant to user-selected matchmaking preferences).
- City or preferred playing area.
- Preferred playing locations.
- Badminton playing experience.
- Preferred match format.
- Typical availability.

## 4.3 Skill Assessment

Users should complete an initial skill assessment.

The objective is to place new users into reasonably appropriate matchmaking pools before they have established competitive ratings.

Suggested skill categories:

| Level | Description |
|---|---|
| Beginner | Recently started playing |
| Recreational | Understands the game and plays occasionally |
| Intermediate | Comfortable with competitive recreational games |
| Advanced | Experienced player with strong technical ability |
| Competitive | Regularly participates in organized competition |

These categories are initial onboarding indicators, not permanent ratings.

Actual ratings should be established through match results.

## 4.4 Player Profile

Every user should have a public player profile.

Profile information:

- Profile picture.
- Display name.
- Preferred playing area.
- Current badminton rating.
- Current ranking.
- Total ranked matches.
- Wins and losses.
- Win percentage.
- Recent match history.
- Playing experience.
- Preferred match format.
- Achievements.

Users should be able to control the visibility of personal information.

Precise residential locations and live location tracking should never be exposed on public profiles.

---

# 5. Player Discovery and Matchmaking

This is one of the most important modules in the product.

The objective is to help users find appropriate opponents without having to depend on existing social connections.

## 5.1 Player Discovery

Users should be able to browse players based on:

- Current rating.
- Approximate distance.
- Preferred playing area.
- Availability.
- Singles or doubles preference.
- Experience category.
- Ranked or casual match preference.

The discovery interface should prioritize players who are both geographically accessible and competitively compatible.

## 5.2 Matchmaking Algorithm

The matchmaking engine should calculate a compatibility score using multiple factors.

Suggested weighting for an initial implementation:

| Factor | Weight |
|---|---:|
| Rating compatibility | 40% |
| Geographic proximity | 25% |
| Availability overlap | 20% |
| Playing preferences | 15% |

These are starting assumptions and should be adjusted using actual user behavior.

The system should not simply return the closest player.

It should prioritize people who are reasonably close in skill and available at similar times.

## 5.3 Matchmaking Modes

Three matchmaking modes should be available.

### A. Competitive opponent

Find someone around the player's current rating.

The system should prioritize similarly rated players but allow users to challenge higher-ranked opponents.

### B. Practice partner

Find someone who wants to practice rather than compete.

This match type does not affect competitive ratings.

### C. Open challenge

A user publishes a match request that other players can discover and accept.

An open challenge should include:

- Match format.
- Preferred date.
- Preferred time.
- Playing location or preferred area.
- Ranked or casual status.
- Optional description.

### D. Quick challenge (built December 2026)

For two players who meet at the court and want to play now. The challenger taps **Quick challenge** (Home and Matches), picks the sport, switches **Rated** on or off, chooses "Now" or a later time, and can add a place and a short note. Fiero then shows a large QR code, plus Share, WhatsApp and Copy link for the same link (`/c/<code>`).

- **Private.** A quick challenge is never listed on Discover. Only someone with the code or link can see it. The first signed-in player who accepts gets the match. Players who have blocked each other can't accept.
- **Works for newcomers.** The link opens without an account and shows who is challenging, the sport, rated or casual, when and where. "Create a free account to accept" goes through sign-up and onboarding, then back to the challenge.
- **Link previews.** Shared links show a share card: "<Player> challenges you", the sport, rated or casual, and the challenger's rating.
- **Accepting** creates the match and opens the match chat, just as accepting any challenge does. The challenger's QR screen moves to the match on its own.
- **Lifetime.** The link stays open for 24 hours, or until 2 hours after the start time if that is later, and never more than 7 days. The challenger can cancel it from the QR screen.
- Singles only in v1, with the sport's standard scoring. Later this becomes **Challenge a friend** (community.md 5.3): the same card, sent straight to a friend instead of shown as a QR code.

## 5.4 Challenge System

Users should be able to send challenges directly to other players.

A challenge contains:

- Challenger.
- Opponent.
- Match format.
- Proposed date.
- Proposed time.
- Proposed venue.
- Match type.
- Optional message.

The recipient can:

- Accept.
- Reject.
- Suggest another time.
- Suggest another venue.

Once both parties agree, the match moves to the scheduled state.

---

# 6. Match Scheduling and Management

## 6.1 Match Scheduling

Once a challenge is accepted, the system should create a scheduled match.

Match details:

- Match ID.
- Participants.
- Sport.
- Match format.
- Date.
- Start time.
- Venue.
- Ranked/unranked status.
- Match status.

The platform should initially facilitate agreement on a venue rather than directly booking courts.

Actual court reservations can be introduced through venue integrations in a later phase.

## 6.2 Match Lifecycle

Every match should follow a structured lifecycle.

1. Proposed.
2. Accepted.
3. Scheduled.
4. Ready to play.
5. In progress.
6. Result submitted.
7. Awaiting confirmation.
8. Confirmed.
9. Rating processed.

Additional terminal states:

- Cancelled.
- Expired.
- Disputed.
- Abandoned.

The system must not update ratings for unconfirmed matches.

## 6.3 Match Recording

The MVP should support manual score recording.

For badminton singles, the default format should be best of three games.

Example:

| Game | Player A | Player B |
|---|---:|---:|
| 1 | 21 | 18 |
| 2 | 17 | 21 |
| 3 | 21 | 15 |

Final result: Player A wins 2–1.

The scoring interface should support:

- Adding game scores.
- Editing scores before submission.
- Automatically determining the winner.
- Recording match duration.
- Recording optional notes.
- Submitting the result.

The scoring system should be configurable to accommodate official badminton scoring rules and approved match formats.

## 6.4 Result Confirmation

To prevent incorrect results from affecting ratings:

1. Either player submits the result.
2. The opponent receives a notification.
3. The opponent reviews the scores.
4. The opponent accepts or disputes the result.
5. Once accepted, the match becomes official.
6. The rating engine processes the result.

If the opponent does not respond within a configurable period, the result should remain pending or enter an administrative review process.

Silence should not automatically be treated as confirmation.

## 6.5 Match Disputes

Users should be able to dispute submitted results.

A dispute should include:

- Match ID.
- Disputing user.
- Reason.
- Optional explanation.
- Supporting evidence where appropriate.

Administrators should be able to review disputed matches and decide whether to confirm, reject or invalidate the result.

All administrative rating adjustments must be logged.

---

# 7. Competitive Rating Engine

This is the defining feature of the product.

The goal is to create a competitive rating system inspired by Chess Elo that reflects a player's relative badminton ability.

## 7.1 Rating Philosophy

A player's rating should be determined primarily by:

- Their current rating.
- Their opponent's rating.
- The expected result.
- The actual result.
- The reliability of their existing rating.

The system should reward unexpected victories and account for expected defeats.

A player defeating a significantly stronger opponent should gain more rating points than defeating a much weaker opponent.

Likewise, losing against a significantly weaker opponent should result in a larger rating reduction.

## 7.2 Initial Algorithm

For the MVP, implement a configurable Elo-based algorithm.

Expected score:

E(A) = 1 / (1 + 10^((R(B) - R(A))/400))

Rating update:

R'(A) = R(A) + K × (S(A) - E(A))

Where:

- R(A): Player A's current rating.
- R(B): Opponent's current rating.
- E(A): Expected score.
- S(A): Actual result.
- K: Rating adjustment factor.

For singles matches:

- Win = 1.
- Loss = 0.

The rating changes should be calculated for both participants using the same match outcome.

The rating system should be zero-sum for a standard two-player Elo match.

## 7.3 Provisional Ratings

New players should begin with a provisional rating.

Suggested approach:

| Stage | Rating behavior |
|---|---|
| Initial registration | Provisional starting rating |
| First 5 matches | Higher K-factor |
| Matches 6–15 | Gradually reduced K-factor |
| Established player | Standard K-factor |

The initial rating and K-factor should be configurable.

The system should also track rating confidence or uncertainty.

A future iteration could introduce Glicko-2, which is particularly useful when players have inconsistent match activity.

## 7.4 Rating Categories

Each sport and each competitive format has an independent rating. **(Built.)**

Implemented:

- Singles rating, per sport (badminton, padel, pickleball, tennis).
- Doubles rating, per sport, plus leaderboards for fixed doubles pairs.

Future formats:

- Mixed doubles rating.

A player's singles rating is never determined by doubles results, and a badminton rating never affects a tennis rating.

## 7.5 Score Margin

**Changed 20 December 2026.** The winner still decides the direction of the change, but the scoreline now adjusts its size a little.

- Add up the points (or games, in tennis and padel) each side won across the whole match.
- The closer the split, the smaller the change. The more one-sided, the bigger.
- The multiplier runs from ×0.8 (closest) to ×1.2 (winning about 75% or more of all points). Most results land near ×1.
- It applies to winner and loser alike, so ratings stay zero-sum.

| Result | Multiplier | Equal established players (normally ±12) |
|---|---|---|
| 15–13, 15–13 | ×0.86 | ±10 |
| 15–10, 15–10 | ×0.96 | ±12 |
| 15–5, 15–5 | ×1.20 | ±14 |
| 7–6, 7–6 (tennis) | ×0.86 | ±10 |

Why it stays small: both players confirm the score, but a large bonus would still reward running up the score or agreeing a lopsided result. A 20% cap keeps that incentive weak. The match page shows the multiplier used.

Settings live per format in `elo_config` (`margin_weight` 0.2, `margin_full_at` 0.5). Setting `margin_weight` to 0 turns it off. Matches settled before the change keep their original numbers.

## 7.6 Rating History

Users should be able to view:

- Current rating.
- Highest rating achieved.
- Rating before each match.
- Rating change after each match.
- Rating progression over time.
- Current provisional or established status.

A rating progression graph should be available on the player profile.

## 7.7 Anti-Manipulation Measures

The rating engine must account for:

- Repeated matches between the same players.
- Suspiciously frequent match results.
- Multiple accounts.
- Coordinated rating manipulation.
- Disputed match histories.
- Unusual rating changes.

Repeated matches should not automatically be prohibited, but suspicious patterns should be flagged for review.

---

# 8. Leaderboards and Rankings

The leaderboard system should give users a reason to continue playing and improving.

## 8.1 Leaderboard Categories

The following leaderboards should be available.

**Geographical rankings**
- Nearby players.
- City rankings.
- District rankings.
- National rankings.

**Social rankings**
- Friends.
- Community members.

**Competitive rankings**
- Overall rating.
- Monthly performance.
- Seasonal competitions.

**Age categories**
- Age-group leaderboards.
- Appropriate age-based competitive categories.

Age categories must be designed with appropriate safeguarding and privacy controls, especially for younger users.

## 8.2 Leaderboard Information

Each leaderboard entry should display:

- Rank.
- Player name.
- Profile picture.
- Current rating.
- Number of ranked matches.
- Recent performance.

Users should be able to see their own position even when they are outside the top-ranking positions.

## 8.3 Ranking Eligibility

A player should meet minimum activity requirements before appearing on certain leaderboards.

For example:

- Minimum number of confirmed ranked matches.
- Recent activity within a configurable period.
- No unresolved competitive disputes.

The system should distinguish between an established rating and a provisional rating.

## 8.4 Seasonal Rankings

Introduce monthly and quarterly leaderboards.

Players can compete for seasonal recognition without losing their lifetime competitive history.

Lifetime ratings should remain separate from seasonal achievements.

---

# 9. Player Statistics and Achievements

The player profile should gradually evolve into a competitive performance dashboard.

## 9.1 Statistics

Display:

- Total ranked matches.
- Wins.
- Losses.
- Win percentage.
- Current rating.
- Highest rating.
- Current ranking.
- Recent form.
- Matches played per month.
- Average match duration.

## 9.2 Achievements

Initial achievement categories:

| Achievement | Condition |
|---|---|
| First Match | Complete first ranked match |
| Getting Started | Complete 10 ranked matches |
| First Victory | Win first ranked match |
| Winning Streak | Win 5 consecutive matches |
| Rising Player | Achieve a rating milestone |
| Giant Killer | Defeat a significantly higher-rated player |
| Local Top 100 | Enter the city top 100 |

Achievements should be earned through verified activity rather than purchased.

---

# 10. Communities and Social Features

Communities should help create local network effects.

For the MVP, this can be limited to basic community functionality.

## 10.1 Local Communities

Examples:

- Colombo Badminton Community.
- Gampaha Badminton Players.
- Kandy Badminton Community.
- University Badminton Groups.

Users should be able to join communities based on their interests and location.

## 10.2 Community Features

Future functionality:

- Community leaderboard.
- Group match invitations.
- Community events.
- Tournament announcements.
- Member discovery.
- Group challenges.

## 10.3 Social Connections

Players should eventually be able to:

- Follow other players.
- Add friends.
- View friends' recent match activity.
- Challenge existing connections.

Private profiles and interaction controls should be available.

---

# 11. Notifications

Notifications are essential for making matchmaking functional.

Required notifications:

- New challenge received.
- Challenge accepted.
- Challenge rejected.
- Alternative time proposed.
- Match approaching.
- Match cancelled.
- Result submitted.
- Result confirmed.
- Result disputed.
- Rating updated.
- Leaderboard position changed.

The initial implementation should support in-app notifications and push notifications.

Status: in-app notifications are built. Push notifications are not started.

Email notifications can be added for important account-related events.

---

# 12. Administration and Moderation

An administrative dashboard is required even for the MVP.

Administrators should be able to:

- Search and manage users.
- Review reported accounts.
- Review disputed matches.
- View match histories.
- Investigate suspicious activity.
- Invalidate fraudulent results.
- Apply documented rating corrections.
- Manage communities.
- Configure rating parameters.
- View platform usage statistics.

All sensitive administrative actions should be recorded in an audit log.

---

# 13. User Experience and Navigation

The interface should be designed around quick access to the primary user actions.

## 13.1 Main Navigation

Mobile navigation (built):

1. Home.
2. Discover.
3. Matches.
4. Ranks.
5. Profile.

A sport switcher sits in the app shell, and pages filter by the active sport.

## 13.2 Home Screen

The home screen should contain:

- Current rating.
- Current leaderboard position.
- Quick challenge action.
- Nearby player recommendations.
- Upcoming matches.
- Recent match activity.
- Rating progression summary.

## 13.3 Discover Screen

The discovery screen should contain:

- Search and filters.
- Nearby player cards.
- Rating comparisons.
- Player availability.
- Challenge actions.

## 13.4 Matches Screen

Organize matches into:

- Upcoming.
- Pending invitations.
- Awaiting result confirmation.
- Completed.
- Disputed.

## 13.5 Leaderboard Screen

Allow switching between:

- Nearby.
- City.
- District.
- National.
- Friends.

The user should be able to see their own ranking and rating progression.

## 13.6 Design Direction

The product should feel like a modern sports technology platform rather than a traditional sports club management application.

Suggested design characteristics:

- Clean, modern typography.
- Strong visual hierarchy.
- Sport-inspired visual language.
- Dark and light themes.
- Data-rich player profiles.
- Clear competitive statistics.
- Fast, mobile-first interactions.
- Subtle animations for rating progression and achievements.

Avoid overloading the interface with gamification elements. Competitive information should remain the primary focus.

---

# 14. Technical Architecture

## 14.1 Proposed Stack

| Component | Suggested technology | As built (Dec 2026) |
|---|---|---|
| Web application | Next.js + TypeScript | Next.js 16 (App Router, Cache Components), React 19 |
| Mobile application | React Native (future phase) | Not started; PWA only |
| UI system | Tailwind CSS + shadcn/ui | Tailwind CSS 4 with custom components |
| Backend | Go + Gin | Go + Gin + GORM |
| Database | PostgreSQL | PostgreSQL (Neon) |
| Geospatial queries | PostGIS | Haversine distance on approximate coordinates; PostGIS later if needed |
| Cache, rate limits, leaderboards | Not specified | Redis (Upstash) |
| Authentication | Secure session/JWT-based authentication | JWT with refresh tokens |
| Notifications | Firebase Cloud Messaging | In-app only so far |
| Maps | Google Maps or Mapbox | Not used; curated playing areas and venues |
| Infrastructure | Docker + cloud deployment | Vercel (frontend); Fly.io or Google Cloud Run (API); Singapore region |

A responsive PWA should be the initial delivery target, allowing users to access the application without requiring an app store installation.

## 14.2 Backend Domains

The backend should be modular and organized around business domains.

**Identity**
- Authentication.
- User management.
- Profile management.
- Privacy preferences.

**Sports**
- Sport configuration.
- Match formats.
- Scoring rules.
- Player participation.

**Matchmaking**
- Player discovery.
- Compatibility scoring.
- Challenge management.
- Availability.

**Matches**
- Scheduling.
- Match lifecycle.
- Score recording.
- Result confirmation.
- Dispute handling.

**Rating Engine**
- Rating calculations.
- Rating history.
- Provisional ratings.
- Rating configuration.

**Leaderboards**
- Geographical rankings.
- Friends rankings.
- Seasonal rankings.
- Eligibility rules.

**Community**
- Community membership.
- Events.
- Group activities.

**Notifications**
- Notification generation.
- Delivery.
- User preferences.

## 14.3 Important Architecture Decision

The rating engine must be independent of match management.

A confirmed match should produce an official match-result event.

The rating engine processes that event, calculates the rating changes and saves the resulting rating transactions.

Rating calculations should be idempotent, meaning processing the same confirmed match twice must never apply the rating change twice.

The system should retain an immutable history of rating transactions.

This is essential for investigating disputes and correcting errors.

## 14.4 Core Data Entities

Initial database entities:

- User
- PlayerProfile
- Sport
- SportFormat
- PlayerSport
- PlayerRating
- RatingTransaction
- Availability
- Venue
- Challenge
- Match
- MatchParticipant
- MatchGame
- MatchResult
- MatchDispute
- Leaderboard
- Achievement
- PlayerAchievement
- Community
- CommunityMember
- Notification
- UserReport
- AuditLog

The database should support additional sports without requiring sport-specific changes to the user identity or matchmaking foundation.

---

# 15. Safety, Privacy and Trust

Because the application facilitates offline interactions between people, safety must be part of the initial product design.

Required considerations:

- Verified accounts.
- Blocking and reporting.
- Privacy-conscious location discovery.
- No public display of residential addresses.
- Match arrangements at recognized public sports venues.
- Clear cancellation and reporting mechanisms.
- Appropriate age-group restrictions.
- Age-appropriate discovery and interaction controls.
- No unrestricted private contact between adults and minors.
- Guardian or institution-mediated participation for younger users where applicable.
- Moderation and escalation procedures.

**Decision:** the pilot is adults only (18+). This is enforced by the backend from date of birth and confirmed by a required tick box at sign-up. It is not advertised in marketing copy (see 0.1). A later youth experience should be introduced only with dedicated safeguarding requirements rather than simply removing an age restriction.

---

# 16. MVP Scope

The MVP should validate whether players are willing to use the platform to find opponents, arrange matches and record results.

## 16.0 Build status against this scope (December 2026)

**Must Have:** all built except phone verification and Google sign-in. Blocking and reporting, disputes and the admin dashboard are built.

**Should Have:**

| Item | Status |
|---|---|
| Player statistics | Built (profile stats, rating chart) |
| Friends and following | Not started |
| Availability management | Built (onboarding and profile settings) |
| Match history | Built |
| Achievements | Not started |
| Basic community pages | Built as squads |
| Rating progression charts | Built |

**Could Have:** doubles matchmaking and tournament management are built. Court booking, advanced analytics, leagues and automated verification are not started.

**"Not in initial MVP" items that were built anyway:** multiple sports (badminton, padel, pickleball, tennis) and single-elimination tournament brackets. Session cost splitting in LKR is built, but there are no integrated payments.

**Beyond the original PRD:** club sessions with RSVPs, a waitlist, recurring schedules, chat, anonymous feedback, and mixer pairing modes (Balanced, Americano, King of the Court); an interactive in-app tour; a scroll-driven marketing landing page.

The original scope lists follow for reference.

## Must Have

- Account registration.
- Player onboarding.
- Player profiles.
- Badminton singles.
- Initial skill assessment.
- Player discovery.
- Rating-based matchmaking.
- Challenge invitations.
- Match scheduling.
- Manual score recording.
- Opponent result confirmation.
- Match disputes.
- Elo rating engine.
- Rating history.
- Nearby and city leaderboards.
- Basic notifications.
- Administrative dashboard.
- Blocking and reporting.

## Should Have

- Player statistics.
- Friends and following.
- Availability management.
- Match history.
- Achievements.
- Basic community pages.
- Rating progression charts.

## Could Have

- Doubles matchmaking.
- Tournament management.
- Court booking integrations.
- Advanced performance analytics.
- Community-organized leagues.
- Automated match verification.

## Not in Initial MVP

- Multiple sports.
- Live score broadcasting.
- AI-powered performance analysis.
- Video match recording.
- Automatic player skill detection.
- Complex tournament brackets.
- Integrated payments.
- Direct venue booking.

---

# 17. Go-to-Market Strategy: Sri Lanka

The biggest initial challenge is not software development. It is building sufficient player density.

The platform becomes valuable when users can consistently find appropriate opponents nearby.

Therefore, launching nationally on day one would be a mistake.

## 17.1 Initial Launch Market

Start with one geographical cluster.

Colombo is a potential starting point because it provides a concentrated market to investigate, but the final launch area should be selected based on access to active badminton clubs, court availability and early player demand.

## 17.2 Initial Acquisition Channels

**1. Badminton clubs**

Partner with local badminton clubs and introduce the platform to their members.

**2. Universities**

Reach university badminton communities and recreational players.

**3. Social media**

Create content around:

- Finding badminton partners.
- Competitive player rankings.
- Local badminton challenges.
- Player progression.
- Community competitions.

**4. Early adopter competitions**

Organize small community events to encourage people to register and record their first matches.

**5. Referral system**

Allow players to invite friends and opponents.

## 17.3 Initial Growth Strategy

Start with a controlled pilot.

Suggested milestones:

| Milestone | Target |
|---|---:|
| Initial registered players | 100 |
| Active pilot players | 50 |
| Confirmed ranked matches | 100 |
| Players with 3+ matches | 30 |
| Active local communities | 2 |

These are proposed validation targets, not market forecasts.

Do not expand geographically until matchmaking works reliably in the first launch area.

---

# 18. Monetization Strategy

The core matchmaking and competitive experience should remain free during the initial growth phase.

Potential future revenue streams:

**Premium membership**
- Advanced player statistics.
- Detailed performance history.
- Additional profile customization.
- Advanced matchmaking preferences.

**Venue partnerships**
- Court booking referrals.
- Featured venue listings.
- Promotional partnerships.

**Tournament management**
- Paid tournament creation and management tools.
- Registration management.
- Leaderboard and results management.

**Club subscriptions**
- Club-specific dashboards.
- Member management.
- Internal competitions.
- Community analytics.

**Sponsored competitions**
- Brand-sponsored local tournaments.
- National ranking competitions.
- Sponsored seasonal leaderboards.

Monetization should not allow players to purchase competitive rating points or unfair ranking advantages.

---

# 19. Success Metrics and KPIs

The most important metric should not be total registrations.

It should be the number of successfully completed matches facilitated by the platform.

## North Star Metric

**Weekly confirmed matches per active player.**

Supporting metrics:

| Metric | What it measures |
|---|---|
| Weekly Active Players | Platform engagement |
| Match Creation Rate | Demand for matchmaking |
| Challenge Acceptance Rate | Matchmaking quality |
| Match Completion Rate | Successful real-world activity |
| Result Confirmation Rate | Trust in match records |
| Time to First Match | Onboarding effectiveness |
| 30-day Retention | Long-term engagement |
| Ranked Matches per Player | Competitive engagement |
| Player Density by Area | Marketplace liquidity |

The platform should also track how many users successfully find an opponent within their preferred rating range.

---

# 20. Product Roadmap

Status (December 2026): Phase 1 is complete apart from phone and Google sign-in. Phase 2 is partly done (statistics, rating graphs, availability, communities as squads, doubles); friends, achievements and push notifications remain. From Phase 3, tournaments are built; seasonal rankings, club partnerships, venue integrations and leagues are not. From Phase 4, tennis and pickleball (plus padel) are live.

## Phase 1 – Foundation

**Objective:** Establish the core badminton matchmaking experience.

Deliverables:
- Authentication.
- Player profiles.
- Skill assessment.
- Player discovery.
- Challenges.
- Scheduling.
- Manual score recording.
- Elo rating engine.
- Basic leaderboards.
- Administrative dashboard.

## Phase 2 – Engagement

**Objective:** Build repeat usage.

Deliverables:
- Friends.
- Achievements.
- Rating history graphs.
- Player statistics.
- Availability.
- Communities.
- Improved notifications.
- Doubles matchmaking.

## Phase 3 – Competitive Ecosystem

**Objective:** Establish structured local competition.

Deliverables:
- Tournaments.
- Seasonal rankings.
- Club partnerships.
- Venue integrations.
- League management.
- Advanced rating systems.

## Phase 4 – Expansion

**Objective:** Transform the product into a multi-sport platform.

Potential additions:
- Tennis.
- Pickleball.
- Table tennis.
- Volleyball.
- Basketball.

Each sport should have its own scoring configuration, match format and rating configuration.

---

# 21. Key Product Decisions and Open Questions

These decisions should be finalized before implementation.

1. Should the initial matchmaking experience focus exclusively on singles, with doubles introduced later?
2. Should users be able to challenge anyone regardless of rating, or should the platform introduce rating-based challenge limits?
3. Should casual matches be visible in a player's public match history even though they do not affect ratings?
4. Should the platform have a universal initial rating or determine starting ratings through a skill assessment?
5. Should venue discovery be included in the MVP, even if actual court reservations remain external?
6. Should players be able to organize their own local tournaments from the beginning?
7. What age groups should the initial platform support, and what safeguarding model will apply?

These decisions influence the matchmaking model, database structure and initial user experience.

## 21.1 Decisions made (as built)

| # | Question | Decision |
|---|---|---|
| 1 | Singles first, doubles later? | Both are live. Each sport has a default format (badminton and tennis: singles; padel and pickleball: doubles). |
| 2 | Rating-based challenge limits? | Anyone can be challenged. Sessions and tournaments can set optional minimum and maximum ratings. |
| 3 | Casual matches in public history? | Casual matches are recorded but never change ratings. |
| 4 | Universal start or assessed start? | Universal 1,200 provisional rating in every sport. The skill assessment only guides matchmaking. |
| 5 | Venue discovery in MVP? | Yes: curated venue list per sport. Court booking stays external. |
| 6 | Player-organised tournaments from the start? | Yes: 4, 8, 16 or 32-draw knockouts, seeded by rating, singles or fixed doubles pairs. |
| 7 | Age groups and safeguarding? | Adults only (18+) for the pilot. See section 15. |

Other settled rules: 10 ranked matches end the provisional period; K-factor 40 / 32 / 24; badminton defaults to 3×15 with 3×21 also ranked; at most 2 ranked matches per pair per day count toward ratings (further ones are flagged for review).

---

# 22. Final Product Vision

The long-term ambition is to make the platform the default destination for amateur badminton players who want to find opponents, compete and track their progress.

A player should be able to open the application and immediately understand:

- Who can I play against?
- Who is around my level?
- Where do I rank?
- How much have I improved?
- Who should I challenge next?

The product should gradually create a competitive ecosystem in which every confirmed match contributes to a player's sporting identity.

**Find your opponent. Play your game. Earn your rank.** (Brand tagline: Play. Rank. Rise.)
