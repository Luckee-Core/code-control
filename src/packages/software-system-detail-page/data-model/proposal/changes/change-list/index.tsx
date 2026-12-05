'use client';

import type { DataModelChangeSet } from '@/api/data-model-changes';
import { Row } from './row';

type ChangeListProps = { change: DataModelChangeSet };

/** Every table the change touches: renames, new and dropped tables, column changes. */
export const ChangeList = ({ change }: ChangeListProps) => (
  <ul className={styles.list}>
    {change.tables.map((table) => (
      <Row key={`${table.kind}-${table.table.name}`} change={table} />
    ))}
  </ul>
);

const styles = {
  list: `divide-y divide-gray-200 border-b border-gray-200`,
};
