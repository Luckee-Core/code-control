'use client';

import { useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import { getTicketBuildCodePlanAiCallsByCodePlanIdThunk } from '@/store/thunks/ticket-build-code-plans';
import { getTicketBuildAiExchangesByBuildIdThunk } from '@/store/thunks/ticket-builds';

/**
 * Collapsed AI calls for the build: every code plan version's create and revise calls (their own
 * tables, ADR 013), plus the old plan ledger for builds planned before code plans. Fetches when opened.
 */
export const TicketBuildAudit = () => {
  const dispatch = useAppDispatch();
  const build = useAppSelector((state) => state.currentTicketBuild);
  const ticketBuildAiExchanges = useAppSelector((state) => state.ticketBuildAiExchanges);
  const ticketBuildCodePlans = useAppSelector((state) => state.ticketBuildCodePlans);
  const ticketBuildCodePlanAiCalls = useAppSelector((state) => state.ticketBuildCodePlanAiCalls);
  const [open, setOpen] = useState(false);

  const plans = useMemo(
    () => Object.values(ticketBuildCodePlans).filter((plan) => plan.ticket_build_id === build.id),
    [build.id, ticketBuildCodePlans],
  );
  const rows = useMemo(() => {
    const versionByPlanId = new Map(plans.map((plan) => [plan.id, plan.version]));
    const planCalls = Object.values(ticketBuildCodePlanAiCalls)
      .filter((call) => versionByPlanId.has(call.ticket_build_code_plan_id))
      .map((call) => ({
        id: call.exchange_id,
        label: `plan v${versionByPlanId.get(call.ticket_build_code_plan_id)} · ${call.kind}`,
        model: call.served_by_model || call.model,
        status: call.status,
        input: call.input_tokens,
        output: call.output_tokens,
        durationMs: call.duration_ms,
        stopReason: call.stop_reason,
        error: call.error,
        createdAt: call.created_at,
      }));
    const legacyCalls = Object.values(ticketBuildAiExchanges)
      .filter((row) => row.ticket_build_id === build.id)
      .map((row) => ({
        id: row.exchange_id,
        label: `old plan · ${row.purpose}`,
        model: row.served_by_model || row.model,
        status: row.status,
        input: row.input_tokens,
        output: row.output_tokens,
        durationMs: row.duration_ms,
        stopReason: row.stop_reason,
        error: row.error,
        createdAt: row.created_at,
      }));
    return [...legacyCalls, ...planCalls].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }, [build.id, plans, ticketBuildAiExchanges, ticketBuildCodePlanAiCalls]);

  const handleToggle = () => {
    if (!open) {
      void dispatch(getTicketBuildAiExchangesByBuildIdThunk(build.id));
      plans.forEach((plan) => void dispatch(getTicketBuildCodePlanAiCallsByCodePlanIdThunk(plan.id)));
    }
    setOpen(!open);
  };

  return (
    <div className={styles.wrap}>
      <button type="button" className={styles.toggle} onClick={handleToggle}>
        {open ? '▾' : '▸'} AI calls
      </button>
      {open ? (
        <ul className={styles.list}>
          {rows.length === 0 ? <li className={styles.item}>No AI calls recorded yet.</li> : null}
          {rows.map((row) => (
            <li key={row.id} className={styles.item}>
              {row.label} · {row.model} · {row.status} · {row.input.toLocaleString()} in / {row.output.toLocaleString()} out ·{' '}
              {Math.round(row.durationMs / 1000)}s{row.stopReason ? ` · ${row.stopReason}` : ''}
              {row.error ? ` · ${row.error}` : ''}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};

const styles = {
  wrap: `flex flex-col gap-1`,
  toggle: `self-start text-xs text-gray-500 hover:text-gray-800 cursor-pointer`,
  list: `flex flex-col gap-0.5 pl-4`,
  item: `text-xs text-gray-600 break-all`,
};
