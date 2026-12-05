import type { AgentRun } from '@/model/agent-run';
import type { DataModelDelivery } from '@/model/data-model-delivery';
import type { DataModelProposal, ProposedTable } from '@/model/data-model-proposal';
import type { SoftwareSystemRepo } from '@/model/software-system-repo';

/** A column as SQL resolves it (lifecycle and vocabulary defaults applied). Mirrors the API's RenderColumn. */
export type ChangeColumn = {
  name: string;
  sql_type: string;
  not_null: boolean;
  default_sql: string;
  enum_values: string[];
  references_table: string;
  on_delete: 'none' | 'cascade' | 'set_null' | 'restrict';
  is_unique: boolean;
  is_indexed: boolean;
  ts_type: string;
  description: string;
};

export type ColumnChangeField = 'type' | 'nullable' | 'default_sql' | 'enum_values' | 'references_table' | 'on_delete' | 'is_unique' | 'is_indexed';

export type ColumnChange =
  | { kind: 'added'; column: ChangeColumn }
  | { kind: 'dropped'; column: ChangeColumn }
  | { kind: 'renamed'; from: string; column: ChangeColumn; before: ChangeColumn; changed: ColumnChangeField[] }
  | { kind: 'changed'; column: ChangeColumn; before: ChangeColumn; changed: ColumnChangeField[] };

export type TableChange =
  | { kind: 'added'; table: ProposedTable; columns: ChangeColumn[] }
  | { kind: 'dropped'; table: ProposedTable; columns: ChangeColumn[] }
  | { kind: 'changed'; table: ProposedTable; before: ProposedTable; renamed_from: string | null; lifecycle_changed: boolean; columns: ColumnChange[] };

/** What implementing a version on top of the delivered one changes. */
export type DataModelChangeSet = { from_version: number; to_version: number; tables: TableChange[]; has_drops: boolean; is_empty: boolean };

export type ChangeIssue = { severity: 'error' | 'warning'; table: string; column: string; message: string };

export type ImpactMatch = { line: number; text: string; identifiers: string[] };

/** A file that uses something the change touches. entity: names the table/model; related: imports such a file. */
export type ImpactFile = { path: string; reason: 'entity' | 'related'; matches: ImpactMatch[] };

export type ChangeRole = 'storage' | 'express' | 'web';

/** GET /api/data/data-model-changes?proposal_id= */
export type DataModelChangeView = {
  target: Pick<DataModelProposal, 'id' | 'version' | 'status'>;
  /** The delivered version the change starts from; null when nothing is delivered (use Deliver). */
  baseline: Pick<DataModelProposal, 'id' | 'version' | 'origin'> | null;
  change: DataModelChangeSet | null;
  issues: ChangeIssue[];
  migration: { path: string; sql: string } | null;
  repos: Array<{ role: ChangeRole; repo: SoftwareSystemRepo | null; delivery: DataModelDelivery | null; run: AgentRun | null }>;
  all_merged: boolean;
};
