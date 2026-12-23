import type { DataModelDeliveryKind } from '@/model/data-model-delivery';
import type { TemplateUpdateFinding, TemplateUpdateKind } from '@/api/template-updates';

/** Delivery kind names as the software system tabs call them. */
export const KIND_LABEL: Record<DataModelDeliveryKind, string> = {
  model: 'Data model',
  crud: 'Data access',
  layout: 'App layout',
  list: 'List pages',
  detail: 'Detail pages',
  dashboard: 'Dashboard',
  dispatcher: 'Dispatcher',
  change: 'Data model change',
};

export const STATUS_LABEL: Record<TemplateUpdateKind['status'], string> = {
  update: 'Update',
  up_to_date: 'Up to date',
  unavailable: 'Unavailable',
};

export const FINDING_REASON: Record<TemplateUpdateFinding['reason'], string> = {
  edited: 'edited in the repo; apply by hand',
  deleted: 'deleted in the repo; not re-added',
  removed_edited: 'no longer generated, but edited; not deleted',
};

export const ACTION_LETTER = { create: 'A', update: 'M', delete: 'D' } as const;

/** 7-character short sha ('—' when missing). */
export const shortSha = (sha: string | null | undefined): string => (sha ? sha.slice(0, 7) : '—');
