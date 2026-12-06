import type { DataModelDelivery } from '@/model/data-model-delivery';
import type { SoftwareSystemRepo } from '@/model/software-system-repo';

export type DeliveryRole = 'storage' | 'express' | 'web' | 'dispatcher' | 'dispatcher-web' | 'gateway';

/** One file Code Control writes into a repo. */
export type RenderedFile = {
  role: DeliveryRole;
  path: string;
  content: string;
  /** delete = a file the previously delivered version generated that this one no longer does. */
  action: 'create' | 'update' | 'delete';
  /** Update previews only: what the default branch has now (null for a new file). */
  previous_content?: string | null;
};

/** A convention check result for a rendered file. */
export type RenderFinding = {
  severity: 'error' | 'warning';
  role: DeliveryRole;
  path: string;
  message: string;
  convention_key: string;
};

/** One role's target repo and its delivery for a proposal (either may be missing). */
export type DeliveryTarget = {
  role: DeliveryRole;
  repo: SoftwareSystemRepo | null;
  delivery: DataModelDelivery | null;
  /** API and page tabs: the older version this repo merged for the tab, so this version is an update (express ADR 015). */
  update_from: { proposal_id: string; version: number } | null;
  /** API tab: 'change' when this repo's data access is hand-written (imported); Data model changes keep it current (express ADR 016). */
  managed_by: 'change' | null;
};

/** What an update changes between the version a repo has for a tab and the approved one. */
export type DeliveryUpdate = {
  from_proposal_id: string;
  from_version: number;
  to_version: number;
  added_tables: string[];
  removed_tables: string[];
  /** Storage API update: gateway routes exposed for new tables and disabled for removed ones (express ADR 015). */
  exposed_routes: number;
  retired_routes: number;
};

/** GET /api/data/data-model-deliveries/preview */
export type DeliveryPreview = {
  role: DeliveryRole;
  repo_full_name: string;
  base_branch: string;
  files: RenderedFile[];
  findings: RenderFinding[];
  /** Set for an update: only files that change are listed, each with previous_content. */
  update: DeliveryUpdate | null;
};

/** GET /api/data/data-model-deliveries/screenshot: the template's preview page as a PNG (2x). */
export type DeliveryScreenshot = {
  role: DeliveryRole;
  repo_full_name: string;
  base_branch: string;
  template: { repo: string; sha: string };
  /** Viewport in CSS pixels. */
  width: number;
  height: number;
  png_base64: string;
};
