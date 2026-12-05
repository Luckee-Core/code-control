import { reviseTicketBuild } from '@/api/ticket-builds';
import { TicketBuildBuilderActions } from '../../builders';
import { CurrentTicketBuildActions } from '../../current';
import { TicketBuildsActions } from '../../dumps';
import type { AppThunk } from '../../types';
import { getTicketBuildCodePlansByBuildIdThunk } from '../ticket-build-code-plans';

/** Revises the current build's code plan with the feedback draft (a new version; ADR 013). */
export const reviseTicketBuildThunk = (): AppThunk<Promise<202 | 400 | 500>> => {
  return async (dispatch, getState) => {
    const id = getState().currentTicketBuild.id;
    if (!id) return 400;
    dispatch(TicketBuildBuilderActions.setSubmitStatus({ status: 'submitting' }));
    const response = await reviseTicketBuild(id, getState().ticketBuildBuilder.feedbackDraft);
    if (!response.success || !response.data) {
      dispatch(TicketBuildBuilderActions.setSubmitStatus({ status: 'error', error: response.error ?? 'Could not revise' }));
      return 500;
    }
    dispatch(TicketBuildsActions.upsertTicketBuild(response.data));
    dispatch(CurrentTicketBuildActions.setCurrentTicketBuild(response.data));
    dispatch(TicketBuildBuilderActions.setFeedbackDraft(''));
    dispatch(TicketBuildBuilderActions.setReviseOpen(false));
    dispatch(TicketBuildBuilderActions.setSelectedCodePlanId(null));
    await dispatch(getTicketBuildCodePlansByBuildIdThunk(id));
    dispatch(TicketBuildBuilderActions.setSubmitStatus({ status: 'idle' }));
    return 202;
  };
};
