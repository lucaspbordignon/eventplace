# Skills and role playbooks for a founder-led software factory

## Which skills should a founder start with?

### Takeaway

Start with **`synthesize-research`** when interviews exist and **`verification-before-completion`** for code changes. Reuse an approved browser setup for local QA. Add **`copywriting`** when there is an offer to test. One founder can run these steps in one assistant, with separate permissions for writing code and reading customer material.

### Cited Findings

- Checked the [skills.sh All Time leaderboard](https://skills.sh/) first, then individual listings, upstream files and GitHub metadata. Snapshot: **23 December 2026**. “All time” below means visible in that leaderboard view. Other detail pages label counts only “Installs”; **period unspecified**. The [source-filtered API](https://skills.sh/docs/api) required authentication, so I did not use it. Counts reflect [aggregated CLI installation telemetry](https://skills.sh/docs/faq). Stars and last pushes apply to entire repositories. Each row in the next table inherits its publisher's metadata here.

| Publisher and source | GitHub stars | Last push (UTC), archive status |
|---|---:|---|
| [Anthropic](https://github.com/anthropics/knowledge-work-plugins#readme), official Cowork/Claude Code plugins; README says pull requests aren't actively maintained | [38,561](https://api.github.com/repos/anthropics/knowledge-work-plugins) | Dec 18, 2026 · unarchived |
| [Jesse Vincent (`obra`)](https://github.com/obra), independent [Superpowers](https://github.com/obra/superpowers) | [342,683](https://api.github.com/repos/obra/superpowers) | Dec 18, 2026 · unarchived |
| [Corey Haines](https://github.com/coreyhaines31/marketingskills#readme), independent marketer; repository also promotes paid services and integrations | [67,954](https://api.github.com/repos/coreyhaines31/marketingskills) | Dec 22, 2026 · unarchived |
| [Vercel Labs](https://github.com/vercel-labs/agent-browser) | [56,733](https://api.github.com/repos/vercel-labs/agent-browser) | Dec 23, 2026 · unarchived |
| [OpenAI](https://github.com/openai/plugins), current plugin source | [12,885](https://api.github.com/repos/openai/plugins) | Dec 22, 2026 · unarchived |

**Eight inspected candidates.** Skill names link to exact upstream paths. Install counts link to individual directory entries. The final column gives my suggested use and restrictions.

| Role / exact skill | skills.sh installs | Upstream workflow and requirements | Decision |
|---|---:|---|---|
| Discovery · Anthropic [`synthesize-research`](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/product-management/skills/synthesize-research/SKILL.md) | [3.5K](https://skills.sh/anthropics/knowledge-work-plugins/synthesize-research), unspecified | Accepts pasted notes or files; optionally reads feedback, analytics, transcripts and knowledge bases. Groups themes, frequency, impact and recommendations. | Start after interviews. Require source IDs, unique participant counts and contrary examples. A frequent request in this sample says little about market size. |
| Building · obra [`test-driven-development`](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/test-driven-development/SKILL.md) | [322.4K](https://skills.sh/obra/superpowers/test-driven-development), unspecified | Requires editing and running project tests; includes [test-writing guidance](https://github.com/obra/superpowers/blob/main/skills/test-driven-development/writing-good-tests.md). Instructs deletion of implementation written before tests. | Optional for bounded changes. Protect existing work; require approval before discarding anything. Prefer a short test-first instruction if this conflicts with team rules. |
| Verification · obra [`verification-before-completion`](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/verification-before-completion/SKILL.md) | [326.0K](https://skills.sh/obra/superpowers/verification-before-completion), all time | Requires fresh command output, exit status and evidence for each claim. Includes reverting and restoring fixes for regression checks. Supplies no test runner. | Start here. Allow reviewed local checks only. Keep required CI checks and human merge authority; avoid revert operations on shared work. |
| Browser QA · Vercel [`agent-browser`](https://github.com/vercel-labs/agent-browser/blob/4afc37cda839e2b6c6811c8967cfea98e8193492/skills/agent-browser/SKILL.md) | [2.2M](https://skills.sh/vercel-labs/agent-browser/agent-browser), all time | Hidden discovery stub; actual instructions come from `agent-browser skills get core`. Requires separate CLI and Chrome/Chromium via CDP. Browser can submit forms and capture page data. | Already listed in session. Verify runtime separately. Use isolated local fixtures, disposable profile and synthetic data. Turn repeatable failures into CI tests. |
| GTM · Corey Haines [`copywriting`](https://github.com/coreyhaines31/marketingskills/blob/52e78c716af775e50b80f72025413872aa0b09b5/skills/copywriting/SKILL.md) | [298.0K](https://skills.sh/coreyhaines31/marketingskills/copywriting), all time | Reads optional `.agents/product-marketing.md` or Claude/legacy context, asks for gaps, drafts page sections and flags unsupported claims. No publishing integration needed. | Add for a single landing-page experiment. Use venture-owned evidence only. Skip bundled marketing tools. Founder approves public claims. |
| Support · Anthropic [`ticket-triage`](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/customer-support/skills/ticket-triage/SKILL.md) | [3.4K](https://skills.sh/anthropics/knowledge-work-plugins/ticket-triage), unspecified | Pasted ticket → category, P1–P4 severity, routing and suggested reply. Duplicate checks use support platform, knowledge base and tracker when available. | Add when repetitive cases arrive. Replace generic priorities with actual escalation policy. Mark unavailable duplicate checks “unknown.” Human sends and decides refunds. |
| Success · Anthropic [`customer-health`](https://github.com/anthropics/knowledge-work-plugins/blob/cda82fc853026cda5cfac488ea6d931cf5c89859/sales/skills/customer-health/SKILL.md) | [576](https://skills.sh/anthropics/knowledge-work-plugins/customer-health), unspecified | Sales plugin supports pasted history/files; probes connectors if available and directs requested actions through them, including email, meetings and CRM writes. | Reference only. Below 1K adoption screen and broad tool scope. Use a weekly account review with connectors disabled. Never infer churn from missing data. |
| Defensive policy · OpenAI [`define-security-policy`](https://github.com/openai/plugins/blob/main/plugins/codex-security/skills/define-security-policy/SKILL.md) | [6](https://skills.sh/openai/plugins/define-security-policy), unspecified | Drafts `SECURITY.md` scope and required properties. Depends on plugin-root resolver and shared guidance; supports authorized edits. [Two plugin directories contain the same name](https://api.github.com/repos/openai/plugins/git/trees/main?recursive=1). | Reference only. Very low adoption, ambiguous name and external dependencies. Use an owner-reviewed policy checklist. This cannot establish compliance. |

- Exclusions: OpenAI explicitly [deprecated `openai/skills`](https://github.com/openai/skills#readme) despite [30,727 stars, unarchived status and Oct 28 push](https://api.github.com/repos/openai/skills). Its [legacy `security-best-practices`](https://github.com/openai/skills/blob/main/skills/.curated/security-best-practices/SKILL.md) still shows [15.5K installs, period unspecified](https://skills.sh/openai/skills/security-best-practices). Skip it. Anthropic's [marketing campaign planner](https://github.com/anthropics/knowledge-work-plugins/blob/main/marketing/skills/campaign-plan/SKILL.md) covers calendars, channels and budgeting; defer until coordinating multiple channels. The [full Superpowers workflow](https://github.com/obra/superpowers#readme) includes subagent orchestration; the two reviewed instructions can be evaluated separately.

### Inferences

- **Reuse selectively:** from the supplied session inventory, retain approved `agent-browser`, `frontend-design` for UI work and `vercel-react-best-practices` for React/Next.js. Reuse `code-review` and `code-complexity` only after confirming ownership, portability and relevance of their rules. Keep the separate venture isolated from Superfiliate voice profiles, sales scripts, proof banks, discovery grades, customer examples, UX rules, CRM mappings, synced skills and account connectors. Start with a clean profile and venture-owned context.
- **Example handoffs:** “Use `synthesize-research` on interviews A–E. Which onboarding step blocked users? Cite dissent.” Founder chooses one behavior. “Use `test-driven-development` for duplicate invitations; demonstrate one failing test, then minimal fix.” “Use `verification-before-completion`; report commands, exit codes and untested acceptance criteria.” “Use `agent-browser` on local fixtures to confirm one invitation appears after retry.” “Use `copywriting` for two headlines using only verified facts. Flag missing proof; draft only.”
- **Support → success → discovery:** “Use `ticket-triage` on this redacted case. Suggest owner and reply; take no action.” Weekly, founder records agreed customer outcome, last observed progress, blocker, evidence date, next action and owner. Return repeated blockers to discovery. No standing sales or success agent needed.

### Gaps

- Repository pushes establish recent activity only. Individual skill maintenance guarantees, current local versions, permissions, runtime readiness and rights to reuse internal material were not verified. No private sources were consulted.

## How can these be used safely in OpenCode?

### Takeaway

Use a clean project and a reviewed, narrow skill directory. Keep customer workflows offline and enforce approvals with actual tool permissions. Use ordinary engineering controls for security and evidence collection.

### Cited Findings

- [Vercel CLI README](https://github.com/vercel-labs/skills#readme) specifies Node.js ≥22.20 and project scope by default. [Command reference](https://github.com/vercel-labs/skills/blob/main/docs/commands.md#skills-add) supports GitHub tree URLs, exact `--skill` selection and `-a`; [agent table](https://github.com/vercel-labs/skills/blob/main/docs/agents.md) maps `opencode` to shared `.agents/skills/`. [OpenCode discovery](https://opencode.ai/docs/skills/) also searches `.opencode/skills/`, compatible global directories and ancestor projects. Project scope alone cannot isolate a venture.
- **Illustrative single-skill commands, never executed.** Use one line only after review. `main` moves; replace it with the reviewed revision in the tree URL before adoption. Preserve the lockfile and review updates. No global or auto-confirm flags.

```sh
npx skills add https://github.com/anthropics/knowledge-work-plugins/tree/main/product-management/skills/synthesize-research --skill synthesize-research -a opencode
npx skills add https://github.com/obra/superpowers/tree/main/skills/verification-before-completion --skill verification-before-completion -a opencode
npx skills add https://github.com/obra/superpowers/tree/main/skills/test-driven-development --skill test-driven-development -a opencode
npx skills add https://github.com/vercel-labs/agent-browser/tree/main/skills/agent-browser --skill agent-browser -a opencode
npx skills add https://github.com/coreyhaines31/marketingskills/tree/main/skills/copywriting --skill copywriting -a opencode
npx skills add https://github.com/anthropics/knowledge-work-plugins/tree/main/customer-support/skills/ticket-triage --skill ticket-triage -a opencode
npx skills add https://github.com/anthropics/knowledge-work-plugins/tree/main/sales/skills/customer-health --skill customer-health -a opencode
```

- These install instructions and colocated resources only. Anthropic's [plugin model](https://github.com/anthropics/knowledge-work-plugins#readme) includes separate connectors and commands; `../../CONNECTORS.md` references can fall outside the selected folder. Ask OpenCode to load the exact skill name in prose. The browser line supplies only the [stub](https://github.com/vercel-labs/agent-browser/blob/main/skills/agent-browser/SKILL.md). **No functional standalone command** verified for [OpenAI's policy skill](https://github.com/openai/plugins/blob/main/plugins/codex-security/skills/define-security-policy/SKILL.md).
- Vercel's [Dec 21, 2026 security bulletin](https://vercel.com/kb/bulletin/security-bulletin-malicious-agent-skills-listed-on-skills-sh) reports malicious listings that security audits often missed. [NIST SSDF v1.1](https://csrc.nist.gov/pubs/sp/800/218/final) provides high-level secure development practices for integration into development workflows.

### Inferences

- Before enabling anything, check publisher, revision, license, instructions, linked files, scripts, network calls, hooks and transitive tool requirements. Review CLI version too. Disable unrelated global skills and connectors. Use read-only files for business drafts, allowlisted checks in disposable development environments, and separate approval for writes, sending, deployment or billing. Treat tickets and web pages as untrusted data.
- **Security/compliance runbook:** owner records protected data, permitted access, retention/deletion rule, required property, evidence link, review date and exceptions. Example: “Only designated support staff may view exports; owner reviews access quarterly; retain dated approval and revocation records.” Require review and CI before merge; retain release evidence and periodically verify backup restoration. Confirm applicable obligations with a qualified adviser before making public assurances.

### Gaps

- Documentation and source review only. No installations, runtime trials, target testing or integration access. Skill-specific discovery and cross-client behavior remain untested.

## What outcome evidence supports this choice?

### Takeaway

Curated skills improved performance in a controlled benchmark. Evaluate each workflow on representative local examples before expanding access.

### Cited Findings

- [SkillsBench v4, June 14, 2026](https://arxiv.org/abs/2602.12670v4) reports 87 tasks, eight domains, 18 model–harness configurations and deterministic verifiers. Matched average pass rate rose from **33.9% to 50.5% (+16.6 percentage points)**; configuration gains ranged from +4.1 to +25.7 points. Focused sets of up to three modules performed better than larger bundles in their analysis.
- [Authors' limitations, §6.1](https://arxiv.org/html/2602.12670v4): containerized terminal tasks may transfer poorly to GUI work, multi-agent coordination and long workflows. Extra context partly confounds attribution. [Registry telemetry](https://skills.sh/docs/faq) measures installation activity only.

### Inferences

- Compare identical held-out cases with and without one skill, holding model, tools, time budget and inputs fixed. Blind-score source accuracy, unsupported claims, missed escalations, passing acceptance tests and reviewer minutes. Track actual page conversion separately. Keep a skill only if it improves the chosen outcome without new permission violations or unacceptable overhead.

### Gaps

- No independent causal estimates found for these exact skills on founder revenue, support retention, production defects or compliance outcomes. The benchmark cannot supply those estimates.
