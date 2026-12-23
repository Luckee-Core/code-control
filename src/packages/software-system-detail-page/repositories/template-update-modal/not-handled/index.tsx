'use client';

import type { TemplateUpdateKind } from '@/api/template-updates';
import { KIND_LABEL } from '../labels';

/** Template changes the update does not apply (merge wiring entries, migrations), to do by hand. */
export const NotHandled = ({ kinds }: { kinds: TemplateUpdateKind[] }) => {
  const items = kinds.flatMap((kind) => kind.not_handled);
  if (items.length === 0) return null;
  return (
    <div className={styles.wrap}>
      <p className={styles.title}>Not handled ({items.length})</p>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={`${item.kind}:${item.reason}:${item.id}`} className={styles.item}>
            <span className={styles.badge}>{item.reason}</span>
            <span className={styles.kind}>{KIND_LABEL[item.kind] ?? item.kind}</span>
            <span className={styles.path}>{item.path}</span>
            <span className={styles.message}>{item.message}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const styles = {
  wrap: `flex flex-col gap-1`,
  title: `text-[10px] font-semibold uppercase tracking-wide text-gray-500`,
  list: `flex flex-col gap-1`,
  item: `flex flex-wrap items-baseline gap-2 text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded px-2 py-1`,
  badge: `font-mono text-[10px] font-semibold uppercase`,
  kind: `font-semibold`,
  path: `font-mono`,
  message: `text-amber-800`,
};
