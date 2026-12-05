'use client';

import type { ChangeIssue } from '@/api/data-model-changes';

type IssuesProps = { issues: ChangeIssue[] };

/** Problems with the change: errors block Create PRs; warnings explain risky steps (casts, removed values). */
export const Issues = ({ issues }: IssuesProps) => {
  if (issues.length === 0) return null;
  return (
    <ul className={styles.list}>
      {issues.map((issue, index) => (
        <li key={`${issue.table}-${issue.column}-${index}`} className={styles.item}>
          <span className={issue.severity === 'error' ? styles.error : styles.warning}>{issue.severity}</span>
          <span className={styles.location}>
            {issue.table}
            {issue.column ? `.${issue.column}` : ''}
          </span>
          <span className={styles.message}>{issue.message}</span>
        </li>
      ))}
    </ul>
  );
};

const styles = {
  list: `divide-y divide-gray-200 border-b border-gray-200`,
  item: `px-4 py-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs`,
  error: `text-[10px] font-semibold uppercase text-red-700 w-14`,
  warning: `text-[10px] font-semibold uppercase text-amber-700 w-14`,
  location: `font-mono text-gray-900`,
  message: `text-gray-700 flex-1 min-w-[12rem]`,
};
