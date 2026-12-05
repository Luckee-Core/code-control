import { updateTicketBuildRepo } from '@/api/ticket-builds';
import { TicketBuildBuilderActions } from '../../builders';
import { TicketBuildReposActions } from '../../dumps';
import type { AppThunk } from '../../types';

/** Includes or excludes one repo while the plan waits for review. */
export const updateTicketBuildRepoThunk = (id: string, included: boolean): AppThunk<Promise<200 | 500>> => {
  return async (dispatch) => {
    const response = await updateTicketBuildRepo(id, included);
    if (!response.success || !response.data) {
      dispatch(TicketBuildBuilderActions.setSubmitStatus({ status: 'error', error: response.error ?? 'Could not save the repo' }));
      return 500;
    }
    dispatch(TicketBuildReposActions.upsertTicketBuildRepo(response.data));
    return 200;
  };
};
