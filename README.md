# Relay Cut · Codegeist 2026

[Interactive example](https://mohesh1502.github.io/relay-cut/) · [Official rules](https://codegeist2026.devpost.com/rules)

**Draft tagline** — Find the Jira blocker that frees the most work, then try the change without touching a single ticket.

## How it works

A release can depend on five stories and still have only two tasks the team can act on. Relay Cut follows inbound Blocks links from the issue in view. It ranks actionable tickets by the number of visible tickets that would lose their last blocker. The user can simulate a sequence of fixes, undo each decision and take a draft to stand-up. A newly actionable story still needs work.

The Forge Custom UI issue panel reads through the Jira bridge as the current user. It requests only read:jira-work. A scan stops at 30 issue reads, skips completed branches and flags visible unresolved links and loops. Jira may hide entire links from the viewer. Custom link names and work outside the graph are out of scope.

## Demo plan for Apps for Software Teams

1. Open a test Jira issue with two actionable dependencies. Show the issue panel, the shared blocker and the owner.
2. Simulate resolving the schema ticket. Verify that four stories become actionable and the release remains blocked. Undo and compare the copy approval path.
3. Show a cycle and an incomplete read. Explain visibility limits and open the stand-up draft. Refresh Jira and show that no statuses changed.

## Verification and release

From this project directory run `npm test`. Use `npm ci` then `npm run build` to prepare the Forge bundle. On Windows, `./build.ps1` under PowerShell 7 also regenerates the standalone demo and stages under LocalAppData/HackathonDesk/codegeist. Review staged manifest changes separately so a real app ID survives rebuilds. Only static/ is bundled for Jira.

The offline fixture and tests passed. No live Jira test, Forge deployment, installation URL or public YouTube recording yet. With an approved Atlassian developer account, register the staged app, lint its manifest, deploy, install on a test site and verify a second site via the [installation link](https://developer.atlassian.com/platform/forge/distribute-your-apps/#start-sharing-your-app). Record the real app in under five minutes. No synthetic playback as live evidence.

Started Dec 17, 2026. New project. Codex wrote this prototype and tests. Gemini Neon High suggested the four-ticket example and failure cases. Entrant review, original contributions, truthful Forge experience answers, declarations, rights review, independent QA and approval remain necessary before release. No bonus category claimed.

