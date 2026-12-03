import { importDataModelProposal } from '@/api/data-model-proposals';
import { DataModelBuilderActions } from '../../builders';
import type { AppThunk } from '../../types';
import { getDataModelProposalsThunk } from './get-data-model-proposals-thunk';

/**
 * Imports the current data model from the storage repo's migrations as an approved version (model/crud
 * recorded as delivered), reloads the list (older approvals become superseded) and selects it.
 */
export const importDataModelProposalThunk = (): AppThunk<Promise<201 | 400 | 500>> => {
  return async (dispatch, getState) => {
    const softwareSystemId = getState().currentSoftwareSystem.id;
    if (!softwareSystemId) return 400;

    dispatch(DataModelBuilderActions.setSubmitStatus({ status: 'submitting' }));
    const response = await importDataModelProposal(softwareSystemId);
    if (!response.success || !response.data) {
      dispatch(DataModelBuilderActions.setSubmitStatus({ status: 'error', error: response.error ?? 'Could not import' }));
      return 500;
    }
    dispatch(DataModelBuilderActions.setSubmitStatus({ status: 'idle' }));
    await dispatch(getDataModelProposalsThunk());
    dispatch(DataModelBuilderActions.selectProposal(response.data.proposal.id));
    return 201;
  };
};
