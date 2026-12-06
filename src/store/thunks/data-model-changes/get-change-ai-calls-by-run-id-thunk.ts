import { getChangeAiCalls } from '@/api/data-model-changes';
import { DataModelChangeAiCallsActions } from '../../dumps';
import type { AppThunk } from '../../types';

/** Loads the edit and fix AI calls of one model_change run. */
export const getChangeAiCallsByRunIdThunk =
  (runId: string): AppThunk<Promise<200 | 500>> =>
  async (dispatch) => {
    const response = await getChangeAiCalls(runId);
    if (!response.success || !response.data) return 500;
    dispatch(DataModelChangeAiCallsActions.setForRun({ runId, calls: response.data }));
    return 200;
  };
