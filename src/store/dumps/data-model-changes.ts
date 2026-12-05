import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { DataModelChangeView } from '@/api/data-model-changes';

/** Change view per proposal id (absent = not loaded yet). */
type DataModelChangesState = Record<string, DataModelChangeView>;

const initialState: DataModelChangesState = {};

export const dataModelChangesSlice = createSlice({
  name: 'dataModelChanges',
  initialState,
  reducers: {
    setForProposal: (state, action: PayloadAction<{ proposalId: string; view: DataModelChangeView }>) => {
      state[action.payload.proposalId] = action.payload.view;
    },
    reset: () => initialState,
  },
});

export const DataModelChangesActions = dataModelChangesSlice.actions;
export const dataModelChangesReducer = dataModelChangesSlice.reducer;
