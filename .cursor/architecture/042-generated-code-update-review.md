# 042 – Generated code update review (UI)

## Status

Accepted.

## Context

When a newer data model version is approved after a repo merged an older one, the API, Layout, List pages, Detail pages and Dashboard tabs have to update the generated code (API ADR 015). Opening those PRs straight from Deliver hid what would change, including files deleted for removed tables.

## Decision

- **Targets:** `DeliveryTarget.update_from` (the older version the repo merged for the tab). A target with `update_from` and no merged delivery for this version is an update.
- **Deliver panel:** with any update, the header shows **Review update** (opens the preview for the first repo without an open update PR) instead of Open all PRs and Merge automatically, plus a note on what the review shows. Rows show the status `Update from vX`, and their actions menu offers **Review update** (**Review update again** when its PR is open) in place of Deliver and Preview files.
- **Preview for an update** (`deliver/preview`): `UpdateBar` above the files (versions, tables added and removed, A / M / D counts, rule errors and warnings) with **Open PR**, which asks `confirm()` first, or **Record as up to date** when nothing changes. `OtherFindings` lists warnings on files the update leaves alone (hand-edited). Changed and deleted files show a `DiffView` against the default branch; new files show their content.
- **Never auto-merged:** `deliverDataModelThunk` sends `autoMerge: false` whenever a role it delivers is an update.

## Consequences

- One repo is reviewed at a time; with several repos (API tab), Review update opens the next one after each PR opens.
