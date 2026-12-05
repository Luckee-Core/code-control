import { listTicketBuildCodePlans } from '@/api/ticket-build-code-plans';
import { TicketBuildCodePlansActions } from '../../dumps';
import type { AppThunk } from '../../types';

/** Loads one build's code plan versions (newest first). */
export const getTicketBuildCodePlansByBuildIdThunk = (ticketBuildId: string): AppThunk<Promise<200 | 500>> => {
  return async (dispatch) => {
    const response = await listTicketBuildCodePlans(ticketBuildId);
    if (!response.success || !response.data) return 500;
    dispatch(TicketBuildCodePlansActions.setForBuild({ ticketBuildId, plans: response.data }));
    return 200;
  };
};
