import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { DataModelChangeAiCall } from '@/model/data-model-change-ai-call';

/** Data model change agent AI calls (edit and fix prompts), keyed by exchange id. */
type DataModelChangeAiCallsState = Record<string, DataModelChangeAiCall>;

const initialState: DataModelChangeAiCallsState = {};

export const dataModelChangeAiCallsSlice = createSlice({
  name: 'dataModelChangeAiCalls',
  initialState,
  reducers: {
    /** Replaces the rows for one agent run with the fetched rows. */
    setForRun: (state, action: PayloadAction<{ runId: string; calls: DataModelChangeAiCall[] }>) => {
      Object.values(state).forEach((row) => {
        if (row.agent_run_id === action.payload.runId) delete state[row.exchange_id];
      });
      action.payload.calls.forEach((row) => {
        state[row.exchange_id] = row;
      });
    },
    reset: () => initialState,
  },
});

export const DataModelChangeAiCallsActions = dataModelChangeAiCallsSlice.actions;
export const dataModelChangeAiCallsReducer = dataModelChangeAiCallsSlice.reducer;
