# Eventplace backlog and handoff

Last reconciled: **29 December 2026**. This is the working queue for the Eventplace project, not a claim that a public service or pilot exists. Read [VISION.md](VISION.md) first. The current user request overrides this order; update the relevant status and evidence when work changes.

**Status:** `[x]` implemented in the local prototype; `[~]` started or partially implemented; `[ ]` not implemented or not verified. A checked prototype item is not automatically production-ready. Priorities indicate recommended order, not permission to launch, spend, contact people or use real data.

## Resume here

1. **Source handoff:** the first version was built in a local folder without Git. This repository is the initial source handoff. Verify `git status`, `git log -1`, `git remote -v` and `origin/main` before changing or pushing anything. Keep unrelated local files and generated or ignored data out of commits.
2. **Reproduce independently:** follow [AGENTS.md](AGENTS.md#environment) and [README.md](README.md#start-here) in a clean checkout. Run the checks in [Verification](#verification-and-release-evidence), and record fresh results rather than assuming the old local run still applies.
3. **Choose the next product slice:** the local guest, hosting, safety and attendee-sharing journeys exist. The biggest gap is turning the fictional, single-machine prototype into a safe, reliable service. Do not use it with real people until the P0 safety and identity gates below are met.
4. **Do not erase the demo:** the previous machine's ignored SQLite database contains user work. On 29 December its First Wave event was already past; shared names correctly no longer appeared. A fresh empty `EVENTPLACE_DATA_DIR` seeds dates relative to the current Lisbon day. Never reset the existing database just to refresh a demo without the owner's approval.

## Current implementation

The following is implemented **locally**, using fictional people, companies, events and demo identity switching:

- [x] **Brand and shared foundation.** [BRAND.md](BRAND.md) defines the orange poppy, warm colors, type and interactions. npm workspaces share domain logic, client hooks and brand tokens between Expo Router and Next App Router.
- [x] **Guest discovery.** Show nearby fictional events immediately; search and filter by city, category, dates and preferences; preserve filters; save privately; suggest other hosts; share a public link and add public events to a calendar.
- [x] **RSVP and participation.** Going, withdrawal, capacity, FIFO waitlists, promotion and in-app notices. RSVP records intent, not a ticket or guaranteed admission. Confirmed guests can read and contribute to the event discussion; hosts can post updates, remove posts and pause replies.
- [x] **Personal and organizer hosting.** Create, draft, publish, edit, duplicate or cancel events; create up to four weekly dates; manage guests, approvals and check-ins. Public events and invite-only personal plans remain separate, including private companion plans attached to public events.
- [x] **Profiles and fans.** Personal and company profiles, private follow/save state, a company announcement and a simple fan question with aggregate results.
- [x] **Safety prototype.** Blocking, reports, a human review queue and generic receipts; former guests retain a reporting route. Private details and shared names are redacted after failed synchronization and rechecked on return.
- [x] **Configurable “Who's going.”** Each date offers host-only, confirmed-guests or, for public events, everyone-on-Eventplace visibility. Confirmed guests opt in separately. Overlapping avatars open a profile-linked list; hosts retain a separate operational roster. See [Attendee visibility](#p1-preserve-and-extend-attendee-visibility).
- [x] **Local native previews and AI helpers.** Expo web and debug apps have been exercised on iOS and Android simulators. Five scoped OpenCode roles and skills cover QA, privacy, growth, support and operations; they use fictional or redacted inputs and require human oversight.

**Implementation map:** `apps/mobile` contains guest and personal-host screens; `apps/web` contains Next guest pages, `/studio`, `/admin`, the API and SQLite store. `packages/core` contains models, validation, time, shared hooks and server rules; `packages/brand` contains design tokens. Domain tests are in `tests/*.test.ts`, browser/API tests in `tests/e2e/`, and local role guidance in `.opencode/`.

**Hard boundary:** `/api/session` accepts `X-Eventplace-Demo` to select a fictional actor. That is not authentication. SQLite stores a local JSON snapshot, notifications are in-app only, and there is no real payment, email, push delivery, ticketing or production deployment. Do not enter real addresses, identities, reports or credentials.

### Implementation details for the next agent

- Start with `packages/core/catalog.ts` for shared types, `commands.ts` for strict Zod command validation, `discover.ts` and `participation.ts` for product rules, `client.tsx` for shared React hooks and synchronization, and `time.ts` for Lisbon civil time and daylight-saving handling.
- Server-side enforcement is in `packages/core/server/`: `model.ts` defines occurrence and access rules; `events.ts` manages dates and edits; `guests.ts` manages registrations; `going.ts` manages sharing; `view.ts` projects data for each actor; and `seed.ts` creates fictional fixtures. Next persists the versioned snapshot in `apps/web/server/store.ts`.
- `Listing.goingList` is absent when a viewer cannot access the list. An empty `ids` array means access is allowed but nobody is sharing. It contains opted-in profile IDs only; a confirmed viewer also receives their own `sharingRevision`. Never treat an empty list as the operational roster.
- Event edits, registrations, sharing, profile/interests and blocks have independent revisions. A stale command must fail without overwriting a newer decision. Clients sync on navigation/foreground and periodically; a failed sync removes guest-visible private details and attendee lists until access is checked again.
- A private companion plan refers to its public event through `sourceId`; it has separate RSVPs, invitations, visibility and cancellation. Copies do not inherit guests or consent. Weekly dates use `Europe/Lisbon`, keep elapsed duration through daylight-saving transitions and reject ambiguous or skipped times.
- A fresh seed makes `first-wave` a future public example with four fictional confirmed guests, three sharing. The persistent local database does not advance events automatically. Use an isolated empty data directory for a new demo instead of changing someone's saved one.

## P0 · Make the project reproducible and safe to advance

### [~] Publish and maintain the source handoff

The prototype, tests, brand, shared instructions and planning documents belong together in the repository. The owner requested that agents commit and push task changes directly to `main`; follow [AGENTS.md](AGENTS.md#commit-and-push), including its safeguards for unrelated work and protected or inaccessible remotes.

**Next:** set up Codex Cloud and repeat the documented checks there. A clean local clone installed and passed the domain and browser suites on 29 December. Keep local databases, `.env` files, build output, native generated projects and backups untracked.

**Done when:** a fresh environment can install, start both apps, exercise the demo, run checks and identify the remote and `main` without access to the original laptop. Record failures and platform limitations.

### [ ] Add repeatable CI and deployment foundations

- Install from `package-lock.json` on a supported Node version. Run TypeScript, lint/complexity, domain tests, a production Next build, Playwright and Expo exports in isolated jobs. Keep a failing test capable of blocking release.
- Use synthetic fixtures and isolated storage. Preserve useful failure artifacts without leaking private data or secrets. Pin and review CI dependencies, use least-privilege credentials, and separate preview/staging from any future production.
- Choose hosting and a persistent data store, external health checks, alerting, backup/restore and rollback. Document owners, costs, recovery objectives and access. Do not treat the local SQLite snapshot as a production datastore.
- **Accept:** a clean checkout passes CI; a deliberately failing check is detected; a staging smoke test, rollback and restore are demonstrated before any real pilot.

### [ ] Resolve the current dependency security advisory

On 29 December 2026, `npm audit --audit-level=moderate` reported **one high-severity dependency vulnerability**. The installed `node-forge@1.4.5` is pulled in by Expo's CLI and code-signing-certificate tooling. The audit offered a fix; its runtime exposure and the appropriate compatible update have not been assessed.

- Review the current advisory and Expo compatibility, update the affected dependency and lockfile through npm, and avoid a blind bulk upgrade. Do not change the dependency graph just to make the count disappear.
- **Accept:** rerun the audit, `npm run check`, `npm run test:e2e`, Expo exports and Expo dependency checks. Test native builds where available and record any unresolved advisory or verification gap before release.

### [~] Replace demo identities with real authentication and authorization

The domain already checks actor and role after a demo identity is selected. The API currently trusts a caller-supplied demo header, so those checks do not establish a real identity.

- Choose and integrate a managed sign-in system and verified sessions; protect administrative accounts with MFA. Distinguish guests, personal hosts, company owners/managers, assigned event hosts and reviewers. Verify organization authority independently before granting management.
- Enforce permissions in trusted server code for every read, command, export, background job and cache—not only in the UI. Assign access per event and organization; a company employee or moderator must not automatically receive every operational roster.
- Remove or isolate demo switching and seed data from the real service. Do not accept a production identity from a client-controlled header.
- **Accept:** tests for signed-out, wrong-account, cross-company, stale, blocked, removed and reviewer requests across API and UI; failed checks reveal no private data. A human reviews the role matrix and deployment before real data is accepted.

### [~] Protect private invitations, addresses and retention

The prototype already requires an invitation, request and host approval before revealing a private address. Its identities and invitations are fictional and are not a launch security boundary.

- Bind invitations to verified recipients; make them expiring, revocable and single-use. Opening or forwarding a link must not accept or admit anyone. Reissue invalidates the old invitation; wrong-account responses remain generic.
- Recheck membership, approval, blocking, cancellation, event version and expiry on each private read and send. Pending, waitlisted, withdrawn and removed people cannot see the address or discussion. Hide private addresses after event end and on failed access checks.
- Keep private details out of public search, profiles, previews, analytics, outbound notices and AI inputs. Review data categories, processors, location, backups, access logs, deletion, retention and incident holds with a qualified human. A proposed 30-day private-data expiry in the research is **not an approved policy**.
- **Accept:** tests for forwarded/revoked links, simultaneous acceptance, stale approvals, removal with a page open, offline/reconnect and copies in exports/caches. Provide account/data deletion and a human-owned escalation path before launch.

### [ ] Establish safety coverage and launch controls

- Define rules, reporting, blocking, receipts, human review, appeals and moderation authority. A host cannot suppress a platform report or decide an appeal about themselves. Provide a way to report after removal and an appropriate public contact.
- Name primary and trained backup responders, staffed hours, time zone, urgent escalation and handoff procedure. Threats, exposed private information and imminent harm bypass AI. If coverage is unavailable, pause affected publication, invitations, location disclosure and posting while preserving reporting, status, withdrawal and cancellation.
- Resolve jurisdiction, age/child-access, privacy and app-store obligations with qualified review. Start with adult, public-venue events from known hosts; defer home parties and high-risk use until revocation and urgent backup work.
- **Accept:** rehearse an exposed address and an unavailable responder with synthetic data; record containment, acknowledgment, owner and recovery. No automated safety decision or unsupported safety/compliance claim.

### [~] Make cancellations and delivery reliable

The prototype cancels a date, closes registration and discussion, clears sharing and creates in-app notices. It does not deliver email/push or reconcile external delivery.

- Add a durable, idempotent notification/outbox workflow with recipient and event-version checks at send time. Suppress obsolete reminders and duplicates; recheck access after removal, blocking or cancellation. Display pending and failed deliveries to the host with a human fallback.
- Preserve a permission-checked cancellation status and support calendar updates. Distinguish a sent/delivered notice from proof that a guest saw it.
- **Accept:** concurrent last-seat requests produce one confirmation; a cancellation during a provider outage remains cancelled; retries do not create duplicate notices or reveal private details. Rehearse reconciliation and backup escalation.

## P1 · Complete the local pilot journey

### [ ] Recruit and validate one local community

This is a proposed experiment, not completed user research. Use founder introductions to find three independent recurring hosts in one area and time zone, with spare places on different days, public venues and a welcoming solo/beginner experience. Tennis, board games or another activity is acceptable; choose based on actual access, not the fictional Lisbon fixture.

- Ask each host for permission to list the next four dates, identify an authorized editor and agree how to correct or withdraw a listing. Hosts approve price, venue, eligibility, capacity, copy and any media rights.
- A host should get a useful RSVP link even with no marketplace traffic. Keep one event identity through schedule changes and cancellation; avoid resurrecting old dates when a series is regenerated.
- **Accept:** at least three hosts are ready, reachable and able to publish/maintain actual dates, with safety coverage and a staffed fallback. If only one participates, validate host utility before claiming discovery.

### [~] Improve discovery without using private attendance

The prototype filters by city, category, dates, interests and simple availability. Recommendations are deterministic and use public listings, interests and follows; the more specific local pilot ranking below is proposed work.

- Collect only a chosen area or public venue, distance/radius, available time window and optional activity, skill level and solo preference. Do not infer home or require contact uploads. Model missing required host details explicitly.
- Filter public, published, approved, future, eligible and available events before ranking. Respect blocks, time, radius, price, level and capacity. Return distinct hosts first; explain matches in plain language. Offer a wider search or clearly labeled next date when supply is low.
- Keep private plans, guest identities, friends' RSVPs and discussion content out of recommendations and attribution. Do not boost an event just because it was reposted or is already popular.
- **Accept:** tests for zero preferences, empty results, missing eligibility, multiple dates from one host, blocked hosts, cancelled/full/started events and private-event exclusion. Compare actual search coverage with the proposed pilot metrics before tuning weights.

### [~] Make invitations effortless to share

Public event links, invitation images and direct RSVP entry points exist locally. The goal is an invitation people genuinely want to pass along, not a claim that the product is already viral.

- Let a guest understand the event and begin the appropriate RSVP flow from a link without an app install or unnecessary onboarding. Keep private companion plans and their invitees separate from the public event.
- Test link previews, accessibility, return visits and mobile opening on supported browsers and devices. Measure voluntary shares and subsequent visits only with an agreed, privacy-preserving measurement plan.
- **Accept:** a recipient can open a public event, understand time/place/price and respond; forwarding the link never joins them, exposes a roster or grants access to a private event.

### [~] Measure attendance, return and cross-host discovery

The prototype stores private post-event yes/no feedback and shows aggregate check-ins for completed public dates. It does **not** establish that a recommendation caused a visit, or implement the proposed consented attribution study.

- Define a consented, minimal pilot cohort and observation window. Track first-time participants from each origin host, recommendation opens, RSVPs and private attendance responses. Keep nonsearchers and no-results searches in denominators; silence is unknown, not a no-show.
- Report separately: first search coverage across distinct hosts; participants who report visiting a different host after opening a recommendation; repeat attendance at the origin; and host renewal. Delete temporary attribution links after analysis and share pooled results only.
- Initial hypotheses from the plan: 70% of first completed searches offer two eligible alternatives; 3 of the first 30 enrolled visitors attend across two destination hosts; 2 of 3 hosts publish another block. Under 30 participants is inconclusive. These are decision thresholds, not measured outcomes.
- **Accept:** a reviewed measurement plan specifies consent, denominators, missing data, window, retention and access; a synthetic walkthrough produces correct counts without exposing private events or individual histories.

### [~] Make arrival and repeat visits easier

The app already shows date, venue, solo suitability, host information and upcoming public dates. Research proposed an optional “Find the flag” arrival aid; it has not been validated or implemented as a distinct feature.

- Explore a host-selected symbol and confirmed landmark/time, without live tracking or broadcasting arrival. Example: “Look for the yellow poppy at the east gate.” Test whether it helps guests find the group without adding host or RSVP friction.
- After an event, offer a published next date or a voluntary follow. Never auto-follow or expose a person's attendance history.
- **Accept:** test both successful and missed arrivals, RSVP abandonment, host effort and a second distinct visit. Keep this optional or remove it if evidence does not support it.

### [~] Reduce routine support while preserving human ownership

- Complete clear self-service paths for status, waitlist, withdrawal, venue changes, calendar snapshots, reporting and contact. Hosts handle event logistics; the platform handles identity, safety, disputed ownership and broken state.
- Measure weekly minutes including rechecks, corrections, handoffs, incidents and maintenance. Target 300 minutes, retain another 300 for peaks, and account separately for hosts, contractors and acquisition. These are planning assumptions, not observed savings.
- Forecast deadline pressure, not just weekly totals. Defer optional growth above 300 minutes, secure backup above 480, and stop new publication at 600 while completing safety work. Reassess these thresholds from actual evidence.
- **Accept:** a real pilot log records work and outcomes; an exception can be handed to a named person before the event starts. No promise of round-the-clock monitoring.

## P1 Preserve and extend attendee visibility

### [x] Local configurable list and consent

Implemented in `packages/core/server/going.ts`, `events.ts`, `guests.ts`, `view.ts`, shared client hooks and both clients' `ui/going.tsx` and `ui/guest-list.tsx`. Tests: `tests/going.test.ts`, `tests/e2e/going.spec.ts`, `api.spec.ts`, `hosting.spec.ts` and `accessibility.spec.ts`.

- New dates, old records without a setting, copies and private companion plans default to **Host only**. Hosts can choose **Confirmed guests**, or **Everyone on Eventplace** for public events only.
- A guest must be confirmed and affirmatively opt in to share their name, photo and profile link. They may view an eligible list without appearing; turning sharing off preserves the RSVP. Counts include only names visible to that viewer, not the full roster.
- The host's operational roster is separate. Do not disclose pending requests, invitations, waitlist status, check-ins or nonconsenting attendees in a guest list, public HTML, calendar file or social preview.
- Each date has independent settings. Audience changes clear prior consents; withdrawal, removal and guest–host blocking revoke sharing. Peer blocks hide names both ways. Cancellation, event end, revoked access and failed sync hide the list.
- Event and sharing revisions prevent stale saves from widening an old consent or resurrecting it after a guest hides, leaves or rejoins. Live visibility-only edits do not reschedule the event or send time/place notices. Preserve keyboard focus and accessible audience explanations.

### [ ] Carry these guarantees into a real service

Apply the same rules to verified identities, persistent storage, caches, realtime clients and notification workers. Decide consent and backup retention, account deletion and incident handling; warn that screenshots cannot be recalled.

**Accept:** cross-role integration tests for public and private events, waiting/approved/removed states, peer and host blocks, changing audience on another device, failed sync, cancellation and expiry. Verify old consent cannot reappear after retry or re-registration, and that no shared-list field leaks through SSR, metadata or exports.

## P2 · Broader product and business

### [~] Prepare the mobile app for real distribution

Expo guest journeys and installed iOS/Android **debug** builds have been checked locally. Debug builds depend on Metro and are not signed, production releases or app-store submissions.

- Decide release infrastructure, API hosts, build profiles, signing, update and rollback procedures. Review deep links, onboarding, permissions, accessibility and notification settings on real supported devices.
- Complete the identity, privacy, account-deletion, reporting and moderation gates above; check current Apple and Google policies for the actual app and intended market.
- **Accept:** a human-reviewed release candidate works without a development server, passes end-to-end and native-device checks, and has verified distribution, recovery and support procedures.

### [~] Complete organizer and community tools

Profiles, following, event announcements and one aggregate fan poll exist locally. Validate what repeat hosts need before adding more.

- Test company ownership and assigned staff roles, multiple organizers, event review and future-date approval. Design a safe host-contact path and accessible organizer onboarding.
- Consider an optional public-event digest, notification preferences and frequency limits only with explicit consent and reliable delivery. Keep individual follows and votes private; do not add follower exports, unsolicited marketing, DMs, uploads or paid promotion by default.
- Expand discussions only with the moderation, block, report and coverage controls above. Confirm posting visibly discloses the author to current and later confirmed guests.
- **Accept:** a host can complete and recover from routine publishing, update and cancellation without platform intervention; guests can follow and unfollow without being added to marketing.

### [ ] Test paid organizer software

Keep basic hosting and attendance accessible. Once organizers independently publish again, test one disclosed local monthly price for useful tools such as branded schedules or aggregate return measures.

**Accept:** use hosted checkout and self-service cancellation only after assigning billing support and implementing entitlement, payment-failure and cancellation recovery. Measure eligible hosts, payments, second-month renewals, delivery cost and support time. Do not treat clicks as revenue or commit to a price from competitor examples.

### [ ] Defer ticketing, resale and protection

The long-term vision includes third-party ticket sales/resale and potentially protection against fake tickets. None exists or is promised in the prototype.

**Before building:** identify the official seller and market, verify seller and ticket-transfer validity, and assign ownership of fulfillment, payments, refunds, chargebacks, disputes, fraud losses and support. Any insurance-like product requires an appropriate partner, funded claims, clear exclusions and qualified local advice. An RSVP remains separate from admission.

## P2 · AI software factory

### [~] Evaluate the existing local roles

The project contains one on-demand assistant pattern with separate OpenCode roles/skills for growth, support, privacy, QA and operations. Local synthetic exercises were run during the prototype; they are not evidence of production safety, adoption or founder time saved. Read [AI software factory playbook](reports/AI%20software%20factory%20playbook.md).

- Keep fresh task-scoped permissions, synthetic or redacted inputs, independent verification and one human owner for exceptions. Do not give assistants production credentials, private rosters, spending, publishing, sends or authority over safety decisions.
- Reproduce each role's installation and access boundaries in a clean environment. Test forbidden actions and missed urgent escalations. Make support self-service better before adding a drafting workflow.
- **Accept:** a human reviews representative outcomes, records failures and measures total time including review and corrections. Retain an assistant only if quality stays acceptable and verified work takes less time; assume zero savings until measured.

## Verification and release evidence

| Check | Command or evidence |
| --- | --- |
| Types, complexity, domain/privacy tests | `npm run check` |
| Next production build, API, web, Expo web, accessibility and recovery | `npm run test:e2e` after `npx playwright install chromium`; free ports `3410` and `8183` required |
| Expo bundles | `EXPO_NO_TELEMETRY=1 EXPO_OFFLINE=1 npm run export` |
| Expo dependency health | From `apps/mobile`: `npx expo-doctor` and `npx expo install --check` |
| Native UI | Run iOS and Android simulators when available; web results are not native proof |
| Visual and accessibility | Review desktop and 320 px, keyboard focus, screen-reader labels, touch targets and relevant axe results |

On 29 December 2026, a clean local clone installed with `npm ci`; `npm run check` passed **72 domain tests** and `npm run test:e2e` passed **60 browser/API journeys** there and on the original machine. A fresh isolated demo showed First Wave's three sharing guests on Next and Expo web. Expo exported Android, iOS and web bundles on the original machine. Native simulator checks passed on 23 December. The 29 December dependency audit found the high-severity issue above. Codex Cloud itself has not been verified. Record fresh commands, exit statuses, failures and untested journeys on each task.

Before a public pilot, independently rehearse simultaneous last-seat requests, cancellation with delivery failure, private invitation revocation, a restored backup, a failed access check and an unavailable safety responder. A human owns release, support, moderation, outreach, money and legal decisions.

## Reference decisions and open questions

- [Launch and operations plan](reports/Eventplace%20launch%20and%20operations.md): pilot, discovery, privacy, operations and release gates.
- [Discovery research](research_notes/Eventplace%20launch%20and%20operations/discovery.md), [safety research](research_notes/Eventplace%20launch%20and%20operations/safety.md), [capacity model](research_notes/Eventplace%20launch%20and%20operations/capacity.md) and [product research](research_notes/Eventplace%20launch%20and%20operations/product.md) contain proposals and source limitations. Where older research assumes fully private RSVPs, the separate opt-in rules in this backlog and the current implementation supersede that assumption.
- Still undecided: pilot location and activity; provider choices; verified identity and organization model; applicable jurisdictions and age protections; retention and deletion policy; staffed backup; actual hosting/delivery costs; and whether hosts will pay. Do not present these as settled.
