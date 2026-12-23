import { requestJson } from '../request-json';
import type { TemplateUpdatePreview } from './types';

const BASE = '/api/data/template-updates';

/**
 * GET /api/data/template-updates/preview?software_system_repo_id= (renders each delivery kind
 * at its baseline and at the template head, reads the repo; writes nothing; can take tens of seconds)
 */
export const getTemplateUpdatePreview = (softwareSystemRepoId: string) =>
  requestJson<TemplateUpdatePreview>(`${BASE}/preview?software_system_repo_id=${encodeURIComponent(softwareSystemRepoId)}`);
