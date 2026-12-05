import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { TicketBuildCodePlanRepo } from '@/model/ticket-build-code-plan-repo';

/** Per-repo file plans of code plans, keyed by id. */
type TicketBuildCodePlanReposState = Record<string, TicketBuildCodePlanRepo>;

const initialState: TicketBuildCodePlanReposState = {};

export const ticketBuildCodePlanReposSlice = createSlice({
  name: 'ticketBuildCodePlanRepos',
  initialState,
  reducers: {
    /** Replaces the rows for one parent with the fetched rows. */
    setForCodePlan: (state, action: PayloadAction<{ codePlanId: string; repos: TicketBuildCodePlanRepo[] }>) => {
      Object.values(state).forEach((row) => {
        if (row.ticket_build_code_plan_id === action.payload.codePlanId) delete state[row.id];
      });
      action.payload.repos.forEach((row) => {
        state[row.id] = row;
      });
    },
    reset: () => initialState,
  },
});

export const TicketBuildCodePlanReposActions = ticketBuildCodePlanReposSlice.actions;
export const ticketBuildCodePlanReposReducer = ticketBuildCodePlanReposSlice.reducer;
