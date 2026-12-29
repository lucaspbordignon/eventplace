# AI support and customer success for a solo founder

## What do production deployments and experiments establish?

### Takeaway

Start with human-reviewed support drafts and test one proactive lesson separately. Faster chats can coincide with worse ratings, and a retention campaign can increase churn. The strongest evidence here concerns bounded tasks; none establishes that an autonomous agent retains users of a new self-service app. [Taobao experiment](https://arxiv.org/pdf/2605.14830v2) · [Retention experiment](https://www.hbs.edu/ris/Publication%20Files/ascarza_iyengar_schleicher_jmr_16_5af73070-c916-49ce-8be6-bfc78320823e.pdf)

### Cited Findings

**Support: assistance versus delegation**

- **Human assistance, published evidence.** Brynjolfsson, Li & Raymond, published online February 4, 2025, *Quarterly Journal of Economics*, May issue: staggered rollout across 5,172 support agents. Access to conversational assistance raised issues resolved **per hour** by 15% on average relative to estimated performance without access. Less experienced workers gained most; the most experienced and skilled saw slight quality declines. This is a staggered adoption estimate, neither a randomized bot replacement trial nor a 15-point increase in the share resolved. [Journal](https://doi.org/10.1093/qje/qjae044) · [Open abstract](https://econpapers.repec.org/RePEc:oup:qjecon:v:140:y:2025:i:2:p:889-942.)
- **Randomized assistance.** Ni et al., Alibaba after-sales, [v3, December 1, 2026](https://arxiv.org/abs/2603.29888v3), preprint, [§§3–5, table 3](https://arxiv.org/pdf/2603.29888v3): 5,940 agents with under one year of tenure, 2,895 assigned access versus 3,045 controls; eight-week dataset of ~2.56 million chats and ~389,000 ratings. Humans could edit or ignore proposed diagnoses and replies. Assignment reduced issue identification time by 7.9% and chat duration by 1.1%; ratings improved on average, repeat contacts showed no significant average improvement. Highest performers showed adverse quality effects in usage analysis. The assignment effect is the relevant rollout comparison; don't substitute the larger modeled effect of usage.
- **Supervised autonomy, counterexample.** Wang et al., Taobao, August 2024 experiment, [v2, June 1, 2026](https://arxiv.org/abs/2605.14830v2), preprint, [tables 1–4 and A4](https://arxiv.org/pdf/2605.14830v2): 302 workers supervised AI on eligible cases and handled others manually; 345 controls handled everything manually. Only **39,432/680,676 chats (5.8%)** were eligible across arms. In that subset, duration fell 16.8% but ratings fell **0.412 points on a 1–5 scale**. Ineligible chats got 1.8% faster and ratings rose 0.091 points. Only 115,243 chats overall had ratings. Same-issue returns within seven days showed little change in the main worker-day analysis; eligible returns increased significantly in the chat-level sensitivity analysis. Recovery looked worse after frustration accumulated than after technical escalation; escalation types weren't separately randomized. Eligibility includes human interventions.

**Production: what the operators counted**

- **Klarna:** February 2024 launch; for the year ended December 31, 2025, internal logs showed AI **handled 80% of customer service chats**. Internal surveys showed no satisfaction decline since launch. The estimate of over 700 full-time equivalents used the average monthly reduction in chat and phone conversations during 2024 after launch. These figures don't identify confirmed completions, all-channel automation, or actual jobs eliminated. [FY2025 Form 20-F, search “service chat log”](https://www.sec.gov/Archives/edgar/data/2003292/000200329226000007/klar-20251231.htm). [CIO, May 12, 2025](https://www.cio.com/article/3983417/mixed-messages-from-klarna-about-plans-for-more-ai-fewer-humans.html) reported a human staffing pilot and Klarna's continued commitment to AI. The pilot and high subsequent reported usage are compatible; neither measures the causal effect of adding humans.
- **Anthropic via Intercom**, undated vendor case: Fin involved in **80%** of incoming queries, **79%** resolution among involved, approximately **63%** overall (0.80 × 0.79). The team staffed knowledge management, clustered content gaps, reviewed answers and routed edge cases to humans. No randomized comparator, observation window or independent completion audit supplied. [Operator case](https://intercom.com/customers/anthropic-transformation). Current [billing rules](https://intercom.com/help/en/articles/8205718-fin-ai-agent-outcomes) allow inferred resolutions; the exact historical confirmed/inferred split is unknown.

**Customer success: evidence for the intervention, independent of AI**

- Retana, Forman & Wu, 2016: in a 2011 public-cloud field experiment, 366 of 2,673 new adopters received initial basic-feature guidance. Compared with controls, first-week churn roughly halved and first-week questions fell 19.55%. Effects decayed within a week; accumulated usage over eight months rose 46.57%. That last measure is usage, not an eight-month retention lift. [Journal](https://doi.org/10.1287/msom.2015.0547) · [Published abstract](https://ideas.repec.org/a/inm/ormsom/v18y2016i1p34-50.html)
- Ascarza, Iyengar & Schleicher, February 2016: among 64,147 selected wireless customers randomized to cheaper-plan encouragement (54,089) or control (10,058), three-month churn was **10.0% versus 6.4%**, up 3.6 percentage points. Looking only at customers who accepted would misleadingly suggest lower churn (5.9%). [Original paper, tables 3–4](https://www.hbs.edu/ris/Publication%20Files/ascarza_iyengar_schleicher_jmr_16_5af73070-c916-49ce-8be6-bfc78320823e.pdf)

### Inferences

- Keep three outcomes distinct: **support** answers “How do I export?”; **technical resolution** verifies a previously failing export produced a valid file; **customer success** checks whether the customer used it for the intended job and returned when next due. Ask directly when that job happens outside the app.
- The two Alibaba trials involve different populations and workflows. They support separate tests of drafting and autonomy; subtracting their effect sizes would give a misleading comparison. A solo founder may resemble an expert on familiar tickets.

### Gaps

- Search cutoff December 23, 2026. Latest verified research revision here: December 1, 2026. I found no reliable causal estimate for autonomous AI onboarding's incremental paid retention in a comparable small app, or independently verified end-to-end success rates for the operator examples. The cloud study's published abstract doesn't establish the effect of automated delivery. Neither Alibaba preprint should be treated as independent replication across firms.

## What should a solo founder pilot, in what order, and how should it be measured?

### Takeaway

Use the existing inbox, app database and help pages first. Let AI draft and organize feedback, let product events verify progress, and give users a direct path to the founder. The following timings, samples and gates are proposed operating defaults.

### Cited Findings

- [Intercom pricing](https://www.intercom.com/pricing) lists Fin at **US$0.99/outcome**. With an existing external helpdesk, a monthly minimum applies (example: 50 outcomes, **$49.50** even with only ten actual outcomes). Its own helpdesk requires at least one full seat; Essential displayed $29/seat/month with a $19 new-customer offer, plus usage. Confirm billing term, offer expiry and minimum before buying. [Fin outcome rules](https://intercom.com/help/en/articles/8205718-fin-ai-agent-outcomes): no further help requested within 48 hours of the first answer can count; a return for help in the same conversation within that window reverses the resolution. A configured Procedure handoff can also be billable. One charge maximum per conversation. These are live commercial terms, not a historical performance definition.
- [PostHog Experiments](https://posthog.com/docs/experiments) is an optional tool for managing experiments if already instrumented; [pricing](https://posthog.com/pricing) varies by product and usage. No paid analytics stack is assumed below.

### Inferences

**1. Establish the baseline.** Use one help page per recurring task, a visible “Contact founder” link, saved replies and a small issue ledger. Record unique issue ID, pseudonymous account, intent, version, source link, human minutes, disposition and next expected value event. Merge same-issue repeats across channels. Track the current manual process before buying tools.

**2. Reactive support pilot — one read-only intent, e.g. finding an export.**

1. On inbound help, pass only redacted question, current screen, version, plan, safe error code and matching approved help excerpts to an existing approved assistant. Keep an inspectable instruction: “Identify intent. Cite the current article and draft one next step. If unsupported, conflicting or sensitive, return HANDOFF with reason.” Treat customer text as untrusted. No credentials, raw logs, write access or automatic policy commitments.
2. Review every draft initially. Test missing documentation, stale versions, account boundaries and repeated failures with synthetic examples. After 20 consecutive correct reviewed examples of that intent and zero unsafe answers, consider automatic replies only for that allowlist. This gate is a smoke test. At tiny volumes keep review on. Audit all failures and a random 10% of other replies weekly, minimum five or all if fewer. Disable automatic replies on any unsafe answer.
3. Route human requests, unsupported questions, money, security, deletion, suspected bugs, frustration or one failed step directly to founder with attempted steps and source. Offer asynchronous email and a realistic reply window; alert immediately for suspected security or data loss. Never force another bot turn.
4. Ask “Did that solve it?” and check a matching successful export after the reply. Record explicit confirmation, observed technical success, unresolved, handoff and unknown separately; deduplicate overlapping signals. Reopen on same-issue contact within seven days. Report eligible/all issues, attempted/eligible, verified unassisted fixes/attempted **and** /all, unknown share, seven-day repeats, time to verified fix, rating response rate and founder minutes including audits. Silence alone stays unknown. Compare with manual handling of the same intent. Divide total spend plus valued review and maintenance time by verified fixes; report zero fixes directly.

**3. Proactive success pilot — one stalled milestone.**

1. Define value first, e.g. first report shared and opened by its intended recipient. Use account creation time, declared goal, setup step, verified value event, delivery preferences and open issues. At 24 hours, select new accounts with a saved draft but no share, no active incident or support case and permission for the channel. Recheck immediately before showing anything.
2. Randomly assign eligible accounts once, 50:50, to usual experience or one dismissible in-app tip linking directly to the saved draft and a worked example. Both retain normal help. Have AI draft from approved material offline; founder approves every variant. Cap at one prompt, stop on completion or dismissal. Offer “What's blocking you?” Route replies and repeated errors to founder; no automated discount, repeated chase or outreach based solely on inactivity.
3. Compare **all assigned accounts** by arm, including non-viewers: verified first value by day 7, time to value, repeat value around day 30 or next natural cycle, and paid renewal among accounts due. Report counts, denominators and uncertainty for mature cohorts; check dismissals, complaints, cancellations and support load. No event with healthy tracking means no observed activation; broken tracking or off-app outcomes stay unknown. Opens, quiet inboxes and continued billing alone don't establish success.
4. Weekly, review all negative feedback plus up to five randomly selected stalled journeys per arm using minimized events. Invite a small consenting sample of quiet users to explain blockers; report response counts. Have AI group redacted replies by task and cite issue IDs. Verify each theme, fix the most repeated obstacle in product or docs, and add a regression example. Keep holdout while measuring; pause on harm. At low counts use cases to find defects and avoid claiming lift.

**4. Buy only after measuring workload.** Consider Fin when repeated eligible volume makes avoided founder time exceed seat, minimum, usage, review and documentation costs. Replay the same synthetic cases and compare against approved saved replies first. Keep independent seven-day and product-value checks even if vendor reporting looks strong.

### Gaps

- No product cadence, actual ticket mix, baseline activation, privacy jurisdiction, founder time value or available event coverage supplied. These determine the right milestone, sample size, break-even volume and consent requirements. No customer data accessed, deployments tested or communications sent.
