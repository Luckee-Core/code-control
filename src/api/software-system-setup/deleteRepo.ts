import { requestJson } from '../request-json';

/** DELETE …/software-system-setup/repos/:repoId — removes the repo from Code Control, not GitHub. */
export const deleteRepo = (projectId: string, repoId: string) =>
  requestJson<{ id: string }>(
    `/api/data/software-systems/${encodeURIComponent(projectId)}/software-system-setup/repos/${encodeURIComponent(repoId)}`,
    { method: 'DELETE' },
  );
