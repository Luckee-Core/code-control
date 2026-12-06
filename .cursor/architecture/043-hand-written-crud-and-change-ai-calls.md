# 043 – Hand-written CRUD on the API tab, change run AI calls, gateway routes in updates

## Status

Accepted (2026-12-06). Express ADRs 015 and 016.

## Context

Repos with hand-written (imported) CRUD are updated by Data model changes, never by the API tab (express ADR 016). The change agent's AI calls moved to their own edit and fix tables. Storage API updates now also expose new tables' routes on the gateway.

## Decision

- **Target row** (`deliver/target-row`): a target with `managed_by: 'change'` shows the status "Hand-written (imported)" and the note "Updated by Data model changes…", with no Deliver, Preview or Review update actions. `deliver/index.tsx` leaves those rows out of `updates`, "Open all PRs" and the all-merged check, and lists the managed repos in one line.
- **Run page AI calls** (`model-change-run-detail-page/ai-calls`, `ChangeAiCalls`): fetches `getChangeAiCallsByRunIdThunk(runId)` on load and while polling, merges the edit and fix calls with the run's older `ai_exchanges` rows in a `useMemo`, and renders `AiCallsTable` with steps `edit · batch N` / `fix · pass N`. Details open through `getChangeAiCallDetailThunk(runId, kind, exchangeId)`. Dumps `dataModelChangeAiCalls` and `dataModelChangeAiCallDetails`.
- **AI costs:** source `model_change_agent` ("Data model change agent") in `AiCostSource`, the costs table and the delivery AI calls.
- **Update bar:** a storage API update with gateway routes shows "Gateway: +N routes exposed, −M disabled" (`update.exposed_routes`, `update.retired_routes`).

## Consequences

- An imported repo shows no API action at all; its CRUD follows the Changes panel.
