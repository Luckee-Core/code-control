# 041 – Data model change flow (UI)

## Status

Accepted.

## Context

After a version is in the repos (imported or delivered), the next approved version cannot use Deliver: it needs a migration and edits to the code that uses what changed, in every repo. The API computes the change and runs one reviewed agent per repo (API ADR 014). This ADR covers the screens.

## Decision

- **Revise fixes the findings** (`data-model/proposal/revise-form`): a "Fix the N convention findings" checkbox, on by default, adds the findings to the revise feedback (`utils/data-model/build-fix-feedback.ts`, read by `reviseDataModelProposalThunk`), so Revise works with an empty box. Import notes (`import_*`) are informational and left out. The feedback asks for `renamed_from` on renames so data is kept.
- **Renames are visible** on the table cards: `renamed from x` on a table, `was x` under a column. Column findings render in their own full-width row so long messages never widen the column cell.
- **Changes panel** (`data-model/proposal/changes/`) replaces Deliver on an approved version when an earlier version is delivered. It renders Deliver itself when nothing is delivered yet (`baseline: null`), so the proposal view only knows about Changes.
  - Header: "Changes since vN", counts, **Create PRs** (title says why it is disabled: errors, drops not confirmed, nothing to change). After a start it reads "Create remaining PRs" for repos without an active run or open PR.
  - Body: change list (`change-list/row`), issues, collapsible migration SQL, the drop confirmation (`inputs/confirm-drops`), the repo table (Working → Review → PR open → Merged; "Review changes" opens the run) and, once every change PR merged, the migration reminder.
  - Polls every 4 s while a run is running and every 16 s while a PR is open (merges on GitHub show up).
- **Run review page** (`packages/model-change-run-detail-page`, route `/model-change-run-detail-page`): lineage, versions, header, change summary with agent notes, **Where the change is used** (files and matched lines from the scan), the shared `Edits` panel (diffs + checks, including leftover errors) and `ReviewActions` with "Approve and open PR" / Revise / Reject.
- **List page** `/model-change-runs` (`RunsTable agent="model_change"`), sidebar "Data model changes" with the waiting badge. `AGENT_RUN_DETAIL_PATHS` / `AGENT_RUN_LIST_PATHS` and the nav badge are typed by `AgentKind`, so a new agent kind fails the typecheck until it has pages.
- **State:** dump `dataModelChanges` (view per proposal id), builder `dataModelChangeBuilder` (load/start status, confirmDrops, showMigration), thunks `getDataModelChangeThunk(proposalId, quiet)` and `startDataModelChangeThunk()` in `store/thunks/data-model-changes`. API: `src/api/data-model-changes`.
- Deliver's target row labels rows recorded by a merged change "Delivered (change PR)".
- The run page's AI calls come from the change agent's own edit and fix tables, merged with older `ai_exchanges` rows (ADR 043).
