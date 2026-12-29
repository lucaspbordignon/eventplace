# Eventplace

Find something to do, join the group, or host your own event. Try the **Expo guest app** alongside **Next.js Host studio**. Both use the same local data.

**Local prototype · fictional data only.** Anyone with access to the demo can switch identities, including the review team. Keep both servers on loopback. Don’t enter real addresses, guest details, credentials or reports.

## Start here

Use Node **24.12+** with npm workspaces. Tested on macOS with Node 26.7 and npm 11.19. Run commands from the project root.

```sh
SHARP_IGNORE_GLOBAL_LIBVIPS=1 npm ci
npm run dev
```

In a second terminal:

```sh
npm run mobile
```

Open [Expo guest preview](http://127.0.0.1:8081/) in a phone-sized browser or press `i` / `a` in Metro for an iOS simulator / Android emulator with a compatible Expo Go. `npm run preview` starts the same Metro server and opens a browser. Use one Metro command at a time.

### Codex Cloud

Create or select a Codex Cloud environment with this repository and Node **24.12+**. During environment setup, install the workspace and the browser needed by Playwright:

```sh
SHARP_IGNORE_GLOBAL_LIBVIPS=1 npm ci
npx playwright install chromium
```

If Chromium's system libraries are missing on Linux, install them during setup with the environment's permission, for example using `npx playwright install --with-deps chromium`. Run the checks in [Verify and maintain](#verify-and-maintain) inside the sandbox. The demo is limited to local origins; a forwarded public hostname may not work and must not be used to expose real data.

Configure Git and permitted outbound access separately if the agent is expected to push during its task. Do not put credentials in the repository. If the cloud environment or branch protection prevents a push, preserve the work and report the blocker.

| Open | What to try |
| --- | --- |
| [Discover](http://127.0.0.1:3000/) | Guest web app and destination for shared links. Start as Maya Costa. |
| [Who’s going](http://127.0.0.1:3000/event/first-wave) | In a fresh demo, open First Wave Surf Club on the web or in [Expo](http://127.0.0.1:8081/event/first-wave). Three of four fictional guests share their profiles until it ends. |
| [My plans](http://127.0.0.1:3000/plans) | Upcoming plans, invitations, personal hosting, followed hosts and past events. |
| [Inbox](http://127.0.0.1:3000/inbox) | Maya starts with a private birthday invitation and a Jazz in the Courtyard update. |
| [Host studio](http://127.0.0.1:3000/studio) | Starts as Afterglow Social Club. Use the organizer menu to switch clubs. |
| [Safety review](http://127.0.0.1:3000/admin) | Review fictional reports and see aggregate check-ins from completed public events. |

Switch between **Maya Costa**, **Leo Alves** and **Nia Ramos** in Profile. Web and Expo remember their guest separately. Studio has its own organizer selection. Clients refresh on navigation, on return to the app and every ten seconds. Pull down in Expo to refresh immediately.

### Fresh isolated demo

Seed dates are relative to the day a database is created; an existing database keeps its old dates. To try a fresh demo without changing it, use free ports `3411` and `8184`. From the project root:

```sh
mkdir -p test-results
export EVENTPLACE_DATA_DIR="$(mktemp -d "$PWD/test-results/demo-XXXXXX")"
npm run dev -w @eventplace/web -- --port 3411
```

In a separate terminal:

```sh
EXPO_PUBLIC_API_URL=http://127.0.0.1:3411 npm run start -w @eventplace/mobile -- --port 8184
```

Open `http://127.0.0.1:3411/event/first-wave` or `http://127.0.0.1:8184/event/first-wave`. The temporary database is ignored by Git. Stop only the servers you started.

## Try the demo

1. **Guest → host → guest.** As Maya, open [Sunset Sessions](http://127.0.0.1:3000/event/sunset-sessions) and choose **I’m going**. Open the [studio guest list](http://127.0.0.1:3000/studio/events/sunset-sessions) and search for `maya`. Try `pinto ines` to find Inês Pinto, then check her in or undo it. Send a host update, open it from Maya’s Inbox, post a reply and check the studio Inbox.
2. **Private birthday.** Open the private invitation as Maya and choose **Request to join**. Switch to Nia, open **My plans → Hosting → Nia’s Birthday Picnic**, then approve Maya. Switch back to see the address. Removing Maya revokes access; she can still report the event from Inbox. Declining requires a new invitation to return.
3. **Find a group.** Search `tennis` in Lisbon. Open Rally Club, Green Line Tennis or Westside Courts directly, or look under **Another night?** on an event. With the other filters cleared, search `kiln` to find Atelier Lado B through its bio even when no date matches.
4. **Hear from a host.** Follow [Afterglow](http://127.0.0.1:3000/host/afterglow), vote on the next set and open **My plans → Following**. On the [studio company page](http://127.0.0.1:3000/studio/profile), check the vote totals and edit the public announcement. One announcement of up to 280 characters appears on the profile and in Following for seven days. It sends no Inbox alert. Unfollowing removes the vote.
5. **Make a plan with friends.** Open **Share event** on a future public date. Copy the link, view the invitation image, or create a separate private meetup. Friends respond to each event separately. Changes to the original date leave the meetup intact.
6. **Try a waitlist.** Join the full [Paint Your Postcard](http://127.0.0.1:3000/event/paint-club). Switch Studio to **Atelier Lado B**, edit capacity from four to five and save. The first eligible guest gets a spot and an inbox notice. If a spot opens while a guest is leaving the waitlist or a host is removing them, the new spot stays confirmed. Review the new status before trying again.
7. **Host a series.** Publish up to four weekly dates from **Create event**. Edit or cancel one independently. Switch back to Afterglow and try [its draft](http://127.0.0.1:3000/studio?tab=drafts) for a single date. Draft invitations stay unsent until publication. If another device edits an event while you’re confirming cancellation or draft deletion, go back and review the changed event before confirming again.
8. **Review a report.** As Maya, report the fictional trumpet comment in [Jazz in the Courtyard](http://127.0.0.1:3000/event/jazz). In Safety review, inspect the reported text and confirm an action. Maya receives a review receipt. The queue starts empty. If a host edits an event during cancellation, the reviewer must check the updated listing and confirm again. Private listings keep a generic label.

### Who’s going

**As a guest:** In a fresh demo, open [First Wave Surf Club](http://127.0.0.1:3000/event/first-wave) and tap **Who’s going** to see Inês, Rosa and Theo. Tap a name to open their profile. Choose **I’m going** to join. Once confirmed, read who can see you and turn on **Show me as going** to appear on the list. Switch it off to hide your name and photo while keeping your spot. You can browse eligible lists without sharing.

**As a host:** In [Host studio](http://127.0.0.1:3000/studio), switch the organizer to **First Wave** and open **First Wave Surf Club**. Personal hosts can use **My plans → Hosting** on web or Expo. Under **Guest list**, select **Who’s going**, choose an audience and **Save visibility**. You can also set it under **Who can see guest names?** when creating or editing an event.

| Audience | Who sees the shared names |
| --- | --- |
| **Host only** (default) | Guests see no list. The host always has the full roster for managing registrations. |
| **Confirmed guests** | Current and future confirmed guests on this date, including people promoted from the waitlist. |
| **Everyone on Eventplace** | Personal profiles can view the list before joining. Available only for public events. |

Only confirmed guests who opt in appear. The count reflects visible names. Each name links to a public profile showing the events that person hosts. Requests, invitations, waitlist positions and check-ins stay off the shared list. Public link previews and calendar downloads contain no attendance list. Posting a comment still shows your name in the discussion.

Each date has its own settings. New events, copies, private meetups and older events without a setting start **Host only**. Changing the audience clears shared names and requires fresh opt-ins. Leaving, removal or blocking between guest and host ends that guest’s sharing. Blocking another guest hides shared names from each other while blocked. Lists disappear on cancellation, at event end or after a failed sync. Other devices update on their next successful sync.

### What guests can see

- **Going** records intent. The host sees the guest list. Admission and any door price are separate. **On waitlist** means the date is full. **Awaiting approval** means the host needs to respond.
- Approvals, check-ins, removals and withdrawals apply to the registration you saw. If it changes on another device, review the new status before trying again. For example, an old approval cannot reveal the address after someone withdraws and requests a spot again.
- Saves, follows, interests and individual votes are private. Current and future confirmed guests can see discussion posts and authors. Hosts can pause replies, send event updates to confirmed guests and remove posts. Opening an Inbox item marks just that item read.
- Guests can report an event, discussion post, public announcement or fan question. Reviewers see the submitted evidence. A company post report can only remove the reported version or be dismissed. If a post changes or disappears before submission, the open form keeps the guest’s notes and disables sending. Closing the form discards those notes.
- Profile and interest edits sync separately. If another device saves a change while you’re editing, copy anything you want to keep before choosing **Discard edits and reload**. This also protects organizer profile edits.
- Private details require an invitation, a request and a confirmed spot. The address and description disappear for guests after cancellation, event end, withdrawal, removal, blocking or a failed sync. Previously copied information cannot be recalled.
- Blocking ends follows and outstanding invitations. Existing registrations remain; requests and waitlist promotion pause. Guests can still leave and receive cancellation notices. Manage blocks under **Profile → Blocked profiles**. If another device changes the same block while you’re confirming, go back to review the current setting.
- Only public events have invitation images and calendar files. Download a cancellation before the scheduled end. Calendar imports are snapshots; check the event for changes. Links point to the local server and only work where that server is reachable.

## Reset and storage

```sh
npm run demo:reset
```

This backs up `apps/web/.eventplace/eventplace.sqlite` beside it as `before-reset-<timestamp>.sqlite`, then refreshes all fictional records with dates relative to Lisbon today. A concurrent write stops the reset. If the database doesn’t exist, the first visit creates it. Reload open pages after resetting. Guest and organizer choices remain on each client.

To restore, stop Next, preserve the current database, copy the chosen backup to `eventplace.sqlite`, then restart Next and reload the clients. Use the same **absolute** `EVENTPLACE_DATA_DIR` for Next and the reset command when isolating a demo. Local data and backups are ignored by Git.

## Native development

Expo SDK 58, React Native 0.88, Expo Router. Next serves the API and photos at `http://127.0.0.1:3000` for iOS and web, `http://10.0.2.2:3000` for the Android emulator. `EXPO_PUBLIC_API_URL` overrides the base URL at bundle time. Use an allowed local host, include the port and omit the trailing slash. A physical phone cannot use the computer’s loopback address.

For installed **debug builds**, keep Next and Metro running. With one booted simulator or emulator:

```sh
npm run ios:build
xcrun simctl install booted apps/mobile/ios/build/simulator/Eventplace.app
xcrun simctl launch booted local.eventplace.mobile
```

```sh
npm run android:build
adb reverse tcp:8081 tcp:8081
adb install -r apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n local.eventplace.mobile/.MainActivity
```

- **iOS:** requires Xcode, an iOS simulator runtime and CocoaPods. `scripts/ios.ts` uses iOS 26 navigation APIs in generated RNScreens headers only for Xcode beta `27A5209h` with `react-native-screens@4.31.0`. Rebuild through the script after installing pods. Prefer a stable compatible Xcode for general use.
- **Android:** requires JDK 17, Android SDK, `ANDROID_HOME` or `ANDROID_SDK_ROOT`, and `adb` on `PATH`. The build targets the host’s emulator architecture, ARM64 on Apple Silicon and x86_64 on Intel. If Metro rejects the emulator host, use port reversal and `localhost:8081` as the app’s debug server.

## Verify and maintain

| Command | Purpose |
| --- | --- |
| `npm run check` | TypeScript, ESLint, complexity limits and domain/privacy tests. |
| `npx playwright install chromium` | Install the browser once before the first browser suite. |
| `npm run test:e2e` | Build Next, then exercise production Next, Expo web, shared API, accessibility and recovery. Requires free ports 3410 and 8183. Uses isolated SQLite under `test-results/`. |
| `npm run build` / `npm start` | Build and serve Next locally. Stop the dev server before using port 3000 for `npm start`. |
| `npm run export` | Bundle Expo for Android, iOS and web into `apps/mobile/dist/`. The API is still required. |
| `npx expo-doctor` / `npx expo install --check` | Run from `apps/mobile` to check Expo configuration and dependency compatibility. |
| `npm run assets` | Regenerate web tokens, SVG mark and Expo icon from `packages/brand`. |
| `npm run photos` | Refresh local Unsplash images and thumbnails using `curl` and Sharp. Requires network access; existing images are included. |

`apps/web` contains the Next App Router screens, API routes and SQLite store. `apps/mobile` contains the Expo screens and native controls. `packages/core` shares discovery, time, participation, validation, React hooks and client synchronization. `packages/core/server` enforces visibility and commands. `packages/brand` shares the palette, spacing, typography and illustration paths.

Dates use `Europe/Lisbon`. Weekly occurrences keep their local start time; duration uses elapsed minutes. The editor rejects ambiguous or skipped start and end times. The demo API selects a fictional actor using `X-Eventplace-Demo`; server-side role checks apply to that selection. SQLite stores a versioned snapshot for a small local demo.

## Local AI workflows

Project-local [agents](.opencode/agents/) and [skills](.opencode/skills/) are available on demand in OpenCode. For example: “Use the eventplace-support subagent to draft a reply to this fictional question: I joined the waitlist. Do I have a place?” Use redacted or synthetic inputs. A human owns messages, moderation, outreach, incidents and releases.

| Role | Input → result |
| --- | --- |
| `eventplace-growth` | Anonymized interviews → one local pilot, invitation draft and attendance measures. |
| `eventplace-support` | Guest or host question → short self-service reply or human handoff. |
| `eventplace-privacy` | Proposed data flow → role-by-role access, revocation, tests and gaps. |
| `eventplace-ops` | Counts and minutes or redacted timeline → workload forecast and human coverage decision. |
| `eventplace-qa` | Change summary → test evidence and remaining risk. Only `npm run check` and `npm run test:e2e` can request shell approval. |

These workflows run outside the app. The five-to-ten-hour weekly maintenance budget is a pilot target. No measured operating savings or adoption figures exist yet.

## Scope and sources

See [VISION.md](VISION.md), [BACKLOG.md](BACKLOG.md), [AGENTS.md](AGENTS.md), [BRAND.md](BRAND.md), the [launch and operations plan](reports/Eventplace%20launch%20and%20operations.md) and the [AI workflow playbook](reports/AI%20software%20factory%20playbook.md). The reports include proposed future work.

Events, people, organizers and attendance are fictional. Example venues include real place names. Covers and portraits use [Unsplash](https://unsplash.com/license); [image IDs](packages/core/photos.ts) and [download settings](scripts/photos.ts) identify the sources. Fonts are Bricolage Grotesque and DM Sans. Interface icons use Lucide.

**Before a public pilot:** replace identity switching with verified access and assigned roles, secure storage and backups, agree retention and deletion rules, verify hosts, arrange safety coverage and appeals, and add reliable delivery and monitoring. The prototype uses in-app notices only. There is no email, push delivery, payment, ticket issuance, resale or insurance.
