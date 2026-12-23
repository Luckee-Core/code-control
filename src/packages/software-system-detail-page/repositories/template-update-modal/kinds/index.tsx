'use client';

import type { TemplateUpdateKind } from '@/api/template-updates';
import { KIND_LABEL, STATUS_LABEL, shortSha } from '../labels';

/** One row per delivery kind: status, baseline → target and the template commits in between. */
export const Kinds = ({ kinds }: { kinds: TemplateUpdateKind[] }) => {
  if (kinds.length === 0) return null;
  return (
    <ul className={styles.list}>
      {kinds.map((kind) => (
        <li key={kind.kind} className={styles.item}>
          <div className={styles.head}>
            <span className={styles.kind}>{KIND_LABEL[kind.kind] ?? kind.kind}</span>
            <span className={styles.role}>{kind.role}</span>
            <span
              className={
                kind.status === 'update' ? styles.update : kind.status === 'up_to_date' ? styles.upToDate : styles.unavailable
              }
            >
              {STATUS_LABEL[kind.status]}
            </span>
            {kind.version !== null ? <span className={styles.meta}>v{kind.version}</span> : null}
            {kind.baseline_sha || kind.target_sha ? (
              <span className={styles.sha}>
                {shortSha(kind.baseline_sha)} → {shortSha(kind.target_sha)}
              </span>
            ) : null}
            {kind.status === 'update' ? (
              <span className={styles.meta}>
                {kind.files.length} file{kind.files.length === 1 ? '' : 's'}
                {kind.findings.length > 0 ? ` · ${kind.findings.length} by hand` : ''}
                {kind.not_handled.length > 0 ? ` · ${kind.not_handled.length} not handled` : ''}
              </span>
            ) : null}
          </div>
          {kind.reason ? <p className={styles.reason}>{kind.reason}</p> : null}
          {kind.commits.length > 0 ? (
            <ul className={styles.commits}>
              {kind.commits.map((commit) => (
                <li key={commit.sha} className={styles.commit}>
                  <a href={commit.html_url} target="_blank" rel="noopener noreferrer" className={styles.commitLink}>
                    <span className={styles.sha}>{shortSha(commit.sha)}</span> {commit.title}
                  </a>
                  <span className={styles.meta}>{commit.author}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ul>
  );
};

const styles = {
  list: `flex flex-col divide-y divide-gray-200 border border-gray-200 rounded`,
  item: `px-3 py-2 flex flex-col gap-1`,
  head: `flex flex-wrap items-center gap-2`,
  kind: `text-xs font-semibold text-gray-900`,
  role: `text-[10px] font-mono text-gray-500`,
  update: `text-[10px] font-semibold rounded px-1.5 py-0.5 bg-blue-100 text-blue-800`,
  upToDate: `text-[10px] font-semibold rounded px-1.5 py-0.5 bg-green-100 text-green-800`,
  unavailable: `text-[10px] font-semibold rounded px-1.5 py-0.5 bg-gray-100 text-gray-700`,
  sha: `font-mono text-[11px] text-gray-700`,
  meta: `text-[11px] text-gray-500`,
  reason: `text-[11px] text-gray-600`,
  commits: `flex flex-col gap-0.5 pl-2 border-l-2 border-gray-200`,
  commit: `flex items-baseline gap-2 min-w-0`,
  commitLink: `text-[11px] text-blue-700 hover:underline truncate cursor-pointer`,
};
