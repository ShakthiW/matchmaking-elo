# Product Requirements Document (PRD)
# Badminton Social & Competitive Platform

**Working title:** Project Rally  
**Product category:** Sports Tech / Social Competition / Matchmaking  
**Initial market:** Sri Lanka  
**Initial sport:** Badminton  
**Primary platforms:** Web App (PWA) and Mobile App  
**Product stage:** MVP / Early-stage startup

---

# 1. Executive Summary

## 1.1 Product Vision

Build a platform that makes playing badminton more accessible, social and competitive by connecting players, facilitating matches and creating a structured ranking ecosystem.

The platform allows players to discover badminton partners based on skill level, location, availability and playing preferences.

Players can arrange matches, record scores, receive rating updates and compete against other players through geographical and category-based leaderboards.

The long-term vision is to establish a competitive identity for amateur sports players, starting with badminton in Sri Lanka and eventually expanding into multiple sports and international markets.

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

A badminton-focused platform where players can:

1. Create a player profile.
2. Establish an initial skill level.
3. Discover other badminton players nearby.
4. Challenge players or find practice partners.
5. Arrange matches and agree on venues.
6. Record match results.
7. Build an Elo-inspired competitive rating.
8. Participate in local and national leaderboards.
9. Join communities and competitions.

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

- Email and password.
- Google authentication.
- Phone number verification.

Phone verification should be encouraged to improve account authenticity.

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

Each competitive format should have an independent rating.

For the initial badminton implementation:

- Singles rating.

Future formats:

- Doubles rating.
- Mixed doubles rating.

A player should never have their singles rating directly determined by doubles results.

## 7.5 Score Margin

For the initial MVP, rating changes should depend on match outcomes rather than individual point differences.

A 21–18 victory should not automatically provide more rating points than a 21–19 victory.

This keeps the algorithm simple and reduces incentives to manipulate scores.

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

Suggested mobile navigation:

1. Home.
2. Discover.
3. Matches.
4. Leaderboard.
5. Profile.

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

| Component | Suggested technology |
|---|---|
| Web application | Next.js + TypeScript |
| Mobile application | React Native (future phase) |
| UI system | Tailwind CSS + shadcn/ui |
| Backend | Go + Gin |
| Database | PostgreSQL |
| Geospatial queries | PostGIS |
| Authentication | Secure session/JWT-based authentication |
| Notifications | Firebase Cloud Messaging |
| Maps | Google Maps or Mapbox |
| Infrastructure | Docker + cloud deployment |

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

For an initial launch, an 18+ pilot is worth considering. A later youth experience should be introduced only with dedicated safeguarding requirements rather than simply removing an age restriction.

---

# 16. MVP Scope

The MVP should validate whether players are willing to use the platform to find opponents, arrange matches and record results.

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

**Find your opponent. Play your game. Earn your rank.**
