import { startDataModelChange } from '@/api/data-model-changes';
import { DataModelChangeBuilderActions } from '../../builders';
import { DataModelChangesActions } from '../../dumps';
import type { AppThunk } from '../../types';
import { getAgentRunSummaryThunk } from '../agent-runs';

/**
 * Create PRs: starts one model change run per repo for the selected (approved) proposal.
 */
export const startDataModelChangeThunk = (): AppThunk<Promise<202 | 400 | 500>> => async (dispatch, getState) => {
  const proposalId = getState().dataModelBuilder.selectedProposalId;
  const { confirmDrops } = getState().dataModelChangeBuilder;
  if (!proposalId) return 400;
  dispatch(DataModelChangeBuilderActions.setStart({ status: 'loading' }));
  const response = await startDataModelChange(proposalId, confirmDrops);
  if (!response.success || !response.data) {
    dispatch(DataModelChangeBuilderActions.setStart({ status: 'error', error: response.error ?? 'Could not start the change' }));
    return 500;
  }
  dispatch(DataModelChangesActions.setForProposal({ proposalId, view: response.data }));
  dispatch(DataModelChangeBuilderActions.setStart({ status: 'idle' }));
  void dispatch(getAgentRunSummaryThunk());
  return 202;
};
