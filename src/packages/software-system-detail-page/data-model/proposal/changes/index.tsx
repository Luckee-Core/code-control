'use client';

import { useEffect, useMemo } from 'react';
import { detailPageStyles } from '@/components/detail-page-styles';
import { useAppDispatch, useAppSelector } from '@/store';
import { DataModelChangeBuilderActions } from '@/store/builders';
import { getDataModelChangeThunk, startDataModelChangeThunk } from '@/store/thunks/data-model-changes';
import { Deliver } from '../deliver';
import { ChangeList } from './change-list';
import { ConfirmDrops } from './inputs/confirm-drops';
import { Issues } from './issues';
import { MigrationPreview } from './migration-preview';
import { MigrationReminder } from './migration-reminder';
import { RepoTable } from './repo-table';

const POLL_MS = 4000;
const ACTIVE_RUN = new Set(['draft', 'running', 'needs_review', 'approved']);

type ChangesProps = { proposalId: string };

/**
 * Approved version: when an earlier version is already in the repos, shows what changes since then
 * (tables, columns, migration) and opens one reviewed change PR per repo. With nothing delivered
 * yet it shows the regular Deliver panel.
 */
export const Changes = ({ proposalId }: ChangesProps) => {
  const dispatch = useAppDispatch();
  const view = useAppSelector((state) => state.dataModelChanges[proposalId]);
  const builder = useAppSelector((state) => state.dataModelChangeBuilder);

  useEffect(() => {
    dispatch(DataModelChangeBuilderActions.reset());
    void dispatch(getDataModelChangeThunk(proposalId));
  }, [dispatch, proposalId]);

  const running = useMemo(() => view?.repos.some((target) => target.run?.status === 'running') ?? false, [view]);
  const prOpen = useMemo(() => view?.repos.some((target) => target.delivery?.status === 'opened') ?? false, [view]);
  useEffect(() => {
    if (!running && !prOpen) return;
    const timer = setInterval(() => void dispatch(getDataModelChangeThunk(proposalId, true)), running ? POLL_MS : POLL_MS * 4);
    return () => clearInterval(timer);
  }, [dispatch, proposalId, running, prOpen]);

  const remaining = useMemo(
    () =>
      (view?.repos ?? []).filter(
        (target) =>
          target.repo && !(target.delivery && (target.delivery.status === 'opened' || target.delivery.status === 'merged')) && !(target.run && ACTIVE_RUN.has(target.run.status)),
      ),
    [view],
  );

  if (!view) {
    if (builder.loadStatus === 'error') {
      return (
        <>
          <p className={styles.error}>{builder.loadError}</p>
          <Deliver proposalId={proposalId} kind="model" />
        </>
      );
    }
    return <p className={styles.loading}>Checking what is in the repos…</p>;
  }
  if (!view.baseline || !view.change) return <Deliver proposalId={proposalId} kind="model" />;

  const { change } = view;
  const errors = view.issues.filter((issue) => issue.severity === 'error').length;
  const started = view.repos.some((target) => target.delivery);
  const blockedReason = change.is_empty
    ? 'Nothing to change'
    : errors > 0
      ? 'Fix the errors first (Revise)'
      : change.has_drops && !builder.confirmDrops
        ? 'Confirm the drops first'
        : remaining.length === 0
          ? null
          : '';
  const counts = change.tables.reduce(
    (total, table) => ({
      renamed: total.renamed + (table.kind === 'changed' && table.renamed_from ? 1 : 0),
      added: total.added + (table.kind === 'added' ? 1 : 0),
      dropped: total.dropped + (table.kind === 'dropped' ? 1 : 0),
      changed: total.changed + (table.kind === 'changed' && !table.renamed_from ? 1 : 0),
    }),
    { renamed: 0, added: 0, dropped: 0, changed: 0 },
  );
  const summary = [
    counts.renamed ? `${counts.renamed} renamed` : '',
    counts.added ? `${counts.added} new` : '',
    counts.dropped ? `${counts.dropped} dropped` : '',
    counts.changed ? `${counts.changed} changed` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <section className={detailPageStyles.panel}>
      <div className={detailPageStyles.panelHeader}>
        <div>
          <h2 className={detailPageStyles.panelTitle}>
            Changes since v{view.baseline.version}
            {view.baseline.origin === 'import' ? ' (imported)' : ''}
          </h2>
          <p className={detailPageStyles.panelSubtitle}>
            {change.is_empty ? 'Same schema as the delivered version.' : `${summary} tables. `}
            {change.is_empty
              ? ''
              : 'Create PRs writes the migration and model files, then an agent updates every file in each repo that uses what changed (SQL, services, props, pages). You review each repo before its PR opens.'}
          </p>
        </div>
        <div className={styles.headerActions}>
          {blockedReason !== null ? (
            <button
              type="button"
              onClick={() => void dispatch(startDataModelChangeThunk())}
              disabled={builder.startStatus === 'loading' || blockedReason !== ''}
              title={blockedReason || undefined}
              className={detailPageStyles.primaryButton}
            >
              {builder.startStatus === 'loading' ? 'Starting…' : started ? 'Create remaining PRs' : 'Create PRs'}
            </button>
          ) : null}
        </div>
      </div>
      {builder.startError ? <p className={styles.error}>{builder.startError}</p> : null}
      {change.is_empty ? null : (
        <>
          <ChangeList change={change} />
          <Issues issues={view.issues} />
          {view.migration ? <MigrationPreview migration={view.migration} /> : null}
          {change.has_drops && remaining.length > 0 ? <ConfirmDrops change={change} /> : null}
        </>
      )}
      {started || !change.is_empty ? <RepoTable repos={view.repos} /> : null}
      {view.all_merged ? <MigrationReminder path={view.migration?.path ?? null} /> : null}
    </section>
  );
};

const styles = {
  headerActions: `flex items-center gap-3 shrink-0`,
  loading: `text-xs text-gray-500`,
  error: `mx-4 mt-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2 whitespace-pre-wrap`,
};
