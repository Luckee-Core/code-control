# 039 – Ticket builds UI

## Status

Accepted.

## Context

Express ADR 011 adds ticket builds (ops ticket → reviewed plan → one PR per repo). The web needs an entry point from My Ops Tracker, a review screen and a list per software system.

## Decision

- **Routes:** `/ticket-build-start-page` (entry from My Ops Tracker: `?opsTicketId=` creates or opens the ticket's active build; `?buildId=` opens a build; if no software system matches, a picker) and `/ticket-build-detail-page` (static detail page; the build lives in `currentTicketBuild`).
- **Detail page:** summary card (ops ticket, system, status, model/tokens, Revise… and Approve & build), plan panel (summary, missing-roles note, shared contract textarea, one card per repo with role, include toggle, plan textarea, PR link/status), collapsed AI calls. Edits save on blur and only while `plan_ready`. Polls every 5 s while planning or building.
- **Software system → "Ticket builds" tab** lists the system's builds; a row opens the detail page.
- **State:** dumps `ticketBuilds`, `ticketBuildRepos`, `ticketBuildAiExchanges`; `currentTicketBuild` (object); `ticketBuildBuilder` (submit status/error, feedback draft, revise open, list loading). Thunks in `store/thunks/ticket-builds/` are the only callers of `src/api/ticket-builds`.

## Consequences

The ops ticket page links here for review; status shown in My Ops Tracker comes from Code Control storage and is refreshed when this page polls.

## Update — code plans (Express ADR 013)

The detail page's plan panel shows **code plans**: a version picker (`v3 · ready · revised`), "Revised from v2: “feedback”", the summary and each section (Context, Flow, Folder tree, Database, Models, Storage operations, API contracts, Web state, AI prompts, Implementation order, Verification, Out of scope) as preformatted text, then one card per repo with its file plan, verification, include toggle and PR status. Plan text is no longer edited here (contract/plan textareas and `updateTicketBuildContractThunk` removed); changes go through **Revise…**, which creates a new version. Builds planned before code plans show their old contract and repo plans read-only. AI calls list each version's create and revise calls (own tables) plus the old ledger. State: dumps `ticketBuildCodePlans`, `ticketBuildCodePlanRepos`, `ticketBuildCodePlanAiCalls`; `ticketBuildBuilder.selectedCodePlanId` (null = newest); thunks in `store/thunks/ticket-build-code-plans/`. The page polls code plans with the build.
