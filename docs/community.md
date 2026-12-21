# Fiero Community: Chat, Friends, Threads and Partners

**Status:** Phase 1 built (20 December 2026). Phases 2 to 4 are plans.  
**Last updated:** 20 December 2026  
**Related:** `docs/prd.md` sections 10 (Communities), 11 (Notifications), 15 (Safety), 18 (Monetisation)

---

## 1. Why

Fiero already gets two strangers onto a court. Today they then have to leave the app to sort out the details: "which court?", "running late", "same time next week?". That moment is where we lose them to WhatsApp, and where the relationship that brings them back could start.

The community layer keeps those conversations in Fiero, turns good opponents into friends who play again, and later gives the wider scene (tournaments, clubs, local businesses) a place to talk to players.

**Goal:** more repeat matches. The PRD's main success measure is weekly confirmed matches per active player. Chat should raise how many accepted challenges turn into played matches, and friends should raise rematches.

---

## 2. What we're building, in phases

| Phase | Feature | Real-time? | Summary |
|---|---|---|---|
| **1** | Real-time foundation | Yes | One live connection per signed-in user, used by every chat and by notifications |
| **1** | Match chat | Yes | Opens when a challenge is accepted, closes 48 hours after the match ends |
| **1** | Web push notifications | Yes | So messages aren't missed when the app is closed |
| **1** | Session chat upgrade | Yes | The existing session chat moves onto the same system |
| **1** | "Add friend" button | No | Shown on profiles and in match chat as "Coming soon", behind a feature flag |
| **2** | Friends | Yes | Requests, accept or decline, friends list |
| **2** | Direct messages (DMs) | Yes | Permanent 1-to-1 chat, friends only |
| **2** | Challenge a friend | No | One tap opens a pre-filled challenge |
| **2** | Squad chat, friends leaderboard | Yes / No | Group chat for squads; the "Friends" leaderboard from PRD 8.1 |
| **3** | Community threads | Near real-time | Regional and global boards per sport for posts, replies and tournament news |
| **4** | Partners and sponsored posts | No | Clubs, venues, coaches and shops can post, clearly labelled, to a chosen area and sport |

Phase 1 is the part to build now. Phases 2 to 4 are designed now so Phase 1 doesn't have to be rebuilt later.

---

## 3. Phase 1: Match chat

### 3.1 When it opens

- A match chat is created when a **challenge is accepted** and the match is scheduled. This covers direct challenges and accepted open matches.
- **Members:** everyone in the match. That's 2 people for singles and 4 for doubles: one shared chat for all four, with no separate chat for each pair.
- Before acceptance, the existing challenge note and counter-proposals stay as they are. No open chat with someone who hasn't said yes, which keeps unwanted messages out.

### 3.2 What's in it

- Text messages only, up to 1,000 characters. No photos or files in Phase 1.
- **Quick replies** for the common moments: "On my way", "Running 10 minutes late", "Court booked", "Can we move it?".
- **Match card** pinned at the top: sport, format, time, venue, ranked or casual, status.
- **System messages** posted automatically: time or venue changed, result submitted, "please confirm the score", result confirmed with the rating change, match cancelled.
- Typing indicator and "seen" receipts (for 1-to-1 match chats; there's a privacy toggle).
- Unread count on the Matches tab (extends the existing nav badges).

### 3.3 When it closes

| Match outcome | What happens to the chat |
|---|---|
| Confirmed (ranked or casual) | Stays open for **48 hours**, then becomes read-only |
| Cancelled or expired | Read-only **immediately**, with a system message |
| Disputed | Stays open until an admin resolves it, then 48 hours more. Admins can read it when reviewing the dispute (logged in the audit trail) |
| Invalidated | Read-only immediately |

- **Countdown banner** in the last hours: "This chat closes in 3 hours. Add Player 07 as a friend to keep talking." This is the natural path into Friends.
- **After closing:** the history stays readable, but nobody can post.
- **Deleted after 90 days** for privacy, in line with Sri Lanka's data-protection rules (PDPA). Reported messages are kept until the report is resolved.
- A background job closes due chats every few minutes, using the `closes_at` time saved on each chat.

### 3.4 Rules

- Only members can read or post.
- Blocking someone closes every chat you share with them, immediately, for both sides.
- Every message has **Report**. Reports go to the existing admin moderation queue with the message attached.
- Rate limit: 20 messages per minute per user per chat (same as session chat today).
- A short safety tip in new chats: meet at public venues, keep personal details private until you're comfortable.

---

## 4. Phase 1: Real-time foundation

### 4.1 Recommendation

Use **WebSockets served by the Go API**, with **Redis pub/sub** to share messages between API servers. We already run Redis (Upstash) and the `go-redis` client supports pub/sub. This avoids a paid third-party chat service and keeps safety rules (members only, blocks, rate limits) in our own code.

```
Browser ──wss──> Go API (any instance) ──publish──> Redis channel user:{id}
                       ▲                                   │
                       └──────── subscribe ◄───────────────┘
```

- **One connection per signed-in user**, carrying every chat they're in plus live notifications. Each conversation does not need its own connection.
- **Sending goes through a normal API call** (`POST /v1/conversations/:id/messages`). The server checks permissions, saves the message to Postgres, then publishes it. Saving first means nothing is lost if the live connection drops.
- **Every message carries a client-generated ID**, so tapping send twice or retrying on a bad connection never creates duplicates.
- **On reconnect**, the client asks for everything after the last message it has (`?after=<id>`) and fills the gap.
- If WebSockets are blocked, the app falls back to checking every 10 seconds while a chat is open.

### 4.2 Hosting notes

- The frontend on Vercel can't hold WebSocket connections, so the browser connects **directly to the Go API** (Fly.io or Cloud Run). Both support WebSockets. Cloud Run cuts connections after up to 60 minutes; the client reconnects silently.
- **Sign-in for the socket:** the browser doesn't hold the API token (it lives in a secure cookie on the web app). The web app asks the API for a **one-time socket ticket** valid for 60 seconds, and the browser opens `wss://api…/v1/realtime?ticket=…`.
- **Pilot scale** (hundreds of users) fits easily on one small API machine. Redis pub/sub lets us add machines later without changes.

### 4.3 Alternative considered

A hosted service (Ably, Pusher, Supabase Realtime, Stream) would be quicker to start, but it adds a monthly cost per connection, a second place where chat data lives (relevant for PDPA), and duplicated permission checks. Self-hosting is reasonable because we already have Redis and a Go API.

### 4.4 Push notifications

Chat isn't useful if people only see messages when the app is open, so web push ships in Phase 1:

- Standard Web Push through the existing PWA service worker. This needs a VAPID key pair; there's no Firebase dependency.
- **iPhone users only get web push after adding Fiero to their Home Screen** (iOS 16.4 or later). The app should prompt for this after the first accepted challenge.
- Push is sent only when the person **isn't connected** right now, to avoid duplicates.
- Settings: per-type toggles (messages, challenges, results) and a quiet-hours window.
- This also fills the "push notifications: not started" gap in the PRD.

---

## 5. Phase 2: Friends and direct messages

### 5.1 Friends

- **Add friend** on player profiles, in match chats, and on the match result screen ("Good game. Add Player 07?").
- Requests can be accepted, declined (silently, so the sender isn't told) or cancelled. A pending request expires after 30 days.
- **Who can send you requests** (privacy setting): everyone, people I've played with (default), or nobody.
- Unfriending is silent. Blocking removes the friendship and closes the DM.
- Friend limit for the pilot: 500.

### 5.2 Direct messages

- **Friends only.** No messages from strangers. This is the most effective safety rule we have.
- Permanent: no auto-close. Either person can delete the conversation from their own view.
- Same features as match chat: quick replies, a "challenge from chat" card, typing, seen receipts.

### 5.3 Built on friends

- **Challenge a friend:** one tap from their profile or the DM, pre-filled with the sport and format you usually play together. This reuses the quick challenge (PRD 5.3 D), which is already built: the same choices (sport, rated or casual, when, where), sent to the friend instead of shown as a QR code.
- **Friends leaderboard:** the "Friends" view of the Ranks tab (PRD 8.1 social rankings).
- **Friends activity** on Home: "Player 12 climbed to Club Striker", "Player 04 won the Saturday knockout". Opt-out in privacy settings.
- **Rematch** on the result screen, available to anyone you just played, friend or not.

### 5.4 Squad chat

Squads already exist but have no chat. Each squad gets a group conversation, with squad admins able to pin messages and remove members' messages.

---

## 6. Phase 3: Community threads

Regional and global message boards, organised by **sport × area**:

- Colombo Badminton, Colombo Padel, Sri Lanka Tennis, Global Pickleball, and so on.
- Players are auto-joined to their area and sports and can follow others.

**Post types:**

| Type | Example |
|---|---|
| Discussion | "Best indoor courts in Colombo 05 for evenings?" |
| Looking for a game | "Need a 4th for padel Saturday 7am, around 1,250." Links to an open match |
| Tournament announcement | Auto-posted when a knockout opens registration, with a Register button |
| Session promo | A club night with an RSVP button |
| Result highlight | Opt-in share of a big win or a tier-up |

**Format:** posts with threaded replies, reactions and a "new posts" live update. It's a board, not a fast chat room, so it doesn't need instant delivery. It uses the same live connection to show "5 new posts".

**Moderation** (needed before launch, not after):
- Report on every post and reply. Posts auto-hide after 3 reports from different users until reviewed.
- Rate limits, plus lower limits for accounts less than 7 days old or with no confirmed match.
- Word filter for slurs and obvious spam (links from new accounts held for review).
- **Community moderators:** trusted players or club organisers per board, with remove and pin powers, all logged in the audit trail.
- Images allowed in Phase 3 only, with size limits and an automatic safety scan.

---

## 7. Phase 4: Partners and sponsored posts

The business side, matching PRD 18 (venue partnerships, sponsored competitions):

- **Partner accounts** for clubs, venues, coaches, sports shops and brands. They apply through an "Advertise with Fiero" form. An admin approves each one.
- **Sponsored posts** in community threads and the Discover tab, always labelled **"Sponsored"**, targeted by **area, sport and skill tier**. Partners pick the audience; Fiero never shares who those players are. Targeting works on groups, never individuals (PDPA).
- **Sponsored tournaments:** a partner can put their name on a knockout ("Weekend Open, presented by…").
- **Venue pages:** verified venues can post court availability and offers.
- **Rules:** frequency cap (at most 1 sponsored item per 10 posts), no sponsored content in private chats or DMs, a "fewer ads like this" control, and nothing that affects ratings or rankings, ever.
- **Partner dashboard (later):** impressions and clicks, all aggregated.

---

## 8. Data model

One general set of tables covers every kind of chat, so Phases 2 to 4 add rows rather than new systems.

```
conversations
  id, kind (match | direct | session | squad | tournament)
  match_id?, session_id?, squad_id?, tournament_id?
  status (open | read_only | closed), closes_at?, created_at

conversation_members
  conversation_id, user_id, role (member | admin)
  last_read_message_id, muted_until?, joined_at, left_at?

messages
  id, conversation_id, sender_id (null for system messages)
  client_msg_id (unique per sender), kind (text | system | card)
  body (≤ 1,000 chars), payload (JSON for cards), created_at, edited_at?, deleted_at?

friendships          (Phase 2)
  user_low_id, user_high_id, status (pending | accepted), requested_by, created_at, accepted_at?

push_subscriptions   (Phase 1)
  user_id, endpoint, keys, user_agent, created_at, last_used_at

community_boards / posts / replies / reactions   (Phase 3)
partners / sponsored_placements                  (Phase 4)
```

- The existing `session_messages` table is copied into `conversations` (kind `session`) and then retired.
- Reports reuse `user_reports` with an optional `message_id`.
- Indexes: messages by `(conversation_id, created_at)`; members by `(user_id)` for the inbox.

---

## 9. API outline (Phase 1 and 2)

| Method | Path | Purpose |
|---|---|---|
| POST | `/v1/realtime/ticket` | One-time socket ticket |
| GET | `/v1/realtime` (WebSocket) | Live events: messages, typing, read receipts, notifications |
| GET | `/v1/conversations` | Inbox: my chats with last message and unread count |
| GET | `/v1/conversations/:id/messages?after=&before=` | History, paged |
| POST | `/v1/conversations/:id/messages` | Send (with `client_msg_id`) |
| POST | `/v1/conversations/:id/read` | Mark read up to a message |
| POST | `/v1/conversations/:id/typing` | Typing signal (not stored) |
| POST | `/v1/messages/:id/report` | Report a message |
| POST | `/v1/push/subscribe`, DELETE `/v1/push/subscribe` | Web push on and off |
| POST | `/v1/friends/requests` | Send a friend request (Phase 2) |
| POST | `/v1/friends/requests/:id/respond` | Accept or decline (Phase 2) |
| GET | `/v1/friends`, DELETE `/v1/friends/:userId` | List and remove (Phase 2) |
| POST | `/v1/direct/:userId` | Open or get the DM with a friend (Phase 2) |

---

## 10. Screens

- **Inbox** (new): a "Messages" entry, reached from a chat icon in the top bar rather than a sixth tab. Sections: Match chats (with countdowns), then Friends (Phase 2).
- **Chat screen:** match card on top, messages, quick replies above the keyboard, and a closed-state banner.
- **Match detail page:** an "Open chat" button with an unread dot.
- **Player profile:** "Add friend" (Coming soon in Phase 1), "Message" for friends (Phase 2).
- **Settings:** push toggles, quiet hours, read receipts on or off, who can send friend requests.
- **Community tab or Discover section** (Phase 3).

---

## 11. Measuring it

| Metric | Why |
|---|---|
| Accepted challenges that become played matches, with vs without chat use | Does chat get people onto the court? |
| Time from acceptance to first message | Is chat discoverable? |
| Rematch rate within 30 days | Do friends and rematch work? |
| Friend requests sent from closing match chats | Does the countdown nudge work? |
| Reports per 1,000 messages | Safety health |
| Push opt-in rate (and Home Screen installs on iPhone) | Can we reach people? |

---

## 12. Build order for Phase 1 (estimate: 2 to 3 weeks for one developer)

**Built.** All eight steps are done. Where the code lives:

| Piece | Backend (`game-elo-backend`) | Frontend (`game-elo`) |
| --- | --- | --- |
| Tables | `migrations/0011_conversations_and_push.sql` | |
| Chat rules, closing, retention | `internal/modules/chat/service.go` (sweeper runs every 5 minutes) | |
| Live connection | `internal/realtime/hub.go` | `components/chat/realtime-provider.tsx` |
| Push | `internal/modules/push/push.go`, `cmd/vapidkeys` | `public/sw.js`, `components/chat/push-toggle.tsx` |
| Screens | | `app/messages`, `components/chat/chat-thread.tsx`, session page, match page |
| Tests | `internal/modules/chat/chat_test.go`, `internal/modules/push/push_test.go`, `scripts/e2e-chat.mjs` (40 checks) | |

Notes from the build:
- Session chats admit people by RSVP, as before. The old `/v1/sessions/:id/messages` paths still work and now read and write the new tables.
- Match chats only open for matches arranged by challenge. Session and knockout matches keep using their session or tournament pages.
- When the live connection drops, screens fall back to checking every 10 seconds and catch up when it returns.
- Admins reading a disputed chat (section 3.3) is not built yet: it needs an admin screen.

1. Migration: conversations, members, messages, push subscriptions. Move session chat data across.
2. Conversation service: create a match chat on challenge acceptance, post system messages from match events, close due chats (48 hours after the match ends).
3. Real-time gateway: socket ticket, WebSocket endpoint, Redis pub/sub, reconnect catch-up.
4. Web push: VAPID keys, subscribe endpoint, sending when the user is offline, service worker handler.
5. Frontend: inbox, chat screen, unread badges, "Open chat" on match detail, the Home Screen prompt on iPhone.
6. Safety: report message, block closes shared chats, rate limits, retention job.
7. Tests: membership rules, closing rules per match outcome, duplicate sends, block behaviour.
8. "Add friend" button behind a feature flag, showing "Coming soon".

---

## 13. Decisions

Decided on 20 December 2026:

| # | Question | Decision |
|---|---|---|
| 1 | How long match chat stays open after the match | **48 hours**, then read-only |
| 2 | Retention | Closed match chats are **deleted 90 days** after closing (reported messages kept until the report is resolved) |
| 3 | Photos in Phase 1 | **No.** Text only until moderation tools exist (photos arrive with Phase 3 moderation) |
| 4 | Doubles | **One shared chat** for all 4 players. No private chat per pair |

Still open:

1. **DMs friends-only?** Recommendation: yes (Phase 2).
2. **Partner pricing model** (Phase 4): flat monthly listing, or per-campaign?
