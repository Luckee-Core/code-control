'use client';

import { RunsTable } from '@/components/agent-runs';
import { useBreadcrumbs } from '@/hooks';

export const ModelChangeRuns = () => {
  useBreadcrumbs([{ label: 'Data model changes' }]);
  return (
    <div className={styles.page}>
      <p className={styles.intro}>
        One run per repo for each data-model change (Create PRs in the Changes panel of a project&apos;s Data model tab). Each run writes the migration and model files,
        updates every file that uses what changed and waits for your review; approving opens the PR.
      </p>
      <RunsTable agent="model_change" emptyText="No data model changes yet. Approve a revised version, then press Create PRs in its Changes panel." />
    </div>
  );
};

const styles = {
  page: `space-y-3 flex flex-col flex-1 min-h-0 overflow-hidden`,
  intro: `text-xs text-gray-600 max-w-3xl leading-relaxed`,
};
