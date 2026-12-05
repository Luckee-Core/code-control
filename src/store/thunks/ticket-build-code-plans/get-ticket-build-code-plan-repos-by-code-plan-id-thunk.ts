import { listTicketBuildCodePlanRepos } from '@/api/ticket-build-code-plans';
import { TicketBuildCodePlanReposActions } from '../../dumps';
import type { AppThunk } from '../../types';

/** Loads one code plan's per-repo file plans. */
export const getTicketBuildCodePlanReposByCodePlanIdThunk = (codePlanId: string): AppThunk<Promise<200 | 500>> => {
  return async (dispatch) => {
    const response = await listTicketBuildCodePlanRepos(codePlanId);
    if (!response.success || !response.data) return 500;
    dispatch(TicketBuildCodePlanReposActions.setForCodePlan({ codePlanId, repos: response.data }));
    return 200;
  };
};
