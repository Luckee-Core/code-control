'use client';

import { useAppDispatch, useAppSelector } from '@/store';
import { DataModelChangeBuilderActions } from '@/store/builders';

type MigrationPreviewProps = { migration: { path: string; sql: string } };

/** The storage migration Code Control writes for this change (collapsed by default). */
export const MigrationPreview = ({ migration }: MigrationPreviewProps) => {
  const dispatch = useAppDispatch();
  const open = useAppSelector((state) => state.dataModelChangeBuilder.showMigration);
  return (
    <div className={styles.wrapper}>
      <button type="button" onClick={() => dispatch(DataModelChangeBuilderActions.toggleMigration())} className={styles.toggle}>
        {open ? '▾' : '▸'} Migration <span className={styles.path}>{migration.path}</span>
      </button>
      {open ? <pre className={styles.sql}>{migration.sql}</pre> : null}
    </div>
  );
};

const styles = {
  wrapper: `px-4 py-2 border-b border-gray-200`,
  toggle: `text-xs text-gray-800 font-medium cursor-pointer hover:text-gray-950`,
  path: `font-mono text-[11px] text-gray-500`,
  sql: `mt-2 max-h-96 overflow-auto bg-gray-50 border border-gray-200 rounded p-3 text-[11px] font-mono text-gray-800 whitespace-pre`,
};
