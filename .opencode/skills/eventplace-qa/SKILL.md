---
name: eventplace-qa
description: Verify Eventplace before a local demo or after a change to Expo, Next.js, the shared API or design system. Use for fresh test evidence, regression coverage and unresolved release risks.
---

## Verify one change

1. Identify the affected user, initial state, action, expected result and recovery. Pick one failure case a happy path would miss.
2. From the workspace root, check `package.json`, the workspace scripts and `playwright.config.ts`. Only run trusted, reviewed scripts on a disposable local environment. If the scripts are unfamiliar, the ports are occupied or approval is missing, record a gap. Never reset the interactive demo.
3. Run `npm run check` for TypeScript, complexity, lint and domain tests. Run `npm run test:e2e` for the production Next build, isolated SQLite, Expo web, API and browser journeys. Record exit status and fresh counts. An old test report cannot establish a pass.
4. Match the request to a test under the project root in `tests/e2e/{api,guest,going,hosting,accessibility,recovery,fans}.spec.ts` or `tests/{events,going,community,privacy,fans}.test.ts`. Identify any untested part. Example: change the audience while a list is open and verify shared names disappear while the host retains the registrations.
5. For visual changes, request fresh 320 px and desktop evidence against `BRAND.md`, keyboard focus after closing a sheet, plus a native check for controls that differ from web. Never infer native behavior from Expo web.

Return **pass / failed / unverified**, exact commands, affected journey, evidence and one next action. Summarize failures without raw request bodies, screenshots of private data or credentials. The author fixes regressions and a human owns release.
