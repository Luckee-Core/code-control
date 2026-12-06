'use client';

import { useMemo } from 'react';
import { AiCallsTable } from '@/components/ai-calls-table';
import { detailPageStyles } from '@/components/detail-page-styles';
import type { AiExchangeSummary } from '@/model/agent-run';
import { useAppDispatch, useAppSelector } from '@/store';
import { getAgentRunExchangeThunk } from '@/store/thunks/agent-runs';
import { getChangeAiCallDetailThunk } from '@/store/thunks/data-model-changes';

type ChangeAiCallsProps = { runId: string; legacy: AiExchangeSummary[] };

type Row = {
  id: string;
  /** 'legacy' rows are older runs' calls in the shared ai_exchanges table. */
  kind: 'edit' | 'fix' | 'legacy';
  step: string;
  created_at: string;
  model: string;
  served_by_model: string;
  status: 'ok' | 'error';
  error: string | null;
  stop_reason: string | null;
  input_tokens: number;
  output_tokens: number;
  duration_ms: number;
};

type Body = { system_prompt: string; user_message: string; parsed: unknown; raw_text: string };

/**
 * Every AI call of a data model change run: the edit pass per batch of files and the fix pass, each
 * from its own tables (express ADR 014), plus calls older runs logged in ai_exchanges. Clicking a step
 * loads its prompt and response below the row.
 */
export const ChangeAiCalls = ({ runId, legacy }: ChangeAiCallsProps) => {
  const dispatch = useAppDispatch();
  const calls = useAppSelector((state) => state.dataModelChangeAiCalls);
  const details = useAppSelector((state) => state.dataModelChangeAiCallDetails);
  const legacyBodies = useAppSelector((state) => state.agentRunExchanges);
  const openId = useAppSelector((state) => state.agentRunsBuilder.openExchangeId);

  const rows = useMemo((): Row[] => {
    const own = Object.values(calls)
      .filter((call) => call.agent_run_id === runId)
      .map(
        (call): Row => ({
          id: call.exchange_id,
          kind: call.kind,
          step: call.kind === 'edit' ? `edit · batch ${call.batch_index + 1}` : `fix · pass ${call.fix_pass} (${call.leftover_count} leftovers)`,
          created_at: call.created_at,
          model: call.model,
          served_by_model: call.served_by_model,
          status: call.status,
          error: call.error,
          stop_reason: call.stop_reason,
          input_tokens: call.input_tokens,
          output_tokens: call.output_tokens,
          duration_ms: call.duration_ms,
        }),
      );
    const old = legacy.map((exchange): Row => ({ ...exchange, kind: 'legacy', step: exchange.purpose }));
    return [...own, ...old].sort((a, b) => a.created_at.localeCompare(b.created_at));
  }, [calls, legacy, runId]);

  const bodyOf = (row: Row): Body | undefined => (row.kind === 'legacy' ? legacyBodies[row.id] : details[row.id]);

  return (
    <AiCallsTable
      rows={rows}
      subtitle="Every model call for this run: one edit call per batch of files, then a fix call when old names were left behind. Costs are estimated from token counts and Anthropic list prices (not an invoice). Click a step to see its prompt and response."
      onToggle={(id) => {
        const row = rows.find((item) => item.id === id);
        if (!row) return;
        void dispatch(row.kind === 'legacy' ? getAgentRunExchangeThunk(id) : getChangeAiCallDetailThunk(row.kind, id));
      }}
      expandedId={openId}
      renderExpanded={(id) => {
        const row = rows.find((item) => item.id === id);
        const body = row ? bodyOf(row) : undefined;
        if (!body) return <p className={styles.loading}>Loading…</p>;
        return (
          <div className={styles.bodies}>
            <p className={detailPageStyles.sectionTitle}>System prompt</p>
            <pre className={styles.pre}>{body.system_prompt}</pre>
            <p className={detailPageStyles.sectionTitle}>User message</p>
            <pre className={styles.pre}>{body.user_message}</pre>
            <p className={detailPageStyles.sectionTitle}>Response</p>
            <pre className={styles.pre}>{body.parsed ? JSON.stringify(body.parsed, null, 2) : body.raw_text}</pre>
          </div>
        );
      }}
    />
  );
};

const styles = {
  bodies: `flex flex-col gap-1`,
  pre: `text-[11px] font-mono bg-white border border-gray-200 rounded p-2 whitespace-pre-wrap max-h-80 overflow-auto`,
  loading: `text-xs text-gray-500`,
};
