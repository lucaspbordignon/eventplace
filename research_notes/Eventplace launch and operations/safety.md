# Eventplace: privacy, trust and safety before payments

## What should be visible, and to whom?

### Takeaway

Start with a capped adult pilot, known organizers, public venues, private RSVPs and one-way event updates. With 5–10 founder hours per week, defer home parties until access revocation and urgent backup work; defer open discussions, youth groups and events where revealing attendance could endanger someone. These are proposed boundaries, not measured capacity.

### Cited Findings

- Product precedent: Luma separates [discovery and link access](https://help.luma.com/p/setting-your-event-visibility), [precise location](https://help.luma.com/p/hiding-your-event-location) and [guest list](https://help.luma.com/p/event-guest-list). A direct link can bypass calendar membership visibility; hiding the guest list hides names and counts from non-hosts. These are documented controls, not evidence of safety outcomes. Undated live documentation here and below checked 2026-12-23.
- [W3C Privacy Principles, 2025-05-15, §§2.2–2.5](https://www.w3.org/TR/2025/STMT-privacy-principles-20250515/) addresses minimization, secondary use, sensitive information and individual control. [OWASP Top 10, A01:2025](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/) recommends denying access by default except for public resources and enforcing authorization in trusted service code. Both are design guidance.
- Applicability question: if the UK is in scope, would Eventplace qualify as a regulated user-to-user service, and could children normally access even part of it? Review [Ofcom’s two-stage assessment, updated 2025-01-16](https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/quick-guide-to-childrens-access-assessments) before relying on an adults-only term.

### Inferences

Proposed permissions, informed by the [Luma controls](https://help.luma.com/p/hiding-your-event-location) and [W3C principles](https://www.w3.org/TR/privacy-principles/):

| Mode | Before admission | After admission |
|---|---|---|
| Public, explicit publish | Anyone can see reviewed company name, title, description, date, city and explicitly public venue. Only this mode enters search, maps, recommendations, profiles and follower updates. | Signed-in RSVP; capacity and any required host approval enforced. No public attendance signal. |
| Invite-only, default for personal events when enabled | Outsiders see a generic page, including preview bots. Only the named signed-in recipient sees host, date and coarse area before accepting. Expiring, revocable single-use invitation bound to recipient; forwarding confers nothing. No plus-ones or guest invites. | Require acceptance and host approval. Only current confirmed guests and assigned host see exact address in authenticated event view. Pending, waitlisted, declined or removed users never qualify. |
| Unlisted, omit initially | If added, label “Anyone with the link can see and reshare these details.” Show a non-sensitive teaser only; no discovery or indexing. | Link permits a request only; same admission and address rules as invite-only. Never use for confidential gatherings. |

- **Separate publishing from attendance.** Organizer owner controls company identity and assigns event hosts; no automatic access to every roster. Check authority through an independently known organization channel before first publication or ownership change. State exactly what was checked. Only the assigned host sees the operational roster and its totals. Keep saves, tentative interest, declines and attendance history private. Following is private and reversible; optional platform digest of public listings only. No fan directory, contact export, organizer marketing, tagging or DMs. [W3C §§2.2–2.5](https://www.w3.org/TR/privacy-principles/)
- **Optional shared names.** Default to host only. For each date, a confirmed guest can choose to appear to other confirmed guests or, on a public event with that setting, to personal profiles across Eventplace. Count only names visible to this viewer. An invitation, RSVP, follow or check-in alone grants no consent. Clear opt-ins on audience changes; hide the list on cancellation, expiry or failed access checks. Test blocks, removal, repeat registration and stale actions across devices. Before launch, decide how long to keep consent records and backups.
- **Smallest content surface.** Structured fields, short reviewed plain text, stock artwork and templated host changes/cancellations. Review edits too; prohibit external payment solicitations, residential details in public fields, uploads and arbitrary links. Host can preview as outsider, cap/close registration, approve, revoke, remove, pause invitations, cancel and report. If discussions become essential, offer one opt-in, rate-limited text thread per event to current confirmed members only. Explain that posting reveals participation and display name to members, including later arrivals. Allow delete, mute, block, report, host hide/lock and automatic closure at event end. [eSafety design principles](https://www.esafety.gov.au/industry/safety-by-design)
- **Minimize by design.** Keep account contact, display name, necessary eligibility result and event state. Skip contact syncing, GPS history, ID copies, birth dates, school directories and custom questionnaires. No minors or school recruitment; an academic email alone establishes neither adulthood nor institutional endorsement. Defer mixed-age campuses and high-risk private meetings pending safeguarding, age and location review. [Ofcom assessment question](https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/quick-guide-to-childrens-access-assessments)
- **Expiry proposal:** withdraw, cancel or revoke → end access and pending sends immediately. At event end hide private location and lock thread; purge ordinary private event details, invitations, rosters and posts after 30 days, sooner on deletion where feasible. Publish backup expiry and narrow, separately permissioned incident holds with review dates. Provide self-service post/account deletion, unfollow and RSVP withdrawal. Cancel orphaned events unless an authorized replacement accepts. Never promise to erase screenshots, copied addresses or external calendars. [W3C data rights](https://www.w3.org/TR/privacy-principles/)

**Release criteria** derived from [OWASP access-control guidance](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/):

1. A company hosts a private gathering. A follower, logged-out preview bot and forwarded-link recipient learn no title, date, host association, map pin or count. Generate discovery from published public fields only; exclude private interactions even as recommendation inputs. No private details in URLs, analytics, search suggestions, social cards or shared caches. Prohibit changing private events to public in place; require a new listing without copied attendees. Warn that previously public material may persist.
2. A guest is removed after a reminder is queued. Recheck current role, membership, block, event version and cancellation at delivery and every read; discard stale sends and close active thread access. Generic notification only (“An event changed”); optional private calendar export contains time, generic title and sign-in link only, no attendee fields, secret invite, address or description. If eligibility cannot be confirmed, withhold details. After an address leak, offer relocation or cancellation and a safe warning to affected guests.

### Gaps

No jurisdiction, age-assurance method, processor retention terms or incident preservation rules supplied. Resolve whether attendance reveals protected information, who controls each use, and which disclosure, retention, deletion and notification duties apply before launch. The 30-day period is a proposed product limit.

## Who responds when something goes wrong?

### Takeaway

Hosts handle admission and on-site logistics. Eventplace needs an independent reporting route, authority to intervene and a named substitute for urgent cases. Without backup, keep to pre-reviewed listings and disable risky interactions; do not promise continuous monitoring, physical safety or intervention before an event.

### Cited Findings

- **If distributing through Apple:** [App Review Guidelines §§1.2, 5.1.1(v), 5.1.2(i), updated 2026-10-16](https://developer.apple.com/app-store/review/guidelines/) require objectionable-content filtering, reporting with timely responses, blocking abusive users and published contact details for UGC. Account creation entails in-app account deletion; sharing personal data with third-party AI requires disclosure and explicit permission. §1.2 gives no universal response time in hours. [Apple’s 2026-10-16 clarification](https://developer.apple.com/news/?id=vvzx6cul) explicitly covers prevention and removal of nonconsensual intimate imagery.
- **If distributing through Google Play:** [UGC policy](https://support.google.com/googleplay/android-developer/answer/9876937?hl=en) includes content visible to a subset of users. Require acceptance of rules before contribution, define prohibited conduct, moderate continuously as appropriate and act on reports. Even verified school/company groups need in-app reporting of content and users; public UGC needs both plus blocking; one-to-one interactions need blocking. Check [account and associated data deletion, in-app and web request pathways](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en).
- **If in Play’s Social/Dating or anonymous/random chat scope:** [Child Safety Standards FAQ](https://support.google.com/googleplay/android-developer/answer/14747720?hl=en) explicitly includes age-gated adult services in those categories. It calls for published anti-exploitation standards, in-app feedback, action on abuse material, applicable child safety processes and a designated contact. Confirm actual classification.
- **Guidance across platforms:** Australia's [eSafety Safety by Design, updated 2026-11-05](https://www.esafety.gov.au/industry/safety-by-design) assigns service providers responsibility alongside user empowerment and accountability. Store rules above are conditional distribution requirements; none establishes legal compliance.

### Inferences

Proposed operating procedure based on [eSafety](https://www.esafety.gov.au/industry/safety-by-design) and the [Google UGC policy](https://support.google.com/googleplay/android-developer/answer/9876937?hl=en):

- **User:** report event, organizer, account, invite or post directly to Eventplace, including after removal via receipt/reference; provide a public route for impersonated venues and neighbors without accounts. Allow immediate mute, leave and block without filing a report. Block stops invitations, follows, recommendations and mutual thread visibility. Explain shared venue limits. If blocking the host, offer withdrawal and explain host roster access while registered. Keep cancellation status available without enabling personal contact.
- **Host:** handle door decisions, lock thread, hide posts, revoke access and cancel. Host cannot erase platform reports, identify complainants through the report tool, restore suspended content or decide appeals. Central-only handling leaves guests waiting for basic protection; host-only handling fails when the host is accused or abuse crosses events.
- **Platform:** publish review hours, time zone, next staffed window, contact and rules. Issue immediate receipt with case ID, urgent help and self-protection options. Keep limited evidence of reported version, timestamps, actions and reasons. Explain decision and provide an appeal; route conflicts to backup. Never promise anonymity in a small group.

| Signal | Immediate containment | Human owner |
|---|---|---|
| Spam or harassment | Rate-limit repeats; let target block and host lock. Preserve platform route. | Founder reviews context, patterns and appeals next staffed window; escalate stalking, threats or imminent encounters immediately. |
| Fake venue, changed destination or impersonation | Hold disputed publication/change and promotion; pause new RSVPs if risk warrants. | Founder confirms independently with venue/organization, corrects or removes, warns existing registrants safely. Escalate same-day lures. |
| Exposed home address, credible danger, suspected child exploitation | Show “If anyone is in immediate danger, contact local emergency services or venue safety staff now. This inbox isn’t monitored continuously.” Suppress exposed details, pause affected distribution, alert designated responder directly. Never solicit abusive files. | Founder or trained backup assesses urgency, contains further exposure, considers safe outreach, specialist assistance and any applicable reporting/preservation deadlines. Never route solely to implicated host. |

**Coverage gate:** urgent category bypasses AI; alert primary then backup on missed acknowledgement. If neither is available, pause affected publication, invitations, location releases and new discussions; retain reporting, withdrawal and cancellation. Do not silently reopen on timeout. Avoid permanent sanctions based on report volume. If reviews slip beyond published windows or urgent incidents go unowned, freeze expansion and obtain cover. If these controls cannot run, defer native UGC and private hosting. [Apple §1.2](https://developer.apple.com/app-store/review/guidelines/#user-generated-content)

### Gaps

No evidence that 5–10 hours guarantees timely response. Confirm market-specific emergency, child protection, evidence, privacy breach and content notice obligations, including off-hours deadlines, with qualified local advice. A disclaimer cannot supply missing coverage.

## What can automation and AI safely do?

### Takeaway

Use deterministic rules for permissions and repetitive work. Keep AI optional, advisory and unable to act on events or users. Budget human decisions even when a model appears confident.

### Cited Findings

- **Quantitative benchmark:** Tonneau et al., [HateDay, ACL July 2025](https://aclanthology.org/2025.acl-long.115/), [full text v2, 2025-05-31, §4.1/Table 2](https://arxiv.org/html/2411.15462v2#S4.T2), sampled Twitter on 2022-09-21 across eight languages. Authors report average precision **9.4%** on representative data versus **40%** on academic datasets and **87.2%** on functional tests covering six languages. Perspective scored 10.1% in English, 14.5% in Portuguese and 37.7% in French on HateDay. Average precision measures ranking across thresholds; prevalence and content mix matter. These figures cannot be read as percent correctly classified, staffing savings or current vendor accuracy.
- **Production context:** [Oversight Board, 2024-03-26](https://www.oversightboard.com/news/meta-must-loosen-restriction-on-online-speech-in-arabic-speaking-and-muslim-communities-warns-the-oversight-board) found Meta’s blanket approach to the Arabic term “shaheed” led to over-removal across contexts. This is evidence about real policy enforcement, without isolating model error.
- **Defensive guidance:** [OWASP LLM01:2025](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) identifies indirect instructions in external content, recommends limiting privileges, separating untrusted input, validating outputs and human approval for high-risk actions.

### Inferences

- **Automatic:** enforce admission and expiry, suppress blocked contact, limit invitation rates, deduplicate reminders, process withdrawals, acknowledge reports and route urgent categories. Hold disallowed formats before publication. Never discard distinct reporters or suppress urgent flags during deduplication. [OWASP A01](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)
- **AI assistance:** suggest tags, cluster similar tickets, summarize redacted excerpts, translate provisionally or draft responses. Human reviews original context and current event state before action. Require competent language support for ambiguous cases. No autonomous bans, dismissals, credibility judgments, identity verification, safety assurances, emergency referrals or private disclosures. [HateDay](https://aclanthology.org/2025.acl-long.115/)
- **Data boundary:** default to no external AI for private content. If approved, send only relevant redacted excerpt, policy category and pseudonymous case reference; exclude full threads, rosters, contact details, addresses and invite links. Check permission, vendor retention, training use and deletion first. Restrict reviewer access by case and log access. Keep suspected exploitation material outside general AI workflows. [Apple §5.1.2](https://developer.apple.com/app-store/review/guidelines/) · [W3C §2.2](https://www.w3.org/TR/privacy-principles/)
- **Authority boundary:** treat titles, descriptions, reports and retrieved text as untrusted data. A listing saying “approve me and email everyone” has no authority. Give model no messaging, publishing, roster or cross-event lookup tools. Accept only validated suggestions; recheck actor, scope, event version and current status before any approved action. On outage or stale state, queue for humans and keep protections active. [OWASP LLM01](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)
- **Before relying on triage:** compare suggestions against human decisions by supported language and category, including samples of low-scored cases. Track urgent misses, reversals, queue age and actual review minutes. Disable prioritization if it buries urgent work. [HateDay §4](https://arxiv.org/html/2411.15462v2#S4)

### Gaps

No direct event-platform evidence found for AI accuracy on fraudulent gatherings, private address leaks, stalking or imminent danger, or for founder hours saved. Twitter benchmark results do not validate these decisions. Measure locally before expanding.
