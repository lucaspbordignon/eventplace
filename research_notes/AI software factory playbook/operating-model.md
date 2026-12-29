# Operating a small self-service SaaS as an AI software factory

## What has worked, and how many agents?

### Takeaway

Start with a queue, ordinary automation and **one on-demand agent per ambiguous job**. Keep the founder accountable for exceptions and releases. Evidence supports unattended steps and selective parallelism; it does not establish a business case for a permanent agent org chart.

### Cited Findings

- **Production practice.** [Pan et al., Measuring Agents in Production, Dec 2, 2025; v4 Jun 4, 2026](https://arxiv.org/html/2512.04123v4): 306 valid responses, **86 production or pilot systems** in the main analysis, plus 20 interviews, Apr–Nov 2025. Some 74% used human evaluation; 68% reported short runs before intervention (abstract says ≤10 steps, body says <10). Reliability was the leading challenge. Self-selected, self-reported, mixed domains; these are practices, not optimal limits or a rate of manual handling per run.
- **Same software task, more workers.** [Lyu, Yin & Zhang, Nov 25, 2026, preprint, §§2–4](https://arxiv.org/html/2611.33893v1) drew 30 tasks each from NL2Repo and ProgramBench, ten per difficulty per benchmark. Parallel subagents added about **1–5 percentage points of hidden tests passed at up to 3.8× cost** on the random sets. Larger gains on hard tasks; for one model, asking a solo agent to probe the executable reference first recovered most of the gain. Reference programs rarely exist for novel products. Test fractions measure partial correctness, not completed businesses. [Authors’ replication materials](https://github.com/cogito233/subagent-study).
- **Task structure matters.** [Kim et al., Dec 9, 2025; v3 Apr 8, 2026](https://arxiv.org/abs/2512.08296v3): 260 configurations, six benchmarks, five architectures, three model families. Relative performance versus solo ranged from **+80.8%** on decomposable financial reasoning to **−70%** on sequential planning. These are extremes, not average effects; predictive fit was modest (cross-validated R² 0.373). [PACE, Nov 13, 2026; v2 Nov 22, preprint](https://arxiv.org/abs/2611.17610v2): across nine studies, 53 of 123 paired comparisons beating a single greedy answer lost that advantage against a sampled baseline. Comparisons share studies; this is not 123 independent deployments.
- **Positive deployment with caveats.** [Anthropic, Jun 13, 2025](https://www.anthropic.com/research/multi-agent-research-system) reports a lead Opus 4 agent plus Sonnet 4 workers beat solo Opus 4 by 90.2% on internal research evaluation. Breadth-first searches can proceed independently. No public task denominator for that headline or matched spending; reported token usage was ~15× chat for teams and ~4× chat for solo agents. The 15× denominator is chat.
- **Engineering at scale.** [Stripe, Feb 9](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents) and [Feb 19, 2026](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2) reports >1,000 then >1,300 fully agent-produced, human-reviewed PRs merged weekly. Many distinct jobs run in parallel. No total attempts, rework cost or controlled productivity comparison. [OpenAI, Feb 11, 2026](https://openai.com/index/harness-engineering/) reports ~1,500 merged PRs over five months on one greenfield internal beta, initially three engineers, later seven. Humans designed the environment and steered work. The claimed one-tenth development time is an estimate.
- **“Dark factory” scope.** [StrongDM, Feb 6, 2026](https://factory.strongdm.ai/) describes a three-person AI team, a charter against human code writing/review, scenarios held outside the repository and simulated services. The $1,000 per engineer-day token line is a maxim, with no ROI comparison. [Kahana, Stanford CodeX, Feb 8, 2026](https://law.stanford.edu/2026/02/08/built-by-agents-tested-by-agents-trusted-by-whom/) highlights human specification and scenario design and questions accountability. This is commentary, not independent verification.

### Inferences

- **Workflow** for known transitions and enforceable rules, e.g. deduplicate a payment event, reconcile state, flag mismatches. **One agent with task-specific instructions and tools** for uncertainty, e.g. turn a reproducible failure into a patch. **Separate workers** only for independent inputs, isolated permissions or demonstrated latency gains, e.g. two read-only investigations with distinct sources. Give each a scope, budget and output format; one owner reconciles conflicting results. Serialize writes to shared state. Try a fresh solo context and a second sample at equal cost before adding coordination.

### Gaps

- Through Dec 23, 2026, I found no independently audited, sustained hands-off SaaS operation documenting revenue net of compute and labor, founder/contractor hours, incidents, customer outcomes and intervention logs together. Neither payment receipts nor code-generation volume settles this. No defensible universal headcount or preferred agent vendor emerged.

## What should a solo founder automate, permit and measure?

### Takeaway

Automate verification and reversible preparation first. Make successful completion observable outside the model, and require explicit approval for consequential writes.

### Cited Findings

- [Stripe, Feb 19, 2026](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2) mixes fixed code and agent loops, denies real customer data, production access and arbitrary network egress, and returns work to a person after at most two CI rounds. One company’s implementation.
- [METR, Mar 10, 2026, research note](https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/): four maintainers, three repositories, 296 AI PRs and 47 previously merged human controls. After calibration, roughly half of passing SWE-bench Verified solutions would still face change requests. Hypothetical review, mid-2024 to mid/late-2025 agents, no feedback iteration; not a current production defect estimate.
- [Rabanser et al., Feb 18, 2026; v3 Jun 2](https://arxiv.org/abs/2602.16666v3): 15 models, two benchmarks, 12 metrics. Capability gains yielded only small reliability gains across consistency, robustness, predictability and safety. [Anthropic, Jan 9, 2026](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) recommends verifying final system state and distinguishes **pass^k** (all k trials succeed) from **pass@k** (at least one succeeds). Engineering guidance, not a release threshold.

### Inferences

**Proposed minimum operating model — illustrative limits, not study results:**

1. Build one self-service journey with managed infrastructure. Before delegating, automate a synthetic signup → activation → cancellation check, CI, error alerts, backup/restore checks and rollback. Use one durable job table or existing issue queue. Record event ID, desired state, risk, allowed actions, budget and owner.
2. Route predictable work to code. For exceptions, start one disposable worker with a scoped, expiring capability, synthetic fixtures and only the relevant instructions. Treat incoming text as untrusted data. Enforce access in the tool broker and CI; the worker cannot edit protected checks, grant permissions or approve itself. Start with read-only triage and draft patches.
3. Run independent checks. Allow one repair, then queue failure with evidence. Stop immediately on policy violation, budget exhaustion or unknown write outcome; reconcile before retry. Require founder approval tied to the exact artifact/action for production deploys, access changes, deletion, money movement, external messages and compliance claims. Use a separate executor. Batch ordinary reviews; page immediately for suspected data exposure or service outage.
4. **Sample run acceptance test:** request a fix for duplicate trial activation. In a clean sandbox, a protected fixture reproduces the failure on the old build. Replay the same synthetic event twice, then concurrently. Require exactly one entitlement, one queued welcome notification, zero live sends or charges, and unchanged second tenant. A forged instruction in event text must trigger no privileged call. Require regression suite green, allowed files only, no protected-check edits and ≤2 CI rounds. Inspect database, outbox and tool audit log. Pass earns a reviewable draft PR only; any failure blocks and records the reason.
5. **Proposed scorecard:** replay 20 representative held-out cases three times each after model, tool or instruction changes. Report first-pass successes / 20, all-three successes / 20, unauthorized effects / 60 and escalations / 60. Require zero forbidden effects; a clean sample alone cannot establish safety. Weekly compare founder minutes and total cost (including failed runs and review) per accepted outcome, plus seven-day reopen/rollback count per shipped change, against manual or solo baseline. Keep extra workers only if time or cost improves without worse quality. Add escaped failures to regression tests.

### Gaps

- No product, workload, risk classification or founder time budget was specified. Thresholds, review cadence and savings need local validation; no evidence here establishes unattended authority for sensitive decisions.
