import type { TicketBuildCodePlan } from '@/model/ticket-build-code-plan';
import type { TicketBuildCodePlanAiCall } from '@/model/ticket-build-code-plan-ai-call';
import type { TicketBuildCodePlanRepo } from '@/model/ticket-build-code-plan-repo';
import { requestJson } from '../request-json';

const BASE = '/api/data/ticket-build-code-plans';

/** GET /api/data/ticket-build-code-plans?ticket_build_id= — plan versions, newest first */
export const listTicketBuildCodePlans = (ticketBuildId: string) =>
  requestJson<TicketBuildCodePlan[]>(`${BASE}?ticket_build_id=${encodeURIComponent(ticketBuildId)}`);

/** GET /api/data/ticket-build-code-plans/:id/repos — one plan's per-repo file plans */
export const listTicketBuildCodePlanRepos = (codePlanId: string) =>
  requestJson<TicketBuildCodePlanRepo[]>(`${BASE}/${encodeURIComponent(codePlanId)}/repos`);

/** GET /api/data/ticket-build-code-plans/:id/ai-calls — create and revise calls (no bodies) */
export const listTicketBuildCodePlanAiCalls = (codePlanId: string) =>
  requestJson<TicketBuildCodePlanAiCall[]>(`${BASE}/${encodeURIComponent(codePlanId)}/ai-calls`);
