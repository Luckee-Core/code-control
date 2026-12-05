'use client';

import type { TableChange } from '@/api/data-model-changes';
import { describeFields } from '@/utils/data-model/describe-column-change';

type RowProps = { change: TableChange };

const BADGE: Record<string, { label: string; className: string }> = {
  added: { label: 'New', className: 'bg-green-50 text-green-700 border-green-200' },
  dropped: { label: 'Drop', className: 'bg-red-50 text-red-700 border-red-200' },
  renamed: { label: 'Rename', className: 'bg-blue-50 text-blue-700 border-blue-200' },
  changed: { label: 'Change', className: 'bg-gray-50 text-gray-700 border-gray-300' },
};

/** One table in the change list: what happens to it and to each of its columns. */
export const Row = ({ change }: RowProps) => {
  const kind = change.kind === 'changed' && change.renamed_from ? 'renamed' : change.kind;
  const badge = BADGE[kind];
  return (
    <li className={styles.row}>
      <div className={styles.head}>
        <span className={`${styles.badge} ${badge.className}`}>{badge.label}</span>
        <span className={styles.table}>
          {change.kind === 'changed' && change.renamed_from ? (
            <>
              <span className={styles.old}>{change.renamed_from}</span> → {change.table.name}
            </>
          ) : (
            change.table.name
          )}
        </span>
        {change.kind === 'added' ? <span className={styles.meta}>{change.columns.map((column) => column.name).join(', ')}</span> : null}
        {change.kind === 'changed' && change.lifecycle_changed ? (
          <span className={styles.meta}>
            lifecycle {change.before.lifecycle} → {change.table.lifecycle}
          </span>
        ) : null}
      </div>
      {change.kind === 'changed' && change.columns.length > 0 ? (
        <ul className={styles.columns}>
          {change.columns.map((column) => (
            <li key={`${column.kind}-${column.column.name}`} className={styles.column}>
              {column.kind === 'added' ? (
                <>
                  <span className={styles.add}>+ {column.column.name}</span> <span className={styles.meta}>{column.column.sql_type}{column.column.not_null ? ' NOT NULL' : ''}</span>
                </>
              ) : column.kind === 'dropped' ? (
                <span className={styles.drop}>− {column.column.name}</span>
              ) : column.kind === 'renamed' ? (
                <>
                  <span className={styles.old}>{column.from}</span> → <span className={styles.name}>{column.column.name}</span>
                  {column.changed.length > 0 ? <span className={styles.meta}> ({describeFields(column.before, column.column, column.changed)})</span> : null}
                </>
              ) : (
                <>
                  <span className={styles.name}>{column.column.name}</span>{' '}
                  <span className={styles.meta}>{describeFields(column.before, column.column, column.changed)}</span>
                </>
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
};

const styles = {
  row: `px-4 py-2 flex flex-col gap-1`,
  head: `flex flex-wrap items-baseline gap-2 text-xs`,
  badge: `inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide border`,
  table: `font-mono text-gray-900`,
  old: `font-mono text-gray-500 line-through`,
  name: `font-mono text-gray-900`,
  meta: `text-[11px] text-gray-500`,
  columns: `ml-14 flex flex-col gap-0.5`,
  column: `text-xs`,
  add: `font-mono text-green-700`,
  drop: `font-mono text-red-700`,
};
