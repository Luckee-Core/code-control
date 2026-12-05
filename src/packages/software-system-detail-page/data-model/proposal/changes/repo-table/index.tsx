'use client';

import type { DataModelChangeView } from '@/api/data-model-changes';
import { Row } from './row';

type RepoTableProps = { repos: DataModelChangeView['repos'] };

/** One row per repo (storage, express, web): its change run and PR. */
export const RepoTable = ({ repos }: RepoTableProps) => (
  <div className={styles.wrapper}>
    <table className={styles.table}>
      <thead>
        <tr>
          <th className={styles.thRepo}>Repository</th>
          <th className={styles.thStatus}>Status</th>
          <th className={styles.th}>Agent run</th>
          <th className={styles.thPr}>Pull request</th>
        </tr>
      </thead>
      <tbody>
        {repos.map((target) => (
          <Row key={target.role} target={target} />
        ))}
      </tbody>
    </table>
  </div>
);

const TH = 'px-3 py-2 text-left text-[10px] font-semibold text-gray-600 uppercase tracking-wide bg-gray-100 border-b border-gray-300';

const styles = {
  wrapper: `mx-4 my-3 bg-white rounded border border-gray-300 overflow-x-auto`,
  table: `w-full text-left border-collapse text-xs table-fixed`,
  th: TH,
  thRepo: `${TH} w-56`,
  thStatus: `${TH} w-40`,
  thPr: `${TH} w-28`,
};
