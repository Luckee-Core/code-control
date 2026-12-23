import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { TemplateUpdatePreview } from '@/api/template-updates';

/** Template update previews keyed by software_system_repo_id. */
type TemplateUpdatePreviewsState = Record<string, TemplateUpdatePreview>;

const initialState: TemplateUpdatePreviewsState = {};

export const templateUpdatePreviewsSlice = createSlice({
  name: 'templateUpdatePreviews',
  initialState,
  reducers: {
    setPreview: (state, action: PayloadAction<TemplateUpdatePreview>) => {
      state[action.payload.software_system_repo_id] = action.payload;
    },
    removePreview: (state, action: PayloadAction<string>) => {
      delete state[action.payload];
    },
    reset: () => initialState,
  },
});

export const TemplateUpdatePreviewsActions = templateUpdatePreviewsSlice.actions;
export const templateUpdatePreviewsReducer = templateUpdatePreviewsSlice.reducer;
