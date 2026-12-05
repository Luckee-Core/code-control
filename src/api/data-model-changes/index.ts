import { requestJson } from '../request-json';
import type { DataModelChangeView } from './types';

export type * from './types';

const BASE = '/api/data/data-model-changes';

/** GET /api/data/data-model-changes?proposal_id= (change since the delivered version, its PRs) */
export const getDataModelChange = (proposalId: string) => requestJson<DataModelChangeView>(`${BASE}?proposal_id=${encodeURIComponent(proposalId)}`);

/** POST /api/data/data-model-changes/start { proposal_id, confirm_drops }: one model change run per repo */
export const startDataModelChange = (proposalId: string, confirmDrops: boolean) =>
  requestJson<DataModelChangeView>(`${BASE}/start`, { method: 'POST', body: { proposal_id: proposalId, confirm_drops: confirmDrops } });
