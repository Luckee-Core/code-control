import { requestJson } from '../request-json';
import type { TemplateUpdateResult } from './types';

const BASE = '/api/data/template-updates';

/**
 * POST /api/data/template-updates { software_system_repo_id } (opens or re-commits the repo's
 * template update PR, never merged; records the new baselines when no file changes)
 */
export const openTemplateUpdate = (softwareSystemRepoId: string) =>
  requestJson<TemplateUpdateResult>(BASE, {
    method: 'POST',
    body: { software_system_repo_id: softwareSystemRepoId },
  });
