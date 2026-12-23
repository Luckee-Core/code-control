# 044 – Template updates (UI)

## Status

Accepted.

## Context

The codegen template repos get fixes after projects were delivered. A repo only picked those up when a new data model version was delivered (042), and then mixed with the model change. The Express API compares, per repo and delivery kind, the template commit the latest merged delivery was rendered with (baseline) against the template's current head (target) and opens one PR per repo with the files that changed (express template updates ADR).

## Decision

- **Entry point:** a **Template update** button on each repo row of the Repositories tab (`repositories/table/row/template-update-button.tsx`; hidden while the repo is still being created). It dispatches `openTemplateUpdatePreviewThunk(repoId, repoName)`.
- **Modal** (`repositories/template-update-modal`, zero props, ADR 012): visible while `templateUpdateBuilder.repoId` is set; rendered by the Repositories tab. Loading and error (with Retry) states, since the preview renders templates and reads GitHub (tens of seconds).
  - `Summary`: repo and base sha, template repo, `from_sha → target_sha` (7-char shorts), the open template update PR if there is one (opening again re-commits it).
  - `unavailable_reason` replaces everything below it.
  - `Kinds`: one row per delivery kind with its status (Update / Up to date / Unavailable + reason), baseline → target, file counts and the template commits (linked).
  - `OpenPrBar`: A / M / D counts; **Open PR** asks `confirm()` first and is never merged. With no file to change but a kind behind the template it reads **Record as up to date** (the API only moves the baselines). Disabled when nothing changes and no kind is behind, and after a result.
  - `NotHandled`: merge-mode wiring entries and migrations the update does not apply, with their message.
  - `Changes`: files grouped by kind and **Edited, not updated** findings on the left; on the right a `DiffView` (042) of the default branch → new content for changed and deleted files, the content of new files, and for findings the reason plus the template change (`baseline_content → target_content`) to apply by hand.
- **Redux (ADR 001):** `src/api/template-updates/` (one function per file, types mirror the express service; `CodegenRole` is `DeliveryRole` here), dump `templateUpdatePreviews` keyed by `software_system_repo_id`, builder `templateUpdateBuilder` (open repo, statuses, selected list key, last result as primitives), thunks in `src/store/thunks/template-updates/`. Thunks ignore responses for a repo whose modal was closed or switched meanwhile.

## Consequences

- One repo is reviewed at a time; there is no "update all repos" action.
- The preview is not reloaded after Open PR (it is slow); reopening the modal shows the PR as `open_pull_request`.
