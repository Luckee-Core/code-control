import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type Status = 'idle' | 'loading' | 'error';

type DataModelChangeBuilderState = {
  loadStatus: Status;
  loadError: string | null;
  /** The person confirmed that dropped tables/columns (and their data) go away. */
  confirmDrops: boolean;
  startStatus: Status;
  startError: string | null;
  showMigration: boolean;
};

const initialState: DataModelChangeBuilderState = {
  loadStatus: 'idle',
  loadError: null,
  confirmDrops: false,
  startStatus: 'idle',
  startError: null,
  showMigration: false,
};

const dataModelChangeBuilderSlice = createSlice({
  name: 'dataModelChangeBuilder',
  initialState,
  reducers: {
    setLoad: (state, action: PayloadAction<{ status: Status; error?: string | null }>) => {
      state.loadStatus = action.payload.status;
      state.loadError = action.payload.error ?? null;
    },
    setConfirmDrops: (state, action: PayloadAction<boolean>) => {
      state.confirmDrops = action.payload;
    },
    setStart: (state, action: PayloadAction<{ status: Status; error?: string | null }>) => {
      state.startStatus = action.payload.status;
      state.startError = action.payload.error ?? null;
    },
    toggleMigration: (state) => {
      state.showMigration = !state.showMigration;
    },
    reset: () => initialState,
  },
});

export const DataModelChangeBuilderActions = dataModelChangeBuilderSlice.actions;
export const dataModelChangeBuilderReducer = dataModelChangeBuilderSlice.reducer;
