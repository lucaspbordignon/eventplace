# Eventplace agent instructions

These instructions apply to Codex, including Codex Cloud, and OpenCode.

## Before every task

1. Read [VISION.md](VISION.md) and [BACKLOG.md](BACKLOG.md) before planning or making changes. Read [BRAND.md](BRAND.md) before changing a user-facing experience.
2. The user's current request takes priority over backlog order. Check the relevant existing implementation and tests; do not rebuild a finished prototype feature just because its production counterpart is incomplete.
3. Check Git status and preserve work you did not create. Keep scope small, follow existing patterns and reuse shared code. Update the backlog when a task's status, next step, decision or evidence changes.

## Commit and push

- For every task that changes project files, commit the task's changes on `main` and push them to `origin/main` after appropriate verification. This is the owner's default instruction; a more specific user instruction for a task takes precedence.
- Check `git status --short --branch`, the remote and the current `main` before starting. If another branch is clean and switching is allowed, use `git switch main`; update with `git pull --ff-only origin main` when possible. Never move or overwrite unrelated work.
- Stage only files belonging to the requested task. Never discard unrelated changes, force-push, bypass branch protections, commit secrets or rewrite shared history.
- Commit the verified files and run `git push origin main`; use `git push -u origin main` if an upstream has not been configured. Check the result rather than assuming it succeeded.
- If the environment forces another branch, has no access to the remote, lacks network access, or cannot reconcile `main` safely, do not claim the push succeeded or work around the restriction. Preserve the work and report the exact blocker and next step.
- Report the commit, push result, verification and any remaining failures or limitations.

## Environment

- Node.js **24.12 or newer** and npm workspaces are required; Node 26.7 was used for the local prototype. Install from the repository root:

  ```sh
  SHARP_IGNORE_GLOBAL_LIBVIPS=1 npm ci
  ```

- In separate terminals, run `npm run dev` for Next and `npm run mobile` for Expo. Open `http://127.0.0.1:3000` and `http://127.0.0.1:8081`. Use one Metro server at a time. Next binds to loopback and the demo API deliberately allows local origins only.
- In Codex Cloud, install dependencies and Chromium while the environment's setup phase has network access. Run browser tests inside the sandbox. A forwarded public hostname may fail the demo's local-origin checks; do not weaken them to expose the prototype. Cloud browser checks do not establish iOS or Android native behavior.
- For native simulator prerequisites and commands, see [README.md](README.md#native-development). iOS requires macOS, Xcode and CocoaPods; Android requires a JDK, SDK and emulator. Debug builds need Metro and the Next API.
- The demo uses fictional identities and local SQLite. `EVENTPLACE_DATA_DIR` selects an **absolute** isolated data directory. The first visit to an empty directory seeds fresh dates. Never reset, replace or commit an existing database, backups, environment files, credentials, generated native directories or build outputs without explicit authorization. `npm run demo:reset` changes the interactive demo even though it creates a backup.

## Verify

- Run `npm run check` for TypeScript, ESLint/complexity and domain tests.
- Run `npx playwright install chromium` once where needed, then `npm run test:e2e` for the production Next build, browser/API journeys, Expo web and accessibility. This suite uses ports `3410` and `8183` and isolated SQLite under `test-results/`; it must not reuse interactive servers.
- For Expo changes, also run `EXPO_NO_TELEMETRY=1 EXPO_OFFLINE=1 npm run export`. Test native controls on iOS and Android when the change affects them and the tools are available.
- For documentation-only changes, check the affected references and `git diff --check`; run relevant tests when feasible. Do not claim a test passed unless it ran in this environment. Report blocked or unverified checks.
- Run Next build and TypeScript checks sequentially if their generated `.next` files would overlap. Check `apps/web/AGENTS.md` and the installed Next documentation before modifying web code.

## Product and privacy boundaries

- The current app is a **local prototype**, not production authentication: `X-Eventplace-Demo` selects a fictional actor. Do not use it for real accounts, addresses, guest lists or reports, or expose it publicly as a service.
- Authorization belongs on the server. Keep the operational roster host-only; guest-list sharing requires separate, revocable consent and respects audience, membership, blocks, cancellation and expiry. Preserve public-preview and offline redaction.
- Public and private events, separate companion plans, waitlists, concurrent changes and `Europe/Lisbon` time handling have explicit tests. Preserve those invariants when changing related behavior.
- Follow [BRAND.md](BRAND.md), use accessible controls and test narrow screens. Reuse `packages/core` and `packages/brand` across Expo and Next. Keep support and moderation human-owned; never let AI autonomously send, publish, spend or make safety decisions.
