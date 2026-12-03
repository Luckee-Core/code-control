import { deleteRepo } from '@/api/software-system-setup';
import type { AppThunk } from '@/store';
import { RepositoriesBuilderActions } from '@/store/builders';
import { getReposBySoftwareSystemIdThunk } from './get-repos-by-project-id-thunk';

/**
 * Removes a repo from the current software system in Code Control (GitHub is untouched),
 * then reloads the repos.
 */
export const deleteRepoThunk =
  (repoId: string): AppThunk<Promise<200 | 400 | 500>> =>
  async (dispatch, getState) => {
    const projectId = getState().currentSoftwareSystem.id;
    if (!projectId) return 400;
    const response = await deleteRepo(projectId, repoId);
    if (!response.success) {
      dispatch(RepositoriesBuilderActions.setLinkError(response.error ?? 'Could not remove the repo'));
      return 500;
    }
    await dispatch(getReposBySoftwareSystemIdThunk());
    return 200;
  };
