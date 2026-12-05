'use client';

import type { DataModelChangeSet } from '@/api/data-model-changes';
import { useAppDispatch, useAppSelector } from '@/store';
import { DataModelChangeBuilderActions } from '@/store/builders';

type ConfirmDropsProps = { change: DataModelChangeSet };

/** Dropped tables and columns lose their data: Create PRs waits for this box. */
export const ConfirmDrops = ({ change }: ConfirmDropsProps) => {
  const dispatch = useAppDispatch();
  const checked = useAppSelector((state) => state.dataModelChangeBuilder.confirmDrops);
  const drops = change.tables.flatMap((table) =>
    table.kind === 'dropped'
      ? [`table ${table.table.name}`]
      : table.kind === 'changed'
        ? table.columns.filter((column) => column.kind === 'dropped').map((column) => `${table.table.name}.${column.column.name}`)
        : [],
  );
  return (
    <label className={styles.label}>
      <input type="checkbox" checked={checked} onChange={(event) => dispatch(DataModelChangeBuilderActions.setConfirmDrops(event.target.checked))} className={styles.checkbox} />
      <span>
        Delete {drops.join(', ')} and the data in {drops.length === 1 ? 'it' : 'them'}. Code that reads {drops.length === 1 ? 'it' : 'them'} is removed too.
      </span>
    </label>
  );
};

const styles = {
  label: `mx-4 my-3 flex items-start gap-2 text-xs text-red-800 bg-red-50 border border-red-200 rounded px-3 py-2 cursor-pointer select-none`,
  checkbox: `mt-0.5 h-3.5 w-3.5 cursor-pointer`,
};
