import { getDataModelChange } from '@/api/data-model-changes';
import { DataModelChangeBuilderActions } from '../../builders';
import { DataModelChangesActions } from '../../dumps';
import type { AppThunk } from '../../types';

/**
 * Loads the change from the delivered version to this proposal and the state of its change PRs.
 * `quiet` (polling) leaves the load status alone.
 */
export const getDataModelChangeThunk =
  (proposalId: string, quiet = false): AppThunk<Promise<200 | 400 | 500>> =>
  async (dispatch) => {
    if (!proposalId) return 400;
    if (!quiet) dispatch(DataModelChangeBuilderActions.setLoad({ status: 'loading' }));
    const response = await getDataModelChange(proposalId);
    if (!response.success || !response.data) {
      if (!quiet) dispatch(DataModelChangeBuilderActions.setLoad({ status: 'error', error: response.error ?? 'Could not load the change' }));
      return 500;
    }
    dispatch(DataModelChangesActions.setForProposal({ proposalId, view: response.data }));
    if (!quiet) dispatch(DataModelChangeBuilderActions.setLoad({ status: 'idle' }));
    return 200;
  };
