import { getChangeAiCallDetail } from '@/api/data-model-changes';
import type { DataModelChangeAiCallKind } from '@/model/data-model-change-ai-call';
import { AgentRunsBuilderActions } from '../../builders';
import { DataModelChangeAiCallDetailsActions } from '../../dumps';
import type { AppThunk } from '../../types';

/** Opens (or closes) one AI call of the current model_change run, loading its prompt and response once. */
export const getChangeAiCallDetailThunk =
  (kind: DataModelChangeAiCallKind, exchangeId: string): AppThunk<Promise<200 | 400 | 500>> =>
  async (dispatch, getState) => {
    const runId = getState().currentAgentRun.id;
    if (!runId) return 400;
    dispatch(AgentRunsBuilderActions.setOpenExchange(getState().agentRunsBuilder.openExchangeId === exchangeId ? '' : exchangeId));
    if (getState().dataModelChangeAiCallDetails[exchangeId]) return 200;
    const response = await getChangeAiCallDetail(runId, kind, exchangeId);
    if (!response.success || !response.data) return 500;
    dispatch(DataModelChangeAiCallDetailsActions.setDetail(response.data));
    return 200;
  };
