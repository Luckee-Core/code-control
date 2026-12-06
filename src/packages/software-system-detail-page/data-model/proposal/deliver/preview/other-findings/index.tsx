'use client';

import type { DeliveryPreview } from '@/api/data-model-deliveries';

/** An update's findings on files it does not change (hand-edited files it leaves alone), above the file list. */
export const OtherFindings = ({ preview }: { preview: DeliveryPreview }) => {
  const other = preview.findings.filter((finding) => !preview.files.some((file) => file.path === finding.path));
  if (other.length === 0) return null;
  return (
    <ul className={styles.list}>
      {other.map((finding, index) => (
        <li key={`${finding.path}-${index}`} className={finding.severity === 'error' ? styles.error : styles.warn}>
          <span className={styles.path}>{finding.path}</span> {finding.message}
        </li>
      ))}
    </ul>
  );
};

const styles = {
  list: `px-4 py-2 flex flex-col gap-1 border-b border-gray-200`,
  error: `text-[11px] text-red-800 bg-red-50 border border-red-200 rounded px-2 py-1`,
  warn: `text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1`,
  path: `font-mono`,
};
