import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { TicketBuildCodePlan } from '@/model/ticket-build-code-plan';

/** Code plan versions keyed by id. */
type TicketBuildCodePlansState = Record<string, TicketBuildCodePlan>;

const initialState: TicketBuildCodePlansState = {};

export const ticketBuildCodePlansSlice = createSlice({
  name: 'ticketBuildCodePlans',
  initialState,
  reducers: {
    /** Replaces the rows for one parent with the fetched rows. */
    setForBuild: (state, action: PayloadAction<{ ticketBuildId: string; plans: TicketBuildCodePlan[] }>) => {
      Object.values(state).forEach((row) => {
        if (row.ticket_build_id === action.payload.ticketBuildId) delete state[row.id];
      });
      action.payload.plans.forEach((row) => {
        state[row.id] = row;
      });
    },
    reset: () => initialState,
  },
});

export const TicketBuildCodePlansActions = ticketBuildCodePlansSlice.actions;
export const ticketBuildCodePlansReducer = ticketBuildCodePlansSlice.reducer;
