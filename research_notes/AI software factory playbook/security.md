# Defensive security, privacy and compliance automation for a self-service application

## What has actually worked, and how strong is the evidence?

### Takeaway

**Recommendation, 23 December 2026:** Let software enforce permissions and record what happened. Let AI propose changes and summarize records. Keep a named person responsible for releases, exceptions and claims. Production reports support narrow automation; independent evaluations give reasons to limit agent authority ([Meta](https://engineering.fb.com/2023/10/31/data-infrastructure/automating-data-removal/), [AgentDojo](https://arxiv.org/abs/2406.13352)).

### Cited Findings

Evidence grades apply to outcomes: **A** independent study within its tested setting; **B** operator-reported production observation; **C** vendor-selected customer account. **Standards/guidance** describe expectations; **capabilities** describe available functions. Neither measures effectiveness.

- **A — independent human study.** Participants using a Codex-based assistant wrote significantly less secure solutions overall and were more likely to believe their code was secure. This measured people doing selected programming tasks with an older model. It supplies no current production defect rate. [Perry et al., ACM CCS, November 2023; manuscript revised 18 December 2023](https://arxiv.org/abs/2211.03622).
- **A — independent agent benchmark.** Across a benchmark with 97 tasks and 629 security cases, models failed many ordinary tasks even without interference; untrusted tool content could break some tested security properties. These are simulated workflows. The counts describe benchmark size, not incidents or a failure percentage. [Debenedetti et al., 19 June 2024; revised 24 November 2024](https://arxiv.org/abs/2406.13352).
- **B — secure development.** Google reported memory safety issues fell below 20% of reported Android vulnerabilities for the first time in preliminary 2025 data as it shifted new code toward memory-safe languages. This is a share of findings, with no randomized comparison or AI attribution. The transferable decision is to use safe platform defaults; it does not justify rewriting a web app. [Android Security, 13 November 2025](https://security.googleblog.com/2025/11/rust-in-android-move-fast-fix-things.html).
- **B — privacy engineering.** Meta’s SCARF removed petabytes of unused data across 12.8 million data types in 21 systems in the preceding year. It combined usage signals, notified owners and restricted access before deletion. This measures cleanup volume; it says nothing about the fraction of individual erasure requests correctly fulfilled. [Meta Engineering, 31 October 2023](https://engineering.fb.com/2023/10/31/data-infrastructure/automating-data-removal/).
- **C — compliance automation.** Vanta reports Chili Piper completed SOC 2 Type II in less than half the time its earlier Type I took with another provider. Different engagements, team experience and vendor selection confound the comparison. No isolated estimate for automated evidence collection or AI. [Vanta, story #3, displayed publication date 29 February 2024](https://www.vanta.com/resources/automate-soc-2-customer-stories).
- **Capability — evidence collection.** AWS documented collecting evidence and producing reports with Audit Manager, including collaboration across control owners. This historical example illustrates a design; verify service availability before buying. [AWS Security Blog, 3 March 2022](https://aws.amazon.com/blogs/security/streamlining-evidence-collection-with-aws-audit-manager/).

### Inferences

- **Recommendation:** Measure a month of manual collection before buying a compliance platform. Track minutes per request, controls with current source evidence / controls due, missing release records and overdue exceptions. Sample records against original systems. Buy when repeated work or a customer commitment warrants the integration permissions and cost. [Evidence collection example](https://aws.amazon.com/blogs/security/streamlining-evidence-collection-with-aws-audit-manager/).

### Gaps

- No verified independent estimate here of hours saved by AI for small-team audits, legal accuracy, or fewer production incidents from autonomous sign-off. No basis for budgeting the vendor’s reported savings or asserting certification.

## What should a founder put in place before launch?

### Takeaway

**Recommendation:** Start with one control register, one protected release path and one way to stop agent actions. Assume a small multi-tenant web service. Keep development agents separate from any customer-facing runtime agent. [NIST SSDF](https://csrc.nist.gov/pubs/sp/800/218/final) · [OWASP agent guidance](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html).

### Cited Findings

- **Framework and official template:** [NIST SP 800-218, SSDF 1.1, February 2022](https://csrc.nist.gov/pubs/sp/800/218/final) supplies lifecycle practices and an [Excel table](https://csrc.nist.gov/files/pubs/sp/800/218/final/docs/nist.sp.800-218.ssdf-table.xlsx). **Verification standard:** [OWASP ASVS 5.0.0, 30 May 2025](https://owasp.org/www-project-application-security-verification-standard/) supplies versioned application requirements in an [official CSV](https://github.com/OWASP/ASVS/raw/v5.0.0/5.0/docs_en/OWASP_Application_Security_Verification_Standard_5.0.0_en.csv).
- **Guidance:** [OWASP LLM06, 2025 edition](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/) addresses excessive functionality, permissions and autonomy. [MCP security best practices, specification dated 25 November 2025](https://modelcontextprotocol.io/specification/2025-11-25/basic/security_best_practices) cover delegation, consent and risks from local servers. [OWASP AI Agent Security Cheat Sheet, undated living guidance, accessed 23 December 2026](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html) describes independent enforcement and single-use, action-specific approval.
- **Capabilities:** [GitHub branch protection, undated living documentation, accessed 23 December 2026](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) supports reviews and required checks; skipped and neutral statuses can satisfy protection. [GitHub Enterprise Server 3.19, 10 December 2025](https://github.blog/changelog/2025-12-10-github-enterprise-server-3-19-is-now-generally-available/) added policies for blocking actions and requiring SHA pinning for public actions. Check plan and repository eligibility.

### Inferences

**Minimum checklist — recommendations, not claims of framework conformance:**

- [ ] **Founder owns scope.** Adapt the [SSDF table](https://csrc.nist.gov/pubs/sp/800/218/final) with owner, requirement, applicability, evidence source, frequency, last result and exception expiry. Start with [ASVS](https://owasp.org/www-project-application-security-verification-standard/) Level 1 items relevant to sessions, access, data protection and logging. Record omitted items and why. Use managed authentication, MFA for administrators, encrypted storage and backups; verify a restore before launch.
- [ ] **Separate authority.** Development agent gets a disposable workspace, synthetic fixtures and permission to propose a branch. No production access, merge, deployment, policy edits or evidence deletion. A separate release job deploys the approved build. For a solo founder, personally review the diff and authorize that release; record that independent review was unavailable. [SSDF](https://csrc.nist.gov/pubs/sp/800/218/final) · [GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches).
- [ ] **Isolate customers.** Server derives tenant and user from authenticated context and checks role, object and action on each request. Scope retrieval, caches, file paths, conversations, memory and background jobs the same way. Default runtime tools to read-only. Test with two fictional tenants: one customer’s invoice must never appear in another’s search or export. [ASVS](https://owasp.org/www-project-application-security-verification-standard/) · [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html).
- [ ] **Review dependencies, skills and MCP servers.** Keep owner, publisher, source, version, allowed tools, destinations and data classes in one list. Review instructions, scripts and dependencies; lock versions, pin CI actions to full commits and verify provenance where available. Sandbox local servers; deny network access except approved destinations. For remote services, allowlist endpoints and pause on changed tool definitions or permissions pending review. Disable automatic discovery/install. [MCP](https://modelcontextprotocol.io/specification/2025-11-25/basic/security_best_practices) · [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html).
- [ ] **Constrain inputs and outputs.** Treat tickets, uploads, webpages, repository text and tool responses as data. Isolate document reading from execution. Pass only validated fields to narrow tools; enforce destinations, amount limits, timeouts and spend caps outside the model. Example: an invoice can supply a proposed total; it cannot authorize a payout. [AgentDojo](https://arxiv.org/abs/2406.13352) · [OWASP LLM06](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/).
- [ ] **Minimize personal data.** Inventory purpose, fields, stores, recipients, model provider, region, retention and deletion path. Allowlist fields before model calls; omit raw prompts, documents, card details and direct identifiers from telemetry by default. Confirm provider retention, training use and contractual terms before sending customer data. [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html) · [Meta](https://engineering.fb.com/2023/10/31/data-infrastructure/automating-data-removal/).
- [ ] **Keep control outside the agent.** Require expiring, single-use approval tied to actor, tenant, action, destination, parameters and build where relevant. Reapprove changes. Log time, run ID, pseudonymous actor/tenant, tool/model/policy versions, decision, approver and outcome in restricted append-only storage with a retention limit. Provide an operator switch that denies new calls, stops workers and quarantines queued actions. Check it at execution time. Rehearse shutdown and manual recovery before launch. [OWASP agent guidance](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html).

### Gaps

- Hosting stack, repository plan, customer commitments and independent reviewer availability are unknown. Confirm enforcement in the selected environment before relying on it.

## How should decisions work, and when does scope change?

### Takeaway

**Recommendation:** Build an evidence trail from normal operations. Revisit scope before changing markets, payment flows, sellers or sensitive data uses. Seek qualified local advice for applicability and deadlines. [EDPB](https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-32018-territorial-scope-gdpr-article-3-version_en) · [PCI SSC](https://www.pcisecuritystandards.org/faqs/1588/) · [FTC](https://www.ftc.gov/business-guidance/resources/INFORMAct).

### Cited Findings

- **Regulatory guidance — geography:** The [EDPB’s GDPR territorial scope guidelines, 12 November 2019](https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-32018-territorial-scope-gdpr-article-3-version_en) are the starting point for Article 3 analysis.
- **Payment standard interpretation:** [PCI SSC FAQ 1588, February 2025](https://www.pcisecuritystandards.org/faqs/1588/) says the specific SAQ A script eligibility criterion applies to embedded payment forms and excludes redirects or fully outsourced payment links. Other eligibility criteria remain. The acquirer or payment brand determines submission expectations.
- **US marketplace guidance:** [FTC INFORM Consumers Act guide, June 2023](https://www.ftc.gov/business-guidance/resources/INFORMAct) describes covered marketplaces and sellers of new or unused consumer products. The general high-volume test combines at least 200 transactions **and** $5,000 gross revenue on that platform in a continuous 12-month period within the previous 24 months, subject to payment-processing rules and exceptions. Seller verification and public disclosure have distinct conditions.

### Inferences

**Suggested operating workflow.** Cadences are founder defaults. Legal and contractual deadlines take priority.

| Trigger | Deterministic output | Bounded AI assistance | Accountable decision |
|---|---|---|---|
| Pull request or release | Always-run gate checks explicit test completion, tenant isolation, approved dependencies and policy changes. Save commit, build ID, checks, approval and deployment receipt. | Summarize diff and link failed checks. | Founder blocks missing/skipped evidence or approves exact build. [GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) |
| Monthly or customer audit | Read-only collector compares expected releases with receipts; flags stale, absent or failed records separately. | Map evidence links to controls; mark unsupported answers unknown. | Owner samples originals, assigns remediation and signs external answers. Auditor evaluates assurance. [AWS](https://aws.amazon.com/blogs/security/streamlining-evidence-collection-with-aws-audit-manager/) |
| Privacy request or retention expiry | Record receipt, verified scope, affected stores, hold status and per-store completion; reconcile backups on restore. | Draft response from redacted status only. | Owner resolves identity, exceptions and deadlines before export or deletion; never mark partial completion complete. [Meta cleanup pattern](https://engineering.fb.com/2023/10/31/data-infrastructure/automating-data-removal/) |
| Unexpected tool behavior or possible disclosure | Pause affected tools, preserve restricted records, identify outstanding actions and switch to manual handling. | Draft timeline from redacted events. | Founder reconciles side effects, obtains incident/legal advice promptly, decides notifications and authorizes restart. [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html) |

**Scope decisions before enabling features:**

- For EU operations, offering services to people in the EU or monitoring behavior there, review territorial scope, processing roles, lawful basis, transfers, rights handling and impact assessment needs with counsel. Repeat locally for new jurisdictions, children’s data, health data or consequential automated decisions. [EDPB](https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-32018-territorial-scope-gdpr-article-3-version_en).
- Prefer a hosted payment redirect. Keep card data out of the application and agents. Confirm scope before embedding checkout. For marketplace payouts, map who holds funds, verifies sellers and handles refunds with the processor and counsel. Separately assess whether goods, services or tickets fall within applicable marketplace rules before collecting identity documents. [PCI SSC](https://www.pcisecuritystandards.org/faqs/1588/) · [FTC](https://www.ftc.gov/business-guidance/resources/INFORMAct).

### Gaps

- Jurisdictions, product category, payment responsibilities and data flows are unspecified. These are review triggers; no legal determination, audit opinion, certification or guaranteed control coverage follows from this checklist.
