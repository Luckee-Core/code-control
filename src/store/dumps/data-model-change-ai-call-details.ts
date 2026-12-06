import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { DataModelChangeAiCallDetail } from '@/model/data-model-change-ai-call';

/** Data model change AI calls with prompt/response bodies, keyed by exchange id (loaded on demand). */
type DataModelChangeAiCallDetailsState = Record<string, DataModelChangeAiCallDetail>;

const initialState: DataModelChangeAiCallDetailsState = {};

export const dataModelChangeAiCallDetailsSlice = createSlice({
  name: 'dataModelChangeAiCallDetails',
  initialState,
  reducers: {
    setDetail: (state, action: PayloadAction<DataModelChangeAiCallDetail>) => {
      state[action.payload.exchange_id] = action.payload;
    },
    reset: () => initialState,
  },
});

export const DataModelChangeAiCallDetailsActions = dataModelChangeAiCallDetailsSlice.actions;
export const dataModelChangeAiCallDetailsReducer = dataModelChangeAiCallDetailsSlice.reducer;
