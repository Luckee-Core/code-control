import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type Status = 'idle' | 'loading' | 'error';
type OpenStatus = 'idle' | 'opening' | 'error';

type TemplateUpdateBuilderState = {
  /** Repo whose template update modal is open ('' when closed). */
  repoId: string;
  repoName: string;
  previewStatus: Status;
  previewError: string | null;
  /** Selected list item: `file:{kind}:{path}` or `finding:{kind}:{path}` ('' for none). */
  selectedKey: string;
  openStatus: OpenStatus;
  openError: string | null;
  /** Last POST result for the open repo ('' until it returns). */
  resultOutcome: '' | 'opened' | 'recorded' | 'nothing';
  resultMessage: string;
  resultPrUrl: string;
};

const initialState: TemplateUpdateBuilderState = {
  repoId: '',
  repoName: '',
  previewStatus: 'idle',
  previewError: null,
  selectedKey: '',
  openStatus: 'idle',
  openError: null,
  resultOutcome: '',
  resultMessage: '',
  resultPrUrl: '',
};

const templateUpdateBuilderSlice = createSlice({
  name: 'templateUpdateBuilder',
  initialState,
  reducers: {
    openModal: (_state, action: PayloadAction<{ repoId: string; repoName: string }>) => ({
      ...initialState,
      repoId: action.payload.repoId,
      repoName: action.payload.repoName,
      previewStatus: 'loading',
    }),
    setPreviewStatus: (state, action: PayloadAction<{ status: Status; error?: string | null }>) => {
      state.previewStatus = action.payload.status;
      state.previewError = action.payload.error ?? null;
    },
    select: (state, action: PayloadAction<string>) => {
      state.selectedKey = action.payload;
    },
    setOpenStatus: (state, action: PayloadAction<{ status: OpenStatus; error?: string | null }>) => {
      state.openStatus = action.payload.status;
      state.openError = action.payload.error ?? null;
    },
    setResult: (
      state,
      action: PayloadAction<{ outcome: 'opened' | 'recorded' | 'nothing'; message: string; prUrl: string }>,
    ) => {
      state.resultOutcome = action.payload.outcome;
      state.resultMessage = action.payload.message;
      state.resultPrUrl = action.payload.prUrl;
    },
    closeModal: () => initialState,
    reset: () => initialState,
  },
});

export const TemplateUpdateBuilderActions = templateUpdateBuilderSlice.actions;
export const templateUpdateBuilderReducer = templateUpdateBuilderSlice.reducer;

/** Key of a file or finding in the template update modal's list. */
export const templateUpdateItemKey = (type: 'file' | 'finding', kind: string, path: string): string =>
  `${type}:${kind}:${path}`;
