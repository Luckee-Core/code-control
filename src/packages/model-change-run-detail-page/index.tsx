'use client';

import { useEffect } from 'react';
import { detailPageStyles } from '@/components/detail-page-styles';
import { ActionMessages, LineageStrip, ReviewActions, RunHeader, RunningNotice, VersionsTabs } from '@/components/agent-runs';
import { MODEL_CHANGE_RUNS_PATH } from '@/config/routes';
import { useBreadcrumbs } from '@/hooks';
import { Edits } from '@/packages/pr-agent-run-detail-page/edits';
import { useAppDispatch, useAppSelector } from '@/store';
import { getAgentRunDetailThunk } from '@/store/thunks/agent-runs';
import { getChangeAiCallsByRunIdThunk } from '@/store/thunks/data-model-changes';
import { ChangeAiCalls } from './ai-calls';
import { ChangeSummary } from './change-summary';
import { Impact } from './impact';

const POLL_MS = 3000;

/** Review of one repo's data-model change: the change, where it is used, every edit, then Approve and open PR. */
export const ModelChangeRunDetailPage = () => {
  const dispatch = useAppDispatch();
  const current = useAppSelector((state) => state.currentAgentRun);
  const details = useAppSelector((state) => state.agentRunDetails);
  const builder = useAppSelector((state) => state.agentRunsBuilder);
  const detail = details[current.id];
  const run = detail?.run;

  useBreadcrumbs([{ label: 'Data model changes', href: MODEL_CHANGE_RUNS_PATH }, { label: run?.title || 'Data model change' }]);

  useEffect(() => {
    if (current.id && !detail) void dispatch(getAgentRunDetailThunk());
  }, [dispatch, current.id, detail]);
  // The edit and fix AI calls live in their own tables (express ADR 014): load them with the run, and while it works.
  useEffect(() => {
    if (current.id) void dispatch(getChangeAiCallsByRunIdThunk(current.id));
  }, [dispatch, current.id, run?.status]);
  useEffect(() => {
    if (run?.status !== 'running' || !current.id) return;
    const runId = current.id;
    const timer = setInterval(() => {
      void dispatch(getAgentRunDetailThunk(undefined, true));
      void dispatch(getChangeAiCallsByRunIdThunk(runId));
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [dispatch, run?.status, current.id]);

  if (!current.id || (!detail && builder.detailStatus !== 'loading')) {
    return (
      <div className={detailPageStyles.page}>
        <div className={detailPageStyles.emptyState}>
          <p className={detailPageStyles.fieldValue}>{builder.detailError ?? 'No data model change selected'}</p>
          <a href={MODEL_CHANGE_RUNS_PATH} className={detailPageStyles.emptyLink}>Back to data model changes</a>
        </div>
      </div>
    );
  }
  if (!detail || !run) return <p className={styles.loading}>Loading…</p>;

  const delivery = detail.pr?.delivery ?? null;
  const modelChange = detail.model_change;
  const subtitle = (
    <>
      {detail.software_system_name ?? 'Project'} · {delivery ? `${delivery.repo_full_name} (${delivery.role})` : run.role_key}
      {delivery?.pr_number ? (
        <>
          {' · '}
          <a href={delivery.pr_url} target="_blank" rel="noopener noreferrer" className={styles.link}>PR #{delivery.pr_number}</a>
        </>
      ) : null}
    </>
  );
  const feedback = String(run.input.feedback ?? '').trim();

  return (
    <div className={detailPageStyles.page}>
      <LineageStrip lineage={detail.lineage} handOffs={detail.children} currentId={run.id} />
      <VersionsTabs versions={detail.versions} currentId={run.id} />
      <RunHeader run={run} subtitle={subtitle} />
      <ActionMessages />

      {feedback ? <p className={styles.feedback}>Revised with: {feedback}</p> : null}
      <ChangeSummary change={modelChange?.change ?? null} migrationPath={modelChange?.migration_path ?? null} notes={modelChange?.notes ?? []} />

      {run.status === 'running' ? <RunningNotice text="Writing the migration and model files, finding every use of what changed and updating it…" /> : null}
      {run.status !== 'running' && modelChange ? <Impact impact={modelChange.impact} omitted={modelChange.omitted_files} /> : null}
      {detail.pr && detail.pr.edits.length > 0 ? (
        <Edits edits={detail.pr.edits} findings={run.findings} notes={[]} omitted={[]} title="Changes for this repo" />
      ) : null}
      {run.status === 'no_change' ? <p className={styles.muted}>Nothing in this repo uses what changed.</p> : null}

      <ReviewActions
        run={run}
        approveLabel="Approve and open PR"
        approveHint="Approving commits every file above to a branch and opens the pull request. Merge the storage PR first, then express, then web."
        rejectLabel="Reject"
        reviseLabel="Revise"
        revisePlaceholder="What should the agent do differently? e.g. keep showing the error column, read it from the log instead."
      />

      {run.status === 'approved' && delivery?.pr_url ? (
        <p className={styles.opened}>
          PR opened:{' '}
          <a href={delivery.pr_url} target="_blank" rel="noopener noreferrer" className={styles.link}>
            {delivery.repo_full_name} #{delivery.pr_number}
          </a>
        </p>
      ) : null}

      <ChangeAiCalls runId={run.id} legacy={detail.exchanges} />
    </div>
  );
};

const styles = {
  loading: `text-xs text-gray-500`,
  link: `text-blue-600 hover:underline`,
  muted: `text-xs text-gray-500`,
  feedback: `text-xs text-gray-700 bg-gray-50 border border-gray-200 rounded px-3 py-2 whitespace-pre-wrap`,
  opened: `text-xs text-green-900 bg-green-50 border border-green-200 rounded px-3 py-2`,
};
