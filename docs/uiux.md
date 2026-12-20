# **Project Rally — UX Architecture & Rating Engine Specification**

PRODUCT DESIGN SPECIFICATION · VERSION 1.0 · 12 DECEMBER 2026

One important update before defining the system: badminton scoring is changing. The BWF approved a move from best-of-three games to 21 points to best-of-three games to 15 points, effective **4 January 2027** for BWF-sanctioned international events. The new format retains a two-point lead requirement from 14-all, with a cap at 21 points.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://cms-prod.badmintoneurope.com\&sz=32)

Fan Zone+2



This matters for Project Rally because the scoring system should be configurable from the beginning. We should support both 3×21 and 3×15 rather than building the original 21-point rules permanently into the application. Local recreational matches may also use agreed formats.

# **Part A — UX Architecture**

## **1. Product experience**

The product should revolve around five primary activities:

**Discover**

Find badminton players nearby.

**Challenge**

Arrange a competitive or casual match.

**Play**

Schedule, play and record results.

**Progress**

Track ratings and performance.

**Compete**

Climb local and national leaderboards.

The most important UX principle is that the user should always have a clear next action.

A new user should be guided towards finding a first opponent. An established player should be guided towards their next match, competitive progress or a suitable challenge.

## **2. Application information architecture**

I'd use five primary navigation destinations, with secondary features accessible through those destinations.

## **Primary navigation**

Home

Discover

Matches

Ranks

Profile

### **Screen inventory**

| Module            | Screens                                           | Priority |
| ----------------- | ------------------------------------------------- | -------- |
| Authentication    | Sign up, login, verification                      | P0       |
| Onboarding        | Personal details, sport profile, skill assessment | P0       |
| Home              | Dashboard, upcoming match, recommendations        | P0       |
| Discovery         | Player list, filters, player profile              | P0       |
| Challenges        | Create, send, accept, decline                     | P0       |
| Scheduling        | Date, time, venue, confirmation                   | P0       |
| Matches           | Upcoming, active, completed, pending              | P0       |
| Scoring           | Score entry, preview, submission                  | P0       |
| Ratings           | Current rating, history, changes                  | P0       |
| Leaderboards      | Nearby, city, district, national                  | P0       |
| Player statistics | Records, win rate, recent form                    | P1       |
| Communities       | Community discovery and membership                | P1       |
| Achievements      | Badges and milestones                             | P1       |
| Administration    | Users, disputes, match review                     | P0       |

P0 = required for the initial release. P1 = subsequent release.

## **3. Detailed screen specifications**

### **3.1 Home — the player's dashboard**

[ForeGo - Social Sports Prediction Platform | Compete with Friends](https://images.openai.com/static-rsc-4/K9vb236nKHiTMctM9Az6439eG4SJpCmBa5kn-H7v0Ot4r3jJQbvp8nrh4PQMe2s9gpxTaaPs9psBZYKHcKMwwUnN6oEKvxT2PovEACXqg-uVbBCSOeytHeB_7PDmMT1SC-YYdXM6d04xJxiVZ6X_kZKTUGL2i0f9XXWjnPMs4AY?purpose=inline)

[forego.app](https://forego.app/?utm_source=chatgpt.com)

The home screen should answer four questions:

- What's my current rating?
- Where do I rank?
- Who can I play against?
- What's happening with my upcoming matches?

**Recommended layout**

1. Greeting and profile avatar.
2. Current rating card.
3. City ranking and national ranking.
4. Primary action: Find an opponent.
5. Upcoming match card.
6. Nearby player recommendations.
7. Recent match activity.
8. Rating progression summary.

The most prominent action should be `Find an opponent`.

The dashboard should not become a generic social media feed.

### **3.2 Discover — finding opponents**

[Scorito.com | Blog - Scorito Release Update: Nieuwe Functies, Verbeteringen & Optimalisatie](https://images.openai.com/static-rsc-4/99_ixycbICrOIIp6OH7kEQjVuvaQ4LvLh4fTIP4y-myQbOzdaB84u0EUWF_iPP8lrqph-d70yMfr8zBv8Qn_YY23JfaUftXq8oS6y-zALcyLX5Bkt1anIzESqhNBE35G1uddIdSCdJXlcaebJXUkbUvXDNIUgM-FzJsspHTNA30?purpose=inline)

[blog.scorito.com](https://blog.scorito.com/algemeen/scorito-release-update-week-48/?utm_source=chatgpt.com)

The discovery screen should support two different experiences.

**Player discovery**

Search and browse players based on:

- Rating range.
- Approximate distance.
- City or playing area.
- Availability.
- Singles/doubles preference.
- Ranked/casual preference.
- Skill category.

**Open matches**

A separate section showing match requests created by players looking for an opponent.

Example:

- Badminton singles.
- Intermediate level.
- Saturday afternoon.
- Colombo 05.
- Ranked match.
- Court to be agreed.

Discovery should use approximate location and user-selected playing areas rather than exposing residential addresses or live whereabouts.

### **3.3 Player profile**

[Hooper: Basketball](https://images.openai.com/static-rsc-4/IHz3Lc4KLgFmKR0QEyxKWBGL3zto2MYDALa_LzWSHnJ3QYNAqCfBC3M_mJ1larTZjYPKwNKE-1eVclK7ocKHP7T6HC7uHA6cJXtHDe2FkXTT_0d0xauR_TFPjvDu5CizgJ1uAPSTek8xFvv9yLbM5qfg_6V45eILxU9cWgJIyBo?purpose=inline)

[mwm.ai](https://mwm.ai/pt/apps/hooper-basketball/6458646707?utm_source=chatgpt.com)

A player profile should have five sections:

**Overview:** Rating, city rank, national rank, experience category.

**Statistics:** Wins, losses, win percentage, matches played.

**Performance:** Rating progression and recent form.

**Match history:** Confirmed results and opponents.

**Achievements:** Competitive milestones.

Primary action: `Challenge player`.

For a minor user, profiles and interactions must use age-appropriate visibility and matching controls. Adults must not be able to discover or directly challenge minors through the ordinary adult player marketplace.

### **3.4 Challenge creation**

This is a critical conversion screen.

The challenge process should be short.

| Field          | Type                 | Requirement                      |
| -------------- | -------------------- | -------------------------------- |
| Match format   | Singles              | Required                         |
| Match category | Ranked / Casual      | Required                         |
| Date           | Date picker          | Required                         |
| Time           | Time selection       | Required                         |
| Playing area   | Preferred area       | Required                         |
| Venue          | Selected or proposed | Required before final scheduling |
| Message        | Optional text        | Optional                         |

For the MVP, the user proposes a date, time and venue. The opponent can accept or suggest changes.

The product should distinguish a confirmed match arrangement from a confirmed court reservation. The latter is only possible when a venue booking integration exists.

### **3.5 Match details**

[Nguyen Thuy Linh lost to Chinese tennis player in the 2025 Vietnam Open final](https://images.openai.com/static-rsc-4/OS0Jp48XubhQ2dJK5WTpLAAk6p8ZNjQfzN0ywdg3YoQohzT9fDosZTWWgAs36RKQTP3gIfWtZzRcuEFK5Y2MhoLXZTsWRhWNWT_C5KittcQ5N6e_ygnHY4I0sM-p8Ski942SZEhIzmoLgru2JhijnwiE-WpW1_vrxoffTiadZO4?purpose=inline)

[news.laodong.vn](https://news.laodong.vn/the-thao/nguyen-thuy-linh-thua-tay-vot-trung-quoc-tai-chung-ket-vietnam-open-2025-1574295.ldo?utm_source=chatgpt.com)

Every match should have a dedicated detail page containing:

- Both players.
- Match format.
- Match type.
- Date and time.
- Agreed venue.
- Match status.
- Score.
- Confirmation status.
- Rating changes.

The user should be able to access the match detail page even after the match has been completed.

### **3.6 Match score recording**

[GitHub - Amjadaziz10/badminton-score-counter · GitHub](https://images.openai.com/static-rsc-4/q27UagEnl8ZodGwVgpu5rwIiYonNHILKCtdTqJ--csn9ftkXjsfQPFAK24XPBNWLLI73mYa3vptnTNnVyLJCpABObEx6B9-z4w7UCRFKBaZeebSrtr27juPSqX9F6vAPd9KN-vrGqpq_-OQQRNsVkvenl5shq9HaltcoSj8Xbfo?purpose=inline)

[github.com](https://github.com/Amjadaziz10/badminton-score-counter?utm_source=chatgpt.com)

This screen deserves particular attention.

The score recording experience should be optimized for use immediately after playing.

**Step 1 — Select the winning player.**

The app can determine this automatically from the set scores.

**Step 2 — Enter game scores.**

For example:

| Game | Player A | Player B |
| ---- | -------- | -------- |
| 1    | 15       | 11       |
| 2    | 12       | 15       |
| 3    | 15       | 9        |

This is an illustrative 3×15 match.

**Step 3 — Preview result.**

Show the winner, total games, match duration and match category.

**Step 4 — Submit.**

The opponent receives a notification to confirm the result.

**Step 5 — Process rating.**

Once the result is accepted, the rating engine processes it.

The interface should clearly distinguish between a submitted result and an officially confirmed result.

### **3.7 Leaderboards**

[Leaderboard page by Marina Budarina on Dribbble](https://images.openai.com/static-rsc-4/OFeMIrBf_yge-cUSb9w2wmmj6OJQlsYFfULr_60b1Fin8uVEnGUZFBDqKFIuao10-K-KQoOETPIee_7zy9b2iBCHbKS7acUZjd8GYv8GIXtgqVpmkCbyybMng21odAo_6b-1BvcVAni0eeNWmWO3tNec1IbVl3Gl-Izs2OwRyF4?purpose=inline)

[dribbble.com](https://dribbble.com/shots/24873838-Leaderboard-page?utm_source=chatgpt.com)

The leaderboard should support these filters:

| Filter    | Example                    |
| --------- | -------------------------- |
| Nearby    | Selected playing area      |
| City      | Colombo                    |
| District  | Colombo District           |
| National  | Sri Lanka                  |
| Friends   | Connected players          |
| Age group | Age-appropriate category   |
| Seasonal  | Current competition period |

For every leaderboard, display rank, player name, rating, number of ranked matches and movement in position.

Do not mix provisional players with established leaderboard rankings without clearly identifying their status.

## **4. Complete user journeys**

### **Journey A — New user finding an opponent**


flowchart TD
    A["Open application"] --> B["Register account"]
    B --> C["Verify account and age"]
    C --> D["Create player profile"]
    D --> E["Select badminton"]
    E --> F["Complete skill assessment"]
    F --> G["Choose playing areas and availability"]
    G --> H["View player discovery"]
    H --> I["Select suitable opponent"]
    I --> J["Send challenge"]
    J --> K["Opponent accepts or proposes changes"]
    K --> L["Confirm date, time and venue"]
    L --> M["Match scheduled"]

The onboarding experience should end with an actionable discovery result, not an empty dashboard.

For minors, onboarding and matching should follow the dedicated supervised youth experience rather than the adult discovery flow.

### **Journey B — Competitive match**

flowchart TD
    A["Open scheduled match"] --> B["Verify participants"]
    B --> C["Play badminton match"]
    C --> D["One player submits result"]
    D --> E["Opponent receives notification"]
    E --> F{"Opponent agrees?"}
    F -->|Yes| G["Match confirmed"]
    F -->|No| H["Result disputed"]
    H --> I["Administrative review"]
    I --> J{"Review outcome"}
    J -->|Confirm| G
    J -->|Reject| K["Match invalidated"]
    G --> L["Rating engine processes result"]
    L --> M["Leaderboard updated"]
    M --> N["Player statistics updated"]

### **Journey C — Casual practice**


flowchart TD
    A["Find practice partner"] --> B["Send casual invitation"]
    B --> C["Agree on schedule and venue"]
    C --> D["Play practice session"]
    D --> E["Record optional result"]
    E --> F["Save casual activity"]
    F --> G["Update activity history"]

Casual results never enter the competitive rating engine.

### **Journey D — Challenge a stronger player**

1. Open Discover.
2. Apply a higher rating range.
3. Browse the results.
4. Open a player's profile.
5. Compare ratings and match history.
6. Send a challenge.
7. Agree on the match details.
8. Play.
9. Receive the rating update after confirmation.

This is the journey that makes the rating system directly useful for matchmaking.

# **Part B — Rating Engine Specification**

## **5. Rating system objectives**

The rating engine must achieve five things:

1. Reward players for beating stronger opponents.
2. Penalize unexpected defeats appropriately.
3. Allow new players to establish their true competitive level quickly.
4. Become more stable as players accumulate match history.
5. Make ratings difficult to manipulate.

For version 1, I recommend a modified Elo implementation with configurable parameters.

We should not introduce Glicko-2 immediately. First, collect reliable match data and build a baseline rating distribution.

## **6. Initial rating configuration**

These are proposed defaults for the first pilot, not validated competitive benchmarks.

| Parameter                  | Initial value           |
| -------------------------- | ----------------------- |
| Starting rating            | 1,200                   |
| Rating scale               | 0–3,000+                |
| Provisional matches        | First 10                |
| K-factor, both provisional | 40                      |
| K-factor, one provisional  | 32                      |
| K-factor, both established | 24                      |
| Rating format              | Integer                 |
| Rating updates             | After confirmed results |
| Score margin multiplier    | ×0.8 (closest) to ×1.2 (one-sided), from total points won; see PRD §7.5 |

Every player begins with the same rating of 1,200.

The onboarding skill assessment should influence matchmaking recommendations, not directly determine the competitive rating. This prevents players from choosing an inflated initial skill level.

## **7. The Elo calculation**

### **7.1 Expected score**

For two players, A and B:

\\[ E_A = \frac{1}{1+10^{(R_B-R_A)/400}} \\]

This represents Player A's expected score based on the difference between their ratings.

It isn't a statistical p-value. It is an Elo expected-score value.

### **7.2 Rating change**

\\[ \Delta R_A = K(S_A-E_A) \\]

Where:

- \\(K\\): Match adjustment factor.
- \\(S_A\\): Actual match result.
- \\(E_A\\): Expected score.

For a completed singles match:

- Win = 1.
- Loss = 0.

The important implementation decision is to calculate one shared rating adjustment and apply its opposite to the other player.

\\[ \Delta R_B = -\Delta R_A \\]

This preserves the total number of rating points within the two-player rating pool.

### **7.3 Worked example**

Suppose:

| Player   | Rating |
| -------- | ------ |
| Player A | 1,500  |
| Player B | 1,300  |

Player A is the stronger player.

The expected score of Player A is approximately 0.760.

With K = 24:

**Scenario 1: Player A wins**

\\[ \Delta R_A=24(1-0.760)\approx +6 \\]

| Player | Before | Change | After |
| ------ | ------ | ------ | ----- |
| A      | 1,500  | +6     | 1,506 |
| B      | 1,300  | -6     | 1,294 |

**Scenario 2: Player B wins**

\\[ \Delta R_A=24(0-0.760)\approx -18 \\]

| Player | Before | Change | After |
| ------ | ------ | ------ | ----- |
| A      | 1,500  | -18    | 1,482 |
| B      | 1,300  | +18    | 1,318 |

This is precisely the competitive behavior we want.

### **7.4 Provisional rating behavior**

The K-factor changes depending on the experience of the players.

| Player A    | Player B    | Match K |
| ----------- | ----------- | ------- |
| Provisional | Provisional | 40      |
| Provisional | Established | 32      |
| Established | Provisional | 32      |
| Established | Established | 24      |

This makes ratings move faster when there is more uncertainty about the participants.

The K-factor should be selected once per match. Both players receive equal and opposite rating adjustments.

A player's rating becomes established after 10 confirmed ranked matches.

## **8. Rating calculation lifecycle**

The rating engine must never calculate a rating immediately when somebody submits a score.

It should only process official match results.


flowchart TD
    A["Confirmed match event"] --> B["Validate match eligibility"]
    B --> C["Load both current ratings"]
    C --> D["Check provisional status"]
    D --> E["Select match K-factor"]
    E --> F["Calculate expected score"]
    F --> G["Determine actual result"]
    G --> H["Calculate shared rating delta"]
    H --> I["Save rating transactions"]
    I --> J["Update player ratings"]
    J --> K["Refresh leaderboard eligibility"]
    K --> L["Notify both players"]

### **Processing requirements**

- Both previous ratings must be loaded from a consistent database snapshot.
- Both changes must happen in one database transaction.
- A match must only be processed once.
- The original ratings and resulting ratings must be retained.
- Every transaction must reference the confirmed match.
- Any administrative correction must produce an auditable reversal or adjustment rather than silently overwriting history.

## **9. Rating eligibility rules**

Not every badminton session should affect someone's competitive rating.

### **Ranked match requirements**

A match must:

1. Be explicitly marked ranked before play.
2. Have two eligible participants.
3. Be accepted by both players.
4. Follow a supported singles scoring format.
5. Have a valid final score.
6. Have a confirmed result.
7. Not already have processed rating transactions.

### **Casual match rules**

Casual matches:

- Do not change ratings.
- Do not affect competitive rankings.
- Can appear in personal activity history.
- Can contribute to non-competitive activity statistics.

### **Other situations**

| Situation               | Rating treatment        |
| ----------------------- | ----------------------- |
| Completed and confirmed | Apply rating            |
| Result pending          | No change               |
| Result disputed         | No change               |
| Match cancelled         | No change               |
| No-show                 | No automatic change     |
| Abandoned match         | No automatic change     |
| Retirement              | Manual review in MVP    |
| Duplicate submission    | Reject duplicate        |
| Fraudulent match        | Invalidate after review |

Walkovers and retirements should not be treated as ordinary victories in the MVP. They need separate rules and review because otherwise the platform can be exploited.

## **10. Leaderboard qualification**

A player can have a rating without necessarily being eligible for the established leaderboard.

Proposed eligibility:

| Status            | Requirements                                                      |
| ----------------- | ----------------------------------------------------------------- |
| Provisional       | Fewer than 10 confirmed ranked matches                            |
| Established       | At least 10 confirmed ranked matches                              |
| Active competitor | Established and at least 3 ranked matches in the previous 90 days |

The distinction is important.

A player who played 100 matches two years ago should not necessarily dominate an active monthly leaderboard today.

I would therefore maintain three separate leaderboard concepts:

**Lifetime leaderboard:** Based on established current ratings, including inactive players.

**Active leaderboard:** Established ratings with recent activity.

**Seasonal leaderboard:** Performance in a defined competition period.

Seasonal rankings should not reset lifetime ratings.

## **11. Rating history and statistics**

The system should maintain separate information for:

- Current rating.
- Highest rating.
- Rating at the beginning of each match.
- Rating change per match.
- Total confirmed ranked matches.
- Wins and losses.
- Winning streak.
- Recent form.
- Current rank.

The player should see a graph such as:

**Rating progression**

# **1,586**

+86 lifetime

1.2K1.2K1.3K1.3K1.4K12345678910

Illustrative rating history for a sample player. Actual history starts from the configured initial rating.

## **12. Important anti-abuse requirements**

A public leaderboard only has value if its users trust it.

For the initial version, implement:

**Mutual result confirmation:** Both players must agree with the reported score.

**Challenge-based matches:** Ranked results must originate from a valid match arrangement.

**Match uniqueness:** A match ID can produce only one rating update.

**Opponent-pair monitoring:** Track repeated games between the same players and flag suspicious result patterns.

**Submission limits:** Apply configurable limits to how many ranked matches between the same pair can count within a day.

**Administrative review:** Provide a way to investigate disputes, suspected collusion and abnormal rating movements.

**Audit trail:** Retain every rating change and administrative action.

QR check-ins can be introduced later as an additional verification layer, but scanning a QR code alone should not be treated as proof of a completed match.

## **13. Badminton scoring configuration**

This deserves its own configurable module.

**Scoring profiles**

**3 × 21**

Existing format

Until 3 Jan 2027

**3 × 15**

New BWF format

From 4 Jan 2027

**Custom recreational format**

Allowed for agreed unranked sessions or explicitly supported competition rules.

The scoring engine needs to validate:

| Rule                | 3 × 21    | 3 × 15    |
| ------------------- | --------- | --------- |
| Games per match     | Best of 3 | Best of 3 |
| Normal target       | 21        | 15        |
| Two-point lead from | 20-all    | 14-all    |
| Maximum score       | 30        | 21        |
| Win a match         | 2 games   | 2 games   |

The scoring profile must be saved with each match. A historical match must always be interpreted using the rules under which it was played.

The date-based default should switch on 4 January 2027, but the applicable local tournament rules should be respected when organizers prescribe a different authorized format.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://www.worldbadminton.com\&sz=32)

worldbadminton.com+2



# **Part C — UX and System Acceptance Criteria**

These criteria should be used when validating the first implementation.

## **14. Critical screen states**

Each major screen should have more than just its successful state.

| Screen         | Required states                                             |
| -------------- | ----------------------------------------------------------- |
| Home           | New user, active player, no upcoming matches                |
| Discover       | Results, no nearby players, loading, unavailable            |
| Player profile | Available, private, blocked, restricted                     |
| Challenge      | Draft, sending, sent, accepted, expired                     |
| Match          | Scheduled, in progress, result pending, disputed, completed |
| Scoring        | Empty, incomplete, invalid score, valid result              |
| Leaderboard    | Ranked, provisional, no eligible players                    |
| Profile        | Provisional rating, established rating, inactive            |

For example, an empty discovery screen should not simply say "No players found."

It should explain what the user can do next, such as widening the preferred playing area or adjusting the rating range.

## **15. Important acceptance tests**

### **Matchmaking**

- A player can find other players using location and rating filters.
- A player can create and send a challenge.
- A challenge cannot be accepted by its creator.
- Both participants must agree on the final match arrangements.
- Declined and expired invitations cannot become scheduled matches.

### **Match recording**

- Only participants can submit or confirm results.
- Invalid game scores are rejected.
- A match cannot have more games than its configured format permits.
- Both participants can access the submitted result.
- A disputed result cannot change ratings.
- A casual match never triggers the rating engine.

### **Rating engine**

- A higher-rated player winning a match against a weaker opponent gains fewer points than the lower-rated player would gain from an upset.
- A lower-rated player losing to a stronger opponent loses fewer points than when losing to a weaker opponent.
- Both participants receive equal and opposite changes.
- A match can be processed only once.
- The same historical result always retains its original rating transaction.
- Changing future rating configuration does not silently recalculate past matches.

### **Leaderboards**

- Provisional players are clearly identified.
- Established players are ranked by current rating.
- Equal ratings can share the same rank.
- Inactive players are handled separately in active leaderboards.
- Age-group visibility follows the platform's safeguarding rules.

## **16. Database-level rating records**

The most important table is `rating_transactions`.

Each processed match should create two records:

| Field             | Purpose                      |
| ----------------- | ---------------------------- |
| id                | Unique transaction ID        |
| match_id          | Associated confirmed match   |
| player_id         | Participant                  |
| rating_before     | Previous rating              |
| rating_after      | New rating                   |
| rating_delta      | Points gained or lost        |
| opponent_rating   | Opponent rating before match |
| expected_score    | Elo expected result          |
| actual_score      | 1 or 0                       |
| k_factor          | Applied adjustment factor    |
| algorithm_version | Calculation version          |
| processed_at      | Processing timestamp         |

This table should be append-only from the application's perspective.

Keep `player_ratings` as the latest rating snapshot, but use the transaction history as the authoritative record of how the rating was produced.

## **17. Critical backend behavior**

A confirmed match should publish an internal domain event:

`MatchResultConfirmed`

The rating engine processes the event and returns a rating update.

The event must include:

- Match ID.
- Match format.
- Participants.
- Winner.
- Final score.
- Scoring profile.
- Confirmation timestamp.

Use a unique processing key based on the match ID to guarantee idempotency.

The match confirmation and rating processing should also be recoverable if a worker or service fails halfway through processing.

This avoids a situation where the match is marked completed but only one player's rating gets updated.

# **Part D — Decisions to Lock for MVP**

Here is the product configuration I would proceed with.

| Decision              | MVP choice                                          |
| --------------------- | --------------------------------------------------- |
| Initial sport         | Badminton                                           |
| Match format          | Singles                                             |
| Match types           | Ranked and casual                                   |
| Initial rating        | 1,200                                               |
| Rating system         | Elo                                                 |
| Provisional period    | 10 ranked matches                                   |
| Scoring configuration | Versioned, with 3×15 as the default from 4 Jan 2027 |
| Score submission      | Either participant                                  |
| Result verification   | Mutual confirmation                                 |
| Venue booking         | External arrangement                                |
| Discovery             | Rating + preferred location                         |
| Leaderboard           | Nearby, city, district, national                    |
| Platform              | Responsive PWA                                      |
| Backend               | Go + Gin                                            |
| Database              | PostgreSQL + PostGIS                                |

A final architectural refinement: the rating scale should not have an artificial maximum or an engine-level zero floor. The 1,200 starting point is a reference point, not a restriction. This preserves the zero-sum behavior of the rating calculations.

## **18. Safety and launch policy**

Because this product connects people who may not already know each other, the MVP needs a deliberate launch policy.

My recommendation is an adult-only initial pilot, with a separately designed and supervised youth experience considered later.

If minors are supported in a later release, that experience should have distinct age-appropriate discovery, guardian or club involvement where appropriate, restricted communication and adult/minor separation. It must not simply reuse unrestricted adult matchmaking.

Location discovery should reveal approximate playing areas, not home addresses or live whereabouts.

## **19. One Sri Lanka-specific adjustment**

I also checked a Sri Lanka Badminton-sanctioned 2026 tournament prospectus. It specified 3×21 for open events and 3×15 for U11 and U13 events.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://srilankabadminton.lk\&sz=32)

srilankabadminton.lk



This reinforces an important implementation decision:

**Project Rally should have configurable scoring profiles, not a scoring rule that is automatically imposed on every match based on the date.**

For ranked matches, establish one standard format per competitive pool. Alternative formats should either be unranked or use a separate rating pool. This keeps the ratings meaningful.

## **What comes next**

The UX architecture and rating-engine specification are now established.

I'd move into the next two engineering deliverables:

1. **Database architecture:** Complete PostgreSQL schema, relationships, indexes, constraints and PostGIS queries.
2. **Backend API specification:** Go/Gin service structure, endpoints, request/response contracts, authentication and rating-engine integration.

These should become the technical blueprint that can be handed directly to implementation.