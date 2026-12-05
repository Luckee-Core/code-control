import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { TicketBuildCodePlanAiCall } from '@/model/ticket-build-code-plan-ai-call';

/** Code plan AI calls (create and revise), keyed by exchange id. */
type TicketBuildCodePlanAiCallsState = Record<string, TicketBuildCodePlanAiCall>;

const initialState: TicketBuildCodePlanAiCallsState = {};

export const ticketBuildCodePlanAiCallsSlice = createSlice({
  name: 'ticketBuildCodePlanAiCalls',
  initialState,
  reducers: {
    /** Replaces the rows for one parent with the fetched rows. */
    setForCodePlan: (state, action: PayloadAction<{ codePlanId: string; calls: TicketBuildCodePlanAiCall[] }>) => {
      Object.values(state).forEach((row) => {
        if (row.ticket_build_code_plan_id === action.payload.codePlanId) delete state[row.exchange_id];
      });
      action.payload.calls.forEach((row) => {
        state[row.exchange_id] = row;
      });
    },
    reset: () => initialState,
  },
});

export const TicketBuildCodePlanAiCallsActions = ticketBuildCodePlanAiCallsSlice.actions;
export const ticketBuildCodePlanAiCallsReducer = ticketBuildCodePlanAiCallsSlice.reducer;
