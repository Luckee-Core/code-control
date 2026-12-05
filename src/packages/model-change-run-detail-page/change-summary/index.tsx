'use client';

import type { DataModelChangeSet } from '@/api/data-model-changes';
import { detailPageStyles } from '@/components/detail-page-styles';
import { describeFields } from '@/utils/data-model/describe-column-change';

type ChangeSummaryProps = { change: DataModelChangeSet | null; migrationPath: string | null; notes: string[] };

/** The data-model change this run implements, the migration it writes and the agent's notes. */
export const ChangeSummary = ({ change, migrationPath, notes }: ChangeSummaryProps) => (
  <section className={detailPageStyles.panel}>
    <div className={detailPageStyles.panelHeader}>
      <div>
        <h2 className={detailPageStyles.panelTitle}>{change ? `Data model v${change.from_version} → v${change.to_version}` : 'Data model change'}</h2>
        <p className={detailPageStyles.panelSubtitle}>
          {migrationPath ? (
            <>
              Migration <span className={styles.mono}>{migrationPath}</span> ·{' '}
            </>
          ) : null}
          Migration and model files are written by Code Control (identical in every repo); the other edits are the agent&apos;s.
        </p>
      </div>
    </div>
    {change ? (
      <ul className={styles.list}>
        {change.tables.map((table) => (
          <li key={`${table.kind}-${table.table.name}`} className={styles.item}>
            <span className={styles.table}>
              {table.kind === 'added' ? '+ ' : table.kind === 'dropped' ? '− ' : ''}
              {table.kind === 'changed' && table.renamed_from ? `${table.renamed_from} → ` : ''}
              {table.table.name}
            </span>
            {table.kind === 'changed'
              ? table.columns.map((column) => (
                  <span key={`${column.kind}-${column.column.name}`} className={styles.column}>
                    {column.kind === 'added'
                      ? `+ ${column.column.name}`
                      : column.kind === 'dropped'
                        ? `− ${column.column.name}`
                        : column.kind === 'renamed'
                          ? `${column.from} → ${column.column.name}`
                          : `${column.column.name}: ${describeFields(column.before, column.column, column.changed)}`}
                  </span>
                ))
              : null}
          </li>
        ))}
      </ul>
    ) : null}
    {notes.length > 0 ? (
      <div className={styles.notes}>
        <p className={styles.notesTitle}>Agent notes</p>
        <ul className={styles.noteList}>
          {notes.map((note, index) => (
            <li key={index}>{note}</li>
          ))}
        </ul>
      </div>
    ) : null}
  </section>
);

const styles = {
  mono: `font-mono`,
  list: `divide-y divide-gray-200`,
  item: `px-4 py-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-xs`,
  table: `font-mono text-gray-900`,
  column: `font-mono text-[11px] text-gray-600`,
  notes: `px-4 py-3 border-t border-gray-200`,
  notesTitle: `text-[10px] font-semibold uppercase tracking-wide text-gray-500 mb-1`,
  noteList: `list-disc pl-4 text-xs text-gray-800 flex flex-col gap-0.5`,
};
