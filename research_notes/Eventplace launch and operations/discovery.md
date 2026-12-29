# Eventplace: find a gathering you can join solo and a group you can return to

## Where should the first supply and visitors come from?

### Takeaway

Start with one question: “Where can I play this week without bringing a team?” Give each organizer a useful RSVP link even with zero marketplace traffic. Test whether someone who cannot make that game finds another host through Eventplace.

### Cited Findings

- **B — founder account.** Partiful CEO Shreya Murthy describes sharing invitations as intrinsic to using the product. One company, retrospective interview, no conversion denominator or proof that guests discover other hosts. [The Room, July 1, 2025, 47:19–49:10, automated transcript](https://content.delphi.co/madisonmcilwain/new-york-tech-week-special-live-6141920f6fb3).
- **B — implementation precedent.** Google Calendar identifies a recurring instance by series and original start even when moved, and supports cancelling one instance. This documents behavior, with no acquisition or retention outcome. [Recurring events, updated September 17, 2026](https://developers.google.com/workspace/calendar/api/guides/recurringevents).

### Inferences

All choices, numbers and score weights below are pilot assumptions. No Eventplace results are implied.

- **Choose by access.** Try free, beginner-friendly adult pickup volleyball, open to solo players, on weekday evenings within one 5 km venue cluster. Only proceed where the founder has warm introductions to three independent weekly organizers with spare places on different evenings. If access is through a campus instead, use three adult clubs running public, newcomer-friendly board-game nights near one campus, open to outsiders. Pick one. If neither qualifies, test host utility alone. Defer citywide coverage, concerts, tournaments and ticketing.
- **Week 0:** Ask up to six organizers via introductions, or ask a community moderator to circulate an opt-in form. Suggested ask: “Can we publish your next four open games? You control changes and get one link for RSVPs, questions and next dates. Would you share it once in your usual channel?” Record permission, dates, named editor and withdrawal method. Hosts enter or approve their own short copy, rights-cleared media, venue, eligibility, solo/team rule, level, cost, capacity and signup deadline. No scraping, copied flyers, imported guests or calendar access.
- **Freshness:** Preview four actual local dates with time zone and exceptions. Publish only approved occurrences. Key by host, series and original local start; edits preserve identity. Keep cancellations as overrides so regeneration cannot resurrect them. Prompt once before the last date to approve the next block; expire silently without approval. Recheck eligibility at render, send and RSVP. Remove cancelled dates immediately, suppress queued reminders and notify affected registrants. Founder handles disputed duplicates and failed updates only.
- **Loop:** Host shares a public mobile web link → visitor sees “Come solo; we’ll make teams,” asks a question or RSVPs → optional calendar download, share link and explicit host/company follow → next approved date appears in Following, with one optional digest and easy mute. “Can’t make it?” opens other hosts matching the same activity and a newly chosen time. No forced app install, automatic follows or contact uploads.
- **Low supply:** With fewer than two matching hosts, show what exists, label the next confirmed date separately, offer a saved area/time alert or explicit wider search. Keep single-host scheduling useful. Never inflate choice with repeated dates.

### Gaps

Evidence checked through December 23, 2026. No verified minimum local inventory, winning niche, founder access or causal estimate for invite → cross-host attendance. Test density per feasible search; citywide event counts cannot answer that question.

## How should events rank with zero history?

### Takeaway

Offer up to three distinct groups that fit a person’s plans. Explain each choice with host-confirmed details, including how a newcomer joins.

### Cited Findings

- **A — observed behavior and offline benchmark.** De Macedo and Marinho studied Meetup groups within 100 miles of Phoenix, Chicago and San Jose, January 2010–December 2011 (215,338, 220,076 and 242,216 events respectively). Over 45% of events had at most one positive RSVP; responses clustered late. In time-split tests, nearest-neighbor methods were stronger single alternatives than matrix factorization. Old, high-activity US markets; target was RSVP, with no verified attendance or zero-user experiment. [Original paper, §§3–5](https://ceur-ws.org/Vol-1210/SP2014_02.pdf) · [Hypertext proceedings, September 1–4, 2014](https://ceur-ws.org/Vol-1210/).
- **B — operator description.** Meetup describes location, requested dates, popularity and stated interests, and claims higher RSVP rates. No sample, effect size, control design or attendance outcome disclosed. [Meetup, last modified February 18, 2025](https://www.meetup.com/blog/4-tips-more-rsvps-personal-recommendations/).

### Inferences

1. **Separate public supply first.** Only explicitly discoverable public occurrences enter candidate storage. Keep private, unlisted and invite-only plans out of search, suggestions, counts, alerts, referrals, growth analytics and training, even for invitees. Revoke cached entries and pending sends on visibility changes. Never use guest identities, friend attendance, discussion text or private history. Keep RSVPs and follows hidden from other visitors.
2. **Ask where, when and how.** Area or venue landmark plus radius, free-time window, optional activity, level and “coming solo.” Without location offer manual area selection or “near this public venue” by choice; otherwise show the requested page and followed public schedules without distance claims. Without interests use time and proximity, with optional topic chips. Never infer home.
3. **Filter before scoring.** Require current host approval, usable venue/time, future start within seven days in venue time, open registration and capacity. Enforce selected limits including full time window, radius, price, eligibility and solo access; unknown required attributes fail closed. Exclude blocked, muted, hidden, cancelled, postponed without a confirmed date and already joined occurrences. Collapse identical occurrence IDs; flag likely same venue/time/activity duplicates for host confirmation. Show other dates under the same series.
4. **Score each eligible date:** +4 exact preferred activity, +2 preferred level, +2 within half the chosen radius, +2 followed public host, +1 starts within 72 hours. Missing preferences contribute zero. Sort descending, then earliest start, then rotate tied hosts daily. Show best date per host first. No RSVP minimum, popularity boost or bump for reposting. Explain reasons; offer “different time,” “too far,” “hide this,” “mute host,” unfollow and reset. Keep skips neutral.
5. **Illustration only:** Monday noon, free weekday evenings, 5 km, solo, prefers beginner volleyball. New host A Tuesday 2 km beginner scores 9; followed B Friday 4 km beginner scores 8; C Wednesday 4 km all-levels accepting beginners scores 5. A’s Thursday game folds under A. A full game is excluded. Without follows B scores 6. If “beginner only” becomes mandatory, C drops out.

### Gaps

No validated weights or need for learning at launch. Test semantic matching only after recurring missed synonyms survive simple aliases. Consider learned ranking when many searches exceed three eligible hosts and measured outcomes support a powered comparison. Freeze candidate sets as seen, evaluate on later weeks against earliest-first and rules, isolate new hosts, then randomize by visitor before claiming lift. Never use final RSVP totals as earlier features.

## What would count as a successful first experiment?

### Takeaway

Run one four-week feasibility pilot. Count people who report going to a different host’s gathering after discovering it here. Track repeat visits to the original host separately.

### Cited Findings

- **A — direct interview evidence, limited generalizability.** Among 31 Taiwanese interviewees, 15 recalled accepting 43 invitations; 17 of those 43 did not lead to attendance. Recall bias, clustered responses and small sample preclude a general no-show estimate. [Huang et al., Table 1](https://arxiv.org/pdf/1311.0663) · [submitted November 4, 2013](https://arxiv.org/abs/1311.0663).
- **B — vendor survey.** CalendarLink reports 41% of 1,996 invitees across 938 events in 62 countries said they miss accepted events at least sometimes. Unit is respondents; 41% cannot be applied to individual RSVPs. Self-report, uncertain representativeness. [2026 study, page gives year only](https://calendarlink.com/the-show-up-gap-2026-event-attendance-study).

### Inferences

- **Weeks 1–2:** Enroll consenting first-time adult visitors from participating public links. Deduplicate by first-party pilot ID, fix first host as origin, omit staff/tests. Offer the same alternative search to everyone. **Weeks 3–4:** finish each visitor’s 14-day observation; allow 48 hours for final responses. Budget weekly 2 hours host support, 1 hour exceptions, 1 hour feedback and 1 hour measurement. Log actual time; cap onboarding if over budget.
- **Supply gate:** At least 70% of first completed searches per participant should return two or more eligible distinct hosts other than origin. Include zero-result searches. Report search starters / all enrolled visitors too. If coverage fails, recruit for missing time slots or stay with host pages.
- **Primary:** Of all enrolled visitors with full follow-up, including those who never searched, count unique people who opened another host from recommendations, RSVPed there and privately answered “yes” to “Did you go?” for that occurrence within the response window. Require event within 14 days of entry. Example decision: at least 3 of the first 30 across two destination hosts merits another cohort. Fewer than 30 is inconclusive. Direct landings never count as recommendations.
- **Measurement:** Offer one optional in-app yes/no/skip after each ended, uncancelled public RSVP. Report yes / all final yes-RSVP person-occurrence pairs, answered yes or no / same denominator, and yes / answered. Missing is unknown. No GPS, guest photos or public badges. Use short-lived pseudonymous attribution, delete links after analysis, share only pooled results. Self-report can be wrong; walk-ins, nonconsent, missed prompts and off-platform plans limit coverage.
- **Repeat:** Report follows / unique origin-page visitors enrolled, then distinct followers reporting attendance at two different origin dates / followers with two available dates after following within follow-up. Show excluded counts. Seek at least two of three hosts renewing independently by week four. Strong renewal with weak discovery supports host tools only. Pause expansion if recurring intervention exceeds five hours weekly.

### Gaps

This pilot cannot establish incrementality, true attendance or recall over all local events. For a bounded recall check, ask volunteers to mark acceptable options from the entire eligible public set in shuffled order for one real search. Average acceptable top-three hits / all marked acceptable options per search with at least one positive; report zero-positive searches separately. Log missing approved listings separately from ranking misses. Unshown events and silence carry no negative label. Report raw counts, including zeros and unavailable denominators; never populate results with illustrative data.
