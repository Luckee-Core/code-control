import { listTicketBuildCodePlanAiCalls } from '@/api/ticket-build-code-plans';
import { TicketBuildCodePlanAiCallsActions } from '../../dumps';
import type { AppThunk } from '../../types';

/** Loads one code plan's AI calls (create and revise prompts). */
export const getTicketBuildCodePlanAiCallsByCodePlanIdThunk = (codePlanId: string): AppThunk<Promise<200 | 500>> => {
  return async (dispatch) => {
    const response = await listTicketBuildCodePlanAiCalls(codePlanId);
    if (!response.success || !response.data) return 500;
    dispatch(TicketBuildCodePlanAiCallsActions.setForCodePlan({ codePlanId, calls: response.data }));
    return 200;
  };
};
