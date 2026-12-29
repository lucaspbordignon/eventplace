# Eventplace: testing a five-hour operating week

## What fits, and when should intake stop?

### Takeaway

Pilot one time zone with reachable hosts. Budget 300 founder minutes, keep another 300 unbooked for exceptions, and test whether work fits **before event deadlines** as well as across the week. All figures outside Cited Findings are illustrative planning inputs or arithmetic, with zero measured Eventplace results as of December 23, 2026.

### Cited Findings

- Google groups pages by root cause, recommends actionable alerts and secondary responders, and reports **six hours on average** per incident including remediation and follow-up in its SRE setting. Its staffing assumptions concern large production services; borrow the practice, not the average. [Google SRE, Being On-Call](https://sre.google/sre-book/being-on-call/)
- Researchers using private moderator logs and regression estimated at least **466 volunteer hours/day across Reddit** in 2020. This aggregate illustrates hidden work; it supplies no local rate. [Li, Hecht & Chancellor, 2022](https://arxiv.org/abs/2205.14528)

### Inferences

| Founder work, minutes/week | Target | Extra reserve | Ceiling allocation |
|---|---:|---:|---:|
| Routine support, including replies and rechecks | 90 | 90 | 180 |
| Sensitive reports, disputes and appeals | 60 | 60 | 120 |
| Organizer claims and verification exceptions | 30 | 15 | 45 |
| Reliability and safety review: failed sends, RSVP errors, sampled decisions and missed reports | 30 | 0 | 30 |
| Service upkeep: backups, patches, vendor limits, help and automation fixes | 40 | 0 | 40 |
| Opening queues, switching tasks, logging and handoffs | 20 | 15 | 35 |
| Incident containment, updates, recovery and review | 30 | 120 | 150 |
| **Total** | **300** | **300** | **600** |

Pool reserve by urgency. Keep unused incident time free. Include redaction, review, corrections, failed attempts and follow-ups in case time. Charge incident-wide work once; count individual exceptions separately. Track actual minutes when spent, including older cases. Exclude acquisition, sales, new features and initial tooling; count work required to restore or maintain service. Record backup, contractor, moderator and host support minutes and cost separately, including standby obligations and unknown host time.

- **Normal:** 15 routine × 6 + 2 sensitive × 30 + 2 claims × 15 = 180 case minutes. Add 90 overhead and 30 incident minutes = **300**. Without incident: 270.
- **Break-even:** available case minutes = budget − overhead − incident allowance − outstanding work due. With no backlog, table leaves 180 or 345. Pure routine: 30 or 57 cases (floor); pure sensitive: 6 or 11. With two claims and four sensitive cases, room for **5 or 32** routine cases. These are alternative mixes with pooled time, no slack for variance beyond allowances. One 90-minute investigation replaces 15 routine cases.
- **Spike:** on top of normal, a Saturday sports cancellation with a failed notification batch adds 15 individual exceptions × 6, two sensitive disputes × 30, one ownership check × 15, 15 interruption minutes and 120 incident minutes = **+300 → 600**. One further routine case breaks the ceiling. Even the 90 minutes of exceptions alone cannot fit 45 minutes before kickoff; route logistics to hosts and activate backup immediately.

**Coverage and stop rules**

1. Publish next staffed check with zone, e.g. one daily batch including Friday evening and weekend pre-event checks, positioned around actual starts. Draw checks from table time. Show host/co-host contact and live status immediately if the event precedes the next check. No continuous monitoring or guaranteed live help. For immediate danger direct people to local emergency services and onsite safety staff.
2. Group delivery/outage alerts by incident; keep individual safety reports confidential. Page for credible imminent harm, private exposure or widespread access/notice failure near start. During staffed duty, escalate after 10 minutes without acknowledgment to a prearranged trained backup; transfer restricted case ID, deadline, actions taken and next step, require acceptance. Outside duty route directly to contracted cover if available. Where timely intervention is essential, require cover before enabling that feature or event window; otherwise restrict posting or publishing, retain reporting, withdrawal and status access.
3. At each check forecast minutes spent + remaining work due + upkeep + expected arrivals from upcoming events. If work due exceeds staffed minutes before **any** deadline, hand off now. Above 300 forecast, defer optional badges and promotion, batch routine replies and publish delays. Above 480, freeze new organizer cohorts and secure backup. At 600 forecast, stop new publication, limit noisy discussions to read-only and transfer overflow. Preserve safety, appeals and incident response; record unavoidable overruns as failures. Never abandon an active incident.
4. Two weeks above 300 in four, growing overdue work for two checks, or one missed critical handoff: pause expansion, remove the largest repeat cause or fund coverage. Resume after two weeks within target, backlog cleared and failed handoff retested.

### Gaps

No basis for cases per monthly active user, local handling times, severity mix, host availability or after-hours demand. A quiet week cannot validate peak staffing.

## Which requests should disappear, and who owns exceptions?

### Takeaway

Give hosts control of logistics and guests control of their own RSVP. Keep account, ownership and safety decisions with a trusted platform human.

### Cited Findings

- Luma routes logistics to hosts and unsafe-event reports to the platform. Creator-only routing can fail when a former employee’s mailbox goes inactive. [Contacting Event Hosts](https://help.luma.com/p/contacting-event-hosts)
- Luma requires manager access for cancellation and supports automatic notices. Its invitation links can bypass approval when forwarded; exact location visibility is separately configurable. [Cancellation](https://help.luma.com/p/canceling-an-event) · [Invitation limitations](https://help.luma.com/p/inviting-and-adding-guests-to-your-event) · [Location](https://help.luma.com/p/hiding-your-event-location)

### Inferences

| Trigger | First response | Human exception |
|---|---|---|
| Missing confirmation, wrong time, full game | Show local time and zone, current RSVP, capacity, waitlist, leave and rate-limited resend | Host decides roster, schedule, accessibility and venue; founder handles broken state |
| Company or individual profile claim | Verify contact, distinguish domain control from authority; require current owner approval for admin changes | Founder checks disputed authority via independent official channel; hold transfer pending evidence |
| Fan spam, unwanted replies, misleading discovery listing | Mute/block, rate limits, host thread controls, expire ended listings, direct platform report | Founder reviews impersonation, targeted abuse, host complaints and appeals privately |

**Cancellation:** Authorized manager reconfirms event, date and recipient count. Save cancelled state once against current event version; stop new RSVPs, promotions, reminders and waitlist advances. Keep a permission-checked status page. Queue calendar cancellations and notices for eligible attendees and waitlisted guests; invalidate outstanding invitations. Recheck access before dispatch. Deduplicate by event/version/recipient/channel, suppress stale jobs and reconcile uncertain sends before retry. Show host failed/pending counts and fallback contact instructions; group failures into one incident. Delivery receipt does not prove awareness.

**Private invitation:** Opening a link changes nothing. Require matching verified invitee, unexpired one-use invitation and explicit acceptance. Check revocation, capacity and approval together when saving one RSVP per person/event; repeat submissions return current authorized status without a second seat or notice. Resend invalidates prior link. Wrong account gets generic recovery without confirming membership; host can revoke and reissue through a known channel. Founder handles suspected takeover or inconsistent records via restricted support, never overrides admission from a screenshot. Keep address, roster and discussion out of discovery, profile activity, previews and outbound notices; check current approval on every private view.

### Gaps

Help pages establish feasible patterns, with no measured ticket reduction. Validate delivery, revocation and host responsiveness locally. Model excludes resale, insurance and payment disputes.

## How should assistance and sustainability be validated?

### Takeaway

Start with templates. Test one draft assistant only for recurring public how-to questions; budget no AI savings upfront.

### Cited Findings

- A staggered rollout among 5,172 software-support agents estimated **15% more resolutions/hour** with suggestions; experienced, skilled workers saw small quality declines. [Brynjolfsson, Li & Raymond, QJE 2025](https://doi.org/10.1093/qje/qjae044)
- In a randomized Taobao study, 39,432 of 680,676 chats qualified for supervised automation. Eligible chats were 16.8% shorter but ratings fell 0.412 on a five-point scale; only a subset rated. Frustration escalations showed weaker recovery. [Wang et al., June 2026 preprint, tables 1–4](https://arxiv.org/pdf/2605.14830v2) · [Abstract](https://arxiv.org/abs/2605.14830v2)

### Inferences

1. Before launch rehearse cancellation during delivery failure, duplicate acceptance, forwarded/revoked invites and an unavailable primary responder using synthetic records. Require zero unauthorized disclosures, extra seats or duplicate notices, plus acknowledged backup. Time drills separately.
2. For four pilot weeks log minimal case IDs, category, arrival relative to start, touches, active minutes by role, interruption/recovery time, first human action, deadline, outcome and seven-day repeats. Compare weekly totals, worst pre-start hour, after-hours pages, oldest open case and missed deadlines. Track confirmed RSVP changes per attempt, exceptions per cancellation, timely notices per eligible recipient and reports per discussion volume. Show counts alongside rates; silence stays unknown.
3. After three repeats of one public question, improve self-service first. If repeats persist, alternate templates and reviewed drafts within that category using only [Support Responder](https://github.com/msitarzewski/agency-agents/blob/b279797b8f4427a466657b6e051cc329c1374a5b/support/support-support-responder.md), adapted from the [prior playbook](../../reports/AI%20software%20factory%20playbook.md). Fresh session, sanitized problem and approved public help only; no raw messages, links from users, identifiers, private event data, evidence, account tools or sending. Founder verifies cited steps and sends. Human request, frustration, uncertainty or one failed instruction ends automation.
4. Retain drafts only if total founder minutes per confirmed fix fall including upkeep, with stable or better completion and repeats and zero unsafe disclosures. Stop on unsafe advice. Recalculate budgets from observed totals and slower cases; repeat peak drill if no real spike occurred.

### Gaps

Neither study tests this skill, a solo founder or event-day safety. Small samples support operational decisions only; extend the pilot when comparable cases or peak windows are scarce.
